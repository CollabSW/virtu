import { isStudied } from './studyStatus';

export function countStudiedLessons(unit) {
  const studied = unit.lessons.filter(({ status }) => isStudied(status)).length;
  const total = unit.totalLessons ?? unit.lessons.length;
  return { studied, total, ratio: total ? studied / total : 0 };
}
