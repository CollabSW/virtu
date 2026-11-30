import { getSubjectProgress } from '../domain/subjectProgress';

test('empty subjects and units are not counted as completed', () => {
  expect(getSubjectProgress([])).toMatchObject({ totalUnits: 0, totalLessons: 0, ratio: 0 });
  expect(getSubjectProgress([{ lessons: [] }])).toMatchObject({ studiedUnits: 0, ratio: 0 });
});

test('weights progress by lessons and respects backend totalLessons', () => {
  const result = getSubjectProgress([
    { id: 1, lessons: [{ status: 'ESTUDIADO' }], totalLessons: 1 },
    { id: 2, lessons: [{ status: 'ESTUDIADO' }, { status: 'PENDIENTE' }], totalLessons: 3 },
  ]);
  expect(result).toMatchObject({
    totalUnits: 2,
    studiedUnits: 1,
    totalLessons: 4,
    studiedLessons: 2,
    ratio: 0.5,
  });
  expect(result.units[1].ratio).toBeCloseTo(1 / 3);
});
