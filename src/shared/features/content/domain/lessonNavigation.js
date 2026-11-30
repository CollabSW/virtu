function ordered(items) {
  return [...items].sort((first, second) => first.order - second.order);
}

export function flattenLessons(subject) {
  return ordered(subject?.units ?? []).flatMap((unit, unitIndex) =>
    ordered(unit.lessons).map((lesson, index) => ({
      unitIndex,
      unitNumber: unitIndex + 1,
      lessonNumber: index + 1,
      unit,
      lesson,
    })),
  );
}

export function findLessonPosition(subject, lessonId) {
  return flattenLessons(subject).find(({ lesson }) => lesson.id === lessonId) ?? null;
}

export function getAdjacentLessons(subject, lessonId) {
  const lessons = flattenLessons(subject);
  const index = lessons.findIndex(({ lesson }) => lesson.id === lessonId);
  if (index < 0) return { previous: null, next: null };
  return {
    previous: lessons[index - 1]?.lesson ?? null,
    next: lessons[index + 1]?.lesson ?? null,
  };
}
