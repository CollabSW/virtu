import { useEffect, useRef, useState } from 'react';

export function useAsyncOperation() {
  const [state, setState] = useState({ pending: false, error: null, value: null });
  const busy = useRef(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  async function run(operation) {
    if (busy.current) return;
    busy.current = true;
    setState({ pending: true, error: null, value: null });
    try {
      const value = await operation();
      if (mounted.current) setState({ pending: false, error: null, value });
    } catch (error) {
      if (mounted.current) setState({ pending: false, error, value: null });
    } finally {
      busy.current = false;
    }
  }
  return { ...state, run };
}
