import { act, renderHook, waitFor } from '@testing-library/react-native';
import { Alert, AppState } from 'react-native';
import { usePreventRemove } from '@react-navigation/native';
import { useQuiz } from '../hooks/useQuiz';
import { useQuizTimer } from '../hooks/useQuizTimer';
import { useQuizExitGuard } from '../hooks/useQuizExitGuard';

jest.mock('@react-navigation/native', () => ({ usePreventRemove: jest.fn() }));

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

test('recalculates elapsed background time from the absolute deadline', () => {
  jest.useFakeTimers();
  jest.setSystemTime(1000);
  let onChange;
  const remove = jest.fn();
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_, callback) => {
    onChange = callback;
    return { remove };
  });
  const expire = jest.fn();
  const { result, unmount } = renderHook(() => useQuizTimer(11000, expire));
  expect(result.current).toBe(10);
  act(() => {
    jest.setSystemTime(9000);
    onChange('active');
  });
  expect(result.current).toBe(2);
  act(() => {
    jest.setSystemTime(12000);
    onChange('active');
  });
  expect(result.current).toBe(0);
  expect(expire).toHaveBeenCalled();
  unmount();
  expect(remove).toHaveBeenCalled();
});

test('expiry closes once and rejects any new answer, including before a timer tick', async () => {
  jest.useFakeTimers();
  jest.setSystemTime(1000);
  const adapter = {
    start: jest
      .fn()
      .mockResolvedValue({ id: 1, deadline: 2000, questions: [{ id: 1, options: [{ id: 2 }] }] }),
    answer: jest.fn(),
    finish: jest.fn().mockResolvedValue({ grade: 1 }),
  };
  const { result } = renderHook(() => useQuiz(2, adapter));
  await act(async () => {
    await result.current.start();
  });
  act(() => result.current.select(2));
  await act(async () => {
    jest.setSystemTime(3000);
    await result.current.confirm();
  });
  await act(async () => {
    jest.advanceTimersByTime(5000);
  });
  expect(result.current.state.status).toBe('completed');
  expect(result.current.state.expired).toBe(true);
  expect(adapter.answer).not.toHaveBeenCalled();
  expect(adapter.finish).toHaveBeenCalledTimes(1);
});

test('expiry waits for a pending confirmation and preserves the confirmed answer', async () => {
  jest.useFakeTimers();
  jest.setSystemTime(1000);
  let resolveAnswer;
  const adapter = {
    start: jest
      .fn()
      .mockResolvedValue({ id: 1, deadline: 2000, questions: [{ id: 1, options: [{ id: 2 }] }] }),
    answer: jest.fn().mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveAnswer = resolve;
        }),
    ),
    finish: jest.fn().mockResolvedValue({ grade: 1 }),
  };
  const { result } = renderHook(() => useQuiz(2, adapter));
  await act(async () => {
    await result.current.start();
  });
  act(() => result.current.select(2));
  let confirmation;
  act(() => {
    confirmation = result.current.confirm();
  });
  act(() => jest.advanceTimersByTime(2000));
  expect(adapter.finish).not.toHaveBeenCalled();
  await act(async () => {
    resolveAnswer({ correct: true });
    await confirmation;
  });
  expect(result.current.state.answers).toHaveLength(1);
  expect(adapter.finish).toHaveBeenCalledTimes(1);
});

test('a lost answer stays locked and is never reposted', async () => {
  const adapter = {
    start: jest
      .fn()
      .mockResolvedValue({
        id: 1,
        deadline: Date.now() + 300000,
        questions: [{ id: 1, options: [{ id: 2 }] }],
      }),
    answer: jest.fn().mockRejectedValue(new Error('offline')),
    finish: jest.fn(),
  };
  const { result } = renderHook(() => useQuiz(2, adapter));
  await act(async () => {
    await result.current.start();
  });
  act(() => result.current.select(2));
  await act(async () => {
    await result.current.confirm();
    await result.current.confirm();
  });
  await waitFor(() => expect(result.current.state.status).toBe('answerError'));
  expect(adapter.answer).toHaveBeenCalledTimes(1);
  expect(adapter.finish).not.toHaveBeenCalled();
});

test('navigation removal (including Android back) offers continue or abandon without finishing', () => {
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  const dispatch = jest.fn();
  const { rerender } = renderHook(({ active }) => useQuizExitGuard(active, { dispatch }), {
    initialProps: { active: true },
  });
  const [active, callback] = usePreventRemove.mock.calls.at(-1);
  expect(active).toBe(true);
  callback({ data: { action: { type: 'GO_BACK' } } });
  const buttons = alert.mock.calls[0][2];
  expect(buttons[0]).toMatchObject({ text: 'Continuar respondiendo', style: 'cancel' });
  expect(dispatch).not.toHaveBeenCalled();
  buttons[1].onPress();
  expect(dispatch).toHaveBeenCalledWith({ type: 'GO_BACK' });
  rerender({ active: false });
  expect(usePreventRemove.mock.calls.at(-1)[0]).toBe(false);
});
