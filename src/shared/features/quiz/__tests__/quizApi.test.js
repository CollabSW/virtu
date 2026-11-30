import { api } from '../../../services/apiClient';
import { quizApi } from '../api/quizApi';

jest.mock('../../../services/apiClient', () => ({ api: { get: jest.fn(), post: jest.fn() } }));

const dto = {
  intentoId: 9,
  numeroIntento: 2,
  tiempoLimiteSegundos: 300,
  totalPreguntas: 5,
  preguntas: Array.from({ length: 5 }, (_, index) => ({
    id: index + 1,
    orden: index + 1,
    enunciado: `Pregunta ${index + 1}`,
    opciones: [1, 2, 3, 4].map((id) => ({ id, texto: `Opción ${id}` })),
  })),
};

test('maps start questions and deadline from the documented contract', async () => {
  api.post.mockResolvedValue({ data: dto });
  const attempt = await quizApi.start(2, 1000);
  expect(api.post).toHaveBeenCalledWith('/cuestionarios/2/iniciar');
  expect(attempt).toMatchObject({ id: 9, number: 2, deadline: 301000 });
  expect(attempt.questions).toHaveLength(5);
  expect(attempt.questions[0].options[0]).toEqual({ id: 1, text: 'Opción 1' });
});

test.each([
  {},
  { ...dto, preguntas: [] },
  { ...dto, tiempoLimiteSegundos: 0 },
  {
    ...dto,
    preguntas: dto.preguntas.map((question) => ({ ...question, opciones: [] })),
  },
])('rejects invalid server quizzes', async (data) => {
  api.post.mockResolvedValue({ data });
  await expect(quizApi.start(2, 0)).rejects.toThrow('cinco preguntas');
});

test('submits only documented answer fields', async () => {
  api.post.mockResolvedValue({
    data: { preguntaId: 1, esCorrecta: false, explicacion: 'Solución', opcionCorrectaId: 4 },
  });
  expect(await quizApi.answer(9, 1, 2)).toEqual({
    questionId: 1,
    correct: false,
    explanation: 'Solución',
    correctOptionId: 4,
  });
  expect(api.post).toHaveBeenCalledWith('/intentos/9/responder', {
    preguntaId: 1,
    opcionSeleccionadaId: 2,
  });
});

test('maps server grades, completion and review without calculating a grading policy', async () => {
  api.post.mockResolvedValue({
    data: {
      intentoId: 9,
      numeroIntento: 2,
      aciertos: 4,
      calificacion: 5.8,
      aprobado: true,
      leccionCompletada: true,
      fechaEjecucion: '2026-11-30',
      retroalimentacion: [
        {
          preguntaId: 1,
          enunciado: 'Pregunta',
          opcionSeleccionadaTexto: 'A',
          opcionCorrectaTexto: 'B',
          acerto: false,
          solucion: 'Explicación',
        },
      ],
    },
  });
  expect(await quizApi.finish(9)).toMatchObject({
    grade: 5.8,
    passed: true,
    lessonCompleted: true,
    review: [{ correctText: 'B' }],
  });
  expect(api.post).toHaveBeenCalledWith('/intentos/9/finalizar');
});

test('uses the server current-grade flag, not the highest score', async () => {
  api.get.mockResolvedValue({
    data: [
      { id: 1, aciertos: 5, esNotaVigente: false },
      { id: 2, aciertos: 2, esNotaVigente: true },
    ],
  });
  expect(await quizApi.history(2)).toMatchObject([{ current: false }, { current: true }]);
  expect(api.get).toHaveBeenCalledWith('/cuestionarios/2/historial');
});
