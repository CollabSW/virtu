import { act, renderHook, waitFor } from '@testing-library/react-native';
import { useQuiz } from '../hooks/useQuiz';

const attempt = () => ({
  id: 7,
  deadline: Date.now() + 300000,
  questions: [{ id: 1, options: [{ id: 2 }] }],
});
const createAdapter = () => ({
  start: jest.fn().mockImplementation(async () => attempt()),
  answer: jest.fn().mockResolvedValue({ correct: true }),
  finish: jest.fn().mockResolvedValue({ grade: 7 }),
  history: jest.fn(),
});

test('blocks double taps for start, answer and finish', async () => {
  const adapter = createAdapter();
  const { result } = renderHook(() => useQuiz(1, adapter));
  await act(async () => {
    await Promise.all([result.current.start(), result.current.start()]);
  });
  act(() => result.current.select(2));
  await act(async () => {
    await Promise.all([result.current.confirm(), result.current.confirm()]);
  });
  act(() => {
    result.current.next();
    result.current.next();
  });
  await waitFor(() => expect(result.current.state.status).toBe('completed'));
  expect(adapter.start).toHaveBeenCalledTimes(1);
  expect(adapter.answer).toHaveBeenCalledTimes(1);
  expect(adapter.finish).toHaveBeenCalledTimes(1);
});

test('never repeats an ambiguous start', async () => {
  const adapter = createAdapter();
  adapter.start.mockRejectedValue(new Error('offline'));
  const { result } = renderHook(() => useQuiz(1, adapter));
  await act(async () => {
    await result.current.start();
    await result.current.start();
  });
  expect(result.current.state.status).toBe('startError');
  expect(adapter.start).toHaveBeenCalledTimes(1);
});

test('reconciles lost finalization with a GET, without repeating POST', async () => {
  const adapter = createAdapter();
  adapter.finish.mockRejectedValue(new Error('offline'));
  adapter.history.mockResolvedValue([{ id: 7, grade: 7 }]);
  const { result } = renderHook(() => useQuiz(1, adapter));
  await act(async () => {
    await result.current.start();
  });
  act(() => result.current.select(2));
  await act(async () => {
    await result.current.confirm();
  });
  act(() => result.current.next());
  await waitFor(() => expect(result.current.state.status).toBe('finishError'));
  await act(async () => {
    await result.current.recoverResult();
  });
  expect(result.current.state.status).toBe('completed');
  expect(adapter.finish).toHaveBeenCalledTimes(1);
});
