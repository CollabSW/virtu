import { useCallback } from 'react';
import { APP_SUBJECT } from '../../../../config/subject';
import { useAsyncResource } from '../../../hooks/useAsyncResource';
import { contentApi } from '../api/contentApi';

export function useSubjectContent({ slug = APP_SUBJECT.slug, api = contentApi } = {}) {
  return useAsyncResource(useCallback(() => api.getSubject(slug), [api, slug]));
}
