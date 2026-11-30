import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useRef } from 'react';

export function useRefreshOnFocus(refresh) {
  const previousRefresh = useRef(null);
  useFocusEffect(
    useCallback(() => {
      // The resource loads once on mount and again if its loader changes.
      if (previousRefresh.current === refresh) void refresh();
      previousRefresh.current = refresh;
    }, [refresh]),
  );
}
