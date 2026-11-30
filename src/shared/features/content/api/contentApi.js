import { api } from '../../../services/apiClient';
import { toLesson, toMarkStudiedResult, toSubjectContent } from '../mappers/contentMappers';

async function getSubject(slug) {
  const { data } = await api.get(`/contenidos/${encodeURIComponent(slug)}`);
  return toSubjectContent(data);
}

async function getLesson(lessonId) {
  const { data } = await api.get(`/lecciones/${encodeURIComponent(lessonId)}`);
  return toLesson(data);
}

async function markLessonStudied(lessonId) {
  const { data } = await api.post(`/lecciones/${encodeURIComponent(lessonId)}/marcar-estudiado`);
  return toMarkStudiedResult(data);
}

export const contentApi = { getSubject, getLesson, markLessonStudied };
