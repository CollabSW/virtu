import { api } from '../../../services/apiClient';
import { contentApi } from '../api/contentApi';
import { findLessonPosition, getAdjacentLessons } from '../domain/lessonNavigation';
import { countStudiedLessons } from '../domain/unitProgress';
import { toSubjectContent } from '../mappers/contentMappers';

jest.mock('../../../services/apiClient', () => ({ api: { get: jest.fn(), post: jest.fn() } }));

const subjectDto = {
  id: 1,
  nombre: 'Biología',
  slug: 'biologia',
  unidades: [
    {
      id: 2,
      titulo: 'Reino Animal',
      orden: 2,
      estado: 'PENDIENTE',
      lecciones: [
        { id: 4, titulo: 'Invertebrados', orden: 2, estado: 'otro' },
        { id: 3, titulo: 'Vertebrados', orden: 1, tieneCuestionario: true, cuestionarioId: 22 },
      ],
    },
    {
      id: 1,
      titulo: 'Genética',
      orden: 1,
      estadoUnidad: 'ESTUDIADO',
      descripcion: null,
      lecciones: [{ id: 1, titulo: 'ADN', orden: 1, estado: 'ESTUDIADO' }],
    },
  ],
};

test('sorts units and lessons, normalizes status and maps optional descriptions', () => {
  const { units } = toSubjectContent(subjectDto);
  expect(units.map(({ id }) => id)).toEqual([1, 2]);
  expect(units[0]).toMatchObject({ description: '', status: 'ESTUDIADO', totalLessons: 1 });
  expect(units[1].lessons.map(({ id }) => id)).toEqual([3, 4]);
  expect(units[1].lessons[1].status).toBe('PENDIENTE');
});

test('navigates across unit boundaries and clamps navigation at the first and last lesson', () => {
  const subject = toSubjectContent(subjectDto);
  expect(getAdjacentLessons(subject, 3)).toMatchObject({ previous: { id: 1 }, next: { id: 4 } });
  expect(getAdjacentLessons(subject, 1)).toMatchObject({ previous: null, next: { id: 3 } });
  expect(getAdjacentLessons(subject, 4)).toMatchObject({ previous: { id: 3 }, next: null });
  expect(findLessonPosition(subject, 3)).toMatchObject({
    unitIndex: 1,
    unitNumber: 2,
    lessonNumber: 1,
  });
  expect(findLessonPosition(subject, 99)).toBeNull();
});

test.each([
  [0, 0],
  [1, 3],
  [3, 3],
])('counts %i studied lessons out of %i', (studied, total) => {
  const lessons = Array.from({ length: total }, (_, i) => ({
    status: i < studied ? 'ESTUDIADO' : 'PENDIENTE',
  }));
  expect(countStudiedLessons({ lessons, totalLessons: total })).toEqual({
    studied,
    total,
    ratio: total ? studied / total : 0,
  });
});

test('reads a subject and lesson and posts study status through the data adapter', async () => {
  api.get.mockResolvedValueOnce({ data: subjectDto }).mockResolvedValueOnce({
    data: {
      id: 5,
      titulo: 'ADN',
      definicion: 'Definición',
      ejemplo: 'Ejemplo',
      estadoEstudiante: 'ESTUDIADO',
    },
  });
  api.post.mockResolvedValueOnce({
    data: { leccionId: 5, estado: 'ESTUDIADO', unidadCompletada: true },
  });
  await expect(contentApi.getSubject('biologia')).resolves.toMatchObject({ name: 'Biología' });
  await expect(contentApi.getLesson(5)).resolves.toMatchObject({
    id: 5,
    status: 'ESTUDIADO',
    definition: 'Definición',
  });
  await expect(contentApi.markLessonStudied(5)).resolves.toEqual({
    lessonId: 5,
    status: 'ESTUDIADO',
    unitCompleted: true,
  });
  expect(api.get.mock.calls).toEqual([['/contenidos/biologia'], ['/lecciones/5']]);
  expect(api.post).toHaveBeenCalledWith('/lecciones/5/marcar-estudiado');
});
