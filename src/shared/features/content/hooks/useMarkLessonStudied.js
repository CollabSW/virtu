import { useCallback, useRef, useState } from 'react';
import { contentApi } from '../api/contentApi';

export function useMarkLessonStudied({ api = contentApi } = {}) {
  const [isSubmitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const pending = useRef(false);

  const markStudied = useCallback(
    async (lessonId) => {
      if (pending.current) return null;
      pending.current = true;
      setSubmitting(true);
      setError(null);
      try {
        return await api.markLessonStudied(lessonId);
      } catch (failure) {
        setError(failure);
        return null;
      } finally {
        pending.current = false;
        setSubmitting(false);
      }
    },
    [api],
  );

  return { markStudied, isSubmitting, error };
}
