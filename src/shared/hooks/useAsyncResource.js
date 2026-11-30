import { useCallback, useEffect, useRef, useState } from 'react';

const initialState = { data: null, error: null, isLoading: true, isRefreshing: false };

export function useAsyncResource(loader) {
  const [state, setState] = useState(initialState);
  const requestId = useRef(0);
  const mounted = useRef(false);

  const load = useCallback(
    async (refresh) => {
      if (!mounted.current) return;
      const id = ++requestId.current;
      setState((previous) => ({
        data: refresh ? previous.data : null,
        error: null,
        isLoading: !refresh,
        isRefreshing: refresh,
      }));
      try {
        const data = await loader();
        if (id === requestId.current) {
          setState({ data, error: null, isLoading: false, isRefreshing: false });
        }
      } catch (error) {
        if (id === requestId.current) {
          setState((previous) => ({ ...previous, error, isLoading: false, isRefreshing: false }));
        }
      }
    },
    [loader],
  );

  const reload = useCallback(() => load(false), [load]);
  const refresh = useCallback(() => load(true), [load]);

  const deactivate = useCallback(() => {
    mounted.current = false;
    requestId.current++;
  }, []);

  useEffect(() => {
    mounted.current = true;
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) void reload();
    });
    return () => {
      cancelled = true;
      deactivate();
    };
  }, [reload, deactivate]);

  return { ...state, reload, refresh };
}
