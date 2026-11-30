import { useCallback } from 'react';
import { useAsyncResource } from '../../../hooks/useAsyncResource';
import { contentApi } from '../api/contentApi';

export function useLesson(lessonId, { api = contentApi } = {}) {
  return useAsyncResource(useCallback(() => api.getLesson(lessonId), [api, lessonId]));
}
