import { act, renderHook, waitFor } from '@testing-library/react-native';
import { useAsyncResource } from '../useAsyncResource';

test('retains old data on refresh and ignores stale responses', async () => {
  let resolveSlow;
  const loader = jest
    .fn()
    .mockResolvedValueOnce('initial')
    .mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveSlow = resolve;
        }),
    )
    .mockResolvedValueOnce('newest');
  const { result } = renderHook(() => useAsyncResource(loader));
  await waitFor(() => expect(result.current.data).toBe('initial'));
  let slow;
  act(() => {
    slow = result.current.refresh();
  });
  expect(result.current).toMatchObject({ data: 'initial', isRefreshing: true });
  await act(() => result.current.reload());
  await act(async () => {
    resolveSlow('stale');
    await slow;
  });
  expect(result.current).toMatchObject({ data: 'newest', isLoading: false, isRefreshing: false });
});

test('exposes request failure and clears it on a successful retry', async () => {
  const error = new Error('offline');
  const loader = jest.fn().mockRejectedValueOnce(error).mockResolvedValueOnce('online');
  const { result } = renderHook(() => useAsyncResource(loader));
  await waitFor(() => expect(result.current.error).toBe(error));
  await act(() => result.current.reload());
  expect(result.current).toMatchObject({ data: 'online', error: null });
});
