function normalizeTitle(text) {
  return text.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/\s+/g, ' ');
}

function hasText(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function positiveInteger(value) {
  return Number.isInteger(value) && value > 0;
}

function validateContent(content) {
  const errors = [];
  const { subjectSlug, unit, lessons, glossary } = content ?? {};
  if (subjectSlug !== 'biologia') errors.push('El slug debe ser biologia.');
  if (!hasText(unit?.titulo) || !hasText(unit?.descripcion) || !positiveInteger(unit?.orden)) {
    errors.push('La unidad debe tener título, descripción y orden válidos.');
  }
  if (!Array.isArray(lessons) || lessons.length === 0) errors.push('Faltan lecciones.');
  if (!Array.isArray(glossary) || glossary.length === 0)
    errors.push('Faltan términos de glosario.');
  const lessonTitles = new Set();
  for (const lesson of Array.isArray(lessons) ? lessons : []) {
    if (!lesson || !hasText(lesson.titulo)) {
      errors.push('Falta el título de una lección.');
      continue;
    }
    const { titulo, orden, definicion, ejemplo, quiz } = lesson;
    const title = normalizeTitle(titulo);
    if (lessonTitles.has(title)) errors.push(`Lección duplicada: ${titulo}.`);
    lessonTitles.add(title);
    if (!positiveInteger(orden)) errors.push(`Orden inválido en ${titulo}.`);
    if (!hasText(definicion) || definicion.trim().split(/\s+/).length > 60) {
      errors.push(`${titulo}: la definición debe tener de 1 a 60 palabras.`);
    }
    if (!hasText(ejemplo) || ejemplo.length > 2000) {
      errors.push(`${titulo}: el ejemplo debe tener de 1 a 2000 caracteres.`);
    }
    if (!positiveInteger(quiz?.tiempoLimiteSegundos)) errors.push(`${titulo}: tiempo inválido.`);
    const questions = quiz?.questions;
    if (!Array.isArray(questions) || questions.length !== 5) {
      errors.push(`${titulo}: se requieren 5 preguntas.`);
      continue;
    }
    const orders = new Set();
    for (const question of questions) {
      if (!positiveInteger(question?.orden) || question.orden > 5 || orders.has(question.orden)) {
        errors.push(`${titulo}: los órdenes deben ser únicos y estar entre 1 y 5.`);
      }
      orders.add(question?.orden);
      if (!hasText(question?.enunciado)) errors.push(`${titulo}: falta un enunciado.`);
      const options = question?.opciones;
      if (!Array.isArray(options) || options.length !== 4) {
        errors.push(`${titulo}: cada pregunta requiere 4 opciones.`);
        continue;
      }
      if (options.filter((option) => option?.esCorrecta === true).length !== 1) {
        errors.push(`${titulo}: cada pregunta requiere una sola respuesta correcta.`);
      }
      if (
        options.some(
          (option) =>
            !hasText(option?.texto) ||
            !hasText(option?.explicacion) ||
            typeof option?.esCorrecta !== 'boolean',
        )
      ) {
        errors.push(`${titulo}: cada opción requiere texto, explicación y un indicador booleano.`);
      }
    }
  }
  const concepts = new Set();
  for (const term of Array.isArray(glossary) ? glossary : []) {
    if (
      !hasText(term?.tematica) ||
      !hasText(term?.concepto) ||
      !hasText(term?.definicion) ||
      typeof term?.esFlashcard !== 'boolean'
    ) {
      errors.push('Un término de glosario tiene datos incompletos.');
      continue;
    }
    const concept = normalizeTitle(term.concepto);
    if (concepts.has(concept)) errors.push(`Concepto duplicado: ${term.concepto}.`);
    concepts.add(concept);
  }
  return errors;
}

function planSeed({ content, subject, glossary }) {
  const existingUnit = subject.unidades.find(
    (unit) => normalizeTitle(unit.titulo) === normalizeTitle(content.unit.titulo),
  );
  const operations = [
    existingUnit
      ? { type: 'SKIP_UNIT', label: existingUnit.titulo, unitId: existingUnit.id }
      : { type: 'CREATE_UNIT', label: content.unit.titulo, payload: content.unit },
  ];
  const existingLessons = new Map(
    (existingUnit?.lecciones ?? []).map((lesson) => [normalizeTitle(lesson.titulo), lesson]),
  );
  for (const { quiz, ...payload } of content.lessons) {
    const label = payload.titulo;
    const lessonKey = normalizeTitle(label);
    const quizKey = lessonKey;
    const exists = existingLessons.get(lessonKey);
    const hasQuiz = Boolean(exists?.tieneCuestionario || exists?.cuestionarioId);
    operations.push(
      exists
        ? { type: 'SKIP_LESSON', label, lessonKey, lessonId: exists.id, hasQuiz }
        : { type: 'CREATE_LESSON', label, lessonKey, payload },
    );
    if (hasQuiz) {
      operations.push({ type: 'SKIP_QUIZ', label, quizKey });
      continue;
    }
    const { questions, ...quizPayload } = quiz;
    operations.push({ type: 'CREATE_QUIZ', label, lessonKey, quizKey, payload: quizPayload });
    for (const question of questions) {
      operations.push({
        type: 'CREATE_QUESTION',
        label: `${label} · pregunta ${question.orden}`,
        quizKey,
        payload: question,
      });
    }
  }
  const concepts = new Set(glossary.map((term) => normalizeTitle(term.concepto)));
  for (const payload of content.glossary) {
    const label = payload.concepto;
    operations.push(
      concepts.has(normalizeTitle(label))
        ? { type: 'SKIP_TERM', label }
        : { type: 'CREATE_TERM', label, payload },
    );
  }
  return { operations };
}

function summarizePlan(operations) {
  const counts = {};
  for (const { type } of operations) counts[type] = (counts[type] ?? 0) + 1;
  return counts;
}

module.exports = { normalizeTitle, validateContent, planSeed, summarizePlan };
