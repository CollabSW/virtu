import { countStudiedLessons } from './unitProgress';

export function getSubjectProgress(units) {
  const unitProgress = units.map((unit) => ({
    ...countStudiedLessons(unit),
    id: unit.id,
    title: unit.title,
  }));
  const totalLessons = unitProgress.reduce((total, unit) => total + unit.total, 0);
  const studiedLessons = unitProgress.reduce((total, unit) => total + unit.studied, 0);
  return {
    units: unitProgress,
    totalUnits: units.length,
    studiedUnits: unitProgress.filter((unit) => unit.total > 0 && unit.studied === unit.total)
      .length,
    totalLessons,
    studiedLessons,
    ratio: totalLessons ? studiedLessons / totalLessons : 0,
  };
}
