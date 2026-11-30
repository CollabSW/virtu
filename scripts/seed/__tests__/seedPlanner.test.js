/** @jest-environment node */
const content = require('../biologia-content.json');
const { normalizeTitle, validateContent, planSeed, summarizePlan } = require('../seedPlanner');

test('the real dataset is valid and its create plan is ordered by dependency', () => {
  expect(validateContent(content)).toEqual([]);
  const { operations } = planSeed({ content, subject: { unidades: [] }, glossary: [] });
  expect(summarizePlan(operations)).toEqual({
    CREATE_UNIT: 1,
    CREATE_LESSON: 3,
    CREATE_QUIZ: 3,
    CREATE_QUESTION: 15,
    CREATE_TERM: 24,
  });
  expect(operations.slice(0, 4).map(({ type }) => type)).toEqual([
    'CREATE_UNIT',
    'CREATE_LESSON',
    'CREATE_QUIZ',
    'CREATE_QUESTION',
  ]);
});

test.each([
  (data) => {
    data.lessons[0].definicion = 'muy '.repeat(61);
  },
  (data) => {
    data.lessons[0].ejemplo = 'a'.repeat(2001);
  },
  (data) => {
    data.lessons[0].quiz.questions.pop();
  },
  (data) => {
    data.lessons[0].quiz.questions[0].opciones.pop();
  },
  (data) => {
    data.lessons[0].quiz.questions[0].opciones[0].esCorrecta = true;
  },
  (data) => {
    delete data.lessons[0].quiz.questions[0].opciones[0].explicacion;
  },
  (data) => {
    data.glossary.push({
      ...data.glossary[0],
      concepto: normalizeTitle(data.glossary[0].concepto),
    });
  },
])('rejects invalid seed content', (modify) => {
  const data = structuredClone(content);
  modify(data);
  expect(validateContent(data).length).toBeGreaterThan(0);
});

test('a completed seed has no creates and an existing lesson without a quiz gets only its quiz', () => {
  const lecciones = content.lessons.map(({ titulo }, i) => ({
    id: i + 10,
    titulo: normalizeTitle(titulo).toUpperCase(),
    tieneCuestionario: true,
    cuestionarioId: i + 20,
  }));
  const subject = { unidades: [{ id: 2, titulo: ' EL REINO ANIMAL ', lecciones }] };
  const glossary = [
    { concepto: 'Genotipo' },
    ...content.glossary.map(({ concepto }) => ({
      concepto: normalizeTitle(concepto).toUpperCase(),
    })),
  ];
  const existing = summarizePlan(planSeed({ content, subject, glossary }).operations);
  expect(existing).toEqual({ SKIP_UNIT: 1, SKIP_LESSON: 3, SKIP_QUIZ: 3, SKIP_TERM: 24 });
  lecciones[0].tieneCuestionario = false;
  lecciones[0].cuestionarioId = null;
  const missing = summarizePlan(planSeed({ content, subject, glossary }).operations);
  expect(missing).toEqual({
    SKIP_UNIT: 1,
    SKIP_LESSON: 3,
    SKIP_QUIZ: 2,
    CREATE_QUIZ: 1,
    CREATE_QUESTION: 5,
    SKIP_TERM: 24,
  });
});
