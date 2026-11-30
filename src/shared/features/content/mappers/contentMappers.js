import { isStudied, STUDY_STATUS } from '../domain/studyStatus';

function normalizeStatus(status) {
  return isStudied(status) ? STUDY_STATUS.STUDIED : STUDY_STATUS.PENDING;
}

function toLessonSummary(dto) {
  return {
    id: dto.id,
    title: dto.titulo ?? '',
    order: dto.orden,
    hasQuiz: Boolean(dto.tieneCuestionario),
    quizId: dto.cuestionarioId ?? null,
    status: normalizeStatus(dto.estadoEstudiante ?? dto.estado),
  };
}

function byOrder(first, second) {
  return first.order - second.order;
}

function toUnit(dto) {
  const lessons = (dto.lecciones ?? []).map(toLessonSummary).sort(byOrder);
  return {
    id: dto.id,
    title: dto.titulo ?? '',
    description: dto.descripcion ?? '',
    order: dto.orden,
    status: normalizeStatus(dto.estadoUnidad ?? dto.estado),
    totalLessons: dto.totalLecciones ?? lessons.length,
    lessons,
  };
}

export function toSubjectContent(dto) {
  return {
    id: dto.id,
    name: dto.nombre ?? '',
    slug: dto.slug,
    summary: dto.resumen ?? '',
    units: (dto.unidades ?? []).map(toUnit).sort(byOrder),
  };
}

export function toLesson(dto) {
  return {
    ...toLessonSummary(dto),
    definition: dto.definicion ?? '',
    example: dto.ejemplo ?? '',
    unit: dto.unidad ? { id: dto.unidad.id, title: dto.unidad.titulo ?? '' } : null,
    timeLimitSeconds: dto.tiempoLimiteSegundos ?? null,
  };
}

export function toMarkStudiedResult(dto) {
  return {
    lessonId: dto.leccionId,
    status: normalizeStatus(dto.estado),
    unitCompleted: Boolean(dto.unidadCompletada),
  };
}
