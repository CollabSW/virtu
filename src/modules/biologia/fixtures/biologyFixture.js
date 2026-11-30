import { ROLES } from '../../../config/roles';
import { HttpError, HTTP_ERROR_KIND } from '../../../shared/services/httpError';
import { dnaQuestions } from './dnaQuestions';

const student = { id: 1, nombreCompleto: 'Estudiante de prueba', rol: ROLES.ESTUDIANTE };
const quizId = 1;
const timeLimitSeconds = 60;
const attempts = new Map();
let currentAttemptId = null;
let studied = false;

function lessonSummary() {
  return {
    id: 1,
    titulo: 'Estructura molecular del ADN',
    orden: 1,
    tieneCuestionario: true,
    cuestionarioId: quizId,
    estadoEstudiante: studied ? 'ESTUDIADO' : 'PENDIENTE',
  };
}

const unit = { id: 1, titulo: 'Genética', orden: 1 };

function startAttempt() {
  const id = attempts.size + 1;
  attempts.set(id, { answers: new Map(), deadline: Date.now() + timeLimitSeconds * 1000 });
  return {
    intentoId: id,
    numeroIntento: id,
    tiempoLimiteSegundos: timeLimitSeconds,
    totalPreguntas: dnaQuestions.length,
    preguntas: dnaQuestions.map(({ id, orden, enunciado, opciones }) => ({
      id,
      orden,
      enunciado,
      opciones,
    })),
  };
}

function reject(kind, status, message) {
  throw new HttpError({ kind, status, serverMessage: message });
}

function answer(attempt, { preguntaId, opcionSeleccionadaId }) {
  const question = dnaQuestions[attempt.answers.size];
  if (
    attempt.result ||
    Date.now() >= attempt.deadline ||
    question?.id !== preguntaId ||
    !question.opciones.some(({ id }) => id === opcionSeleccionadaId)
  ) {
    reject(HTTP_ERROR_KIND.CONFLICT, 409, 'No se puede confirmar esta respuesta.');
  }
  attempt.answers.set(preguntaId, opcionSeleccionadaId);
  return {
    preguntaId,
    esCorrecta: opcionSeleccionadaId === question.correctOptionId,
    explicacion: question.explanation,
    opcionCorrectaId: question.correctOptionId,
  };
}

function finish(id, attempt) {
  if (attempt.result) return attempt.result;
  const retroalimentacion = dnaQuestions.map((question) => {
    const selected = attempt.answers.get(question.id);
    const correct = question.correctOptionId;
    return {
      preguntaId: question.id,
      enunciado: question.enunciado,
      opcionSeleccionadaTexto: question.opciones.find((option) => option.id === selected)?.texto,
      opcionCorrectaTexto: question.opciones.find((option) => option.id === correct).texto,
      acerto: selected === correct,
      solucion: question.explanation,
    };
  });
  const aciertos = retroalimentacion.filter((item) => item.acerto).length;
  const aprobado = aciertos >= 4;
  studied ||= aprobado;
  currentAttemptId = id;
  attempt.result = {
    intentoId: id,
    numeroIntento: id,
    aciertos,
    calificacion: Number(((aciertos / dnaQuestions.length) * 7).toFixed(1)),
    aprobado,
    leccionCompletada: studied,
    fechaEjecucion: new Date().toISOString(),
    retroalimentacion,
  };
  return attempt.result;
}

function history() {
  return [...attempts.entries()]
    .reverse()
    .filter(([, attempt]) => attempt.result)
    .map(([id, { result }]) => ({
      id,
      numeroIntento: result.numeroIntento,
      aciertos: result.aciertos,
      calificacion: result.calificacion,
      aprobado: result.aprobado,
      fechaEjecucion: result.fechaEjecucion,
      esNotaVigente: id === currentAttemptId,
    }));
}

function routeRequest({ method, url, data }, token) {
  if (method === 'post' && url === '/auth/login') {
    if (data.username === 'demo' && data.password === 'demo') {
      return { token: 'biology-fixture-session', usuario: student };
    }
    reject(HTTP_ERROR_KIND.UNAUTHORIZED, 401, 'Usa demo como usuario y contraseña.');
  }
  if (token !== 'biology-fixture-session') reject(HTTP_ERROR_KIND.UNAUTHORIZED, 401);
  if (method === 'get') {
    if (url === '/auth/me') return student;
    if (url === '/contenidos/biologia') {
      return {
        id: 1,
        slug: 'biologia',
        nombre: 'Biología · Datos de prueba',
        unidades: [
          {
            ...unit,
            estadoUnidad: studied ? 'ESTUDIADO' : 'PENDIENTE',
            lecciones: [lessonSummary()],
          },
        ],
      };
    }
    if (url === '/lecciones/1') {
      return {
        ...lessonSummary(),
        unidad: unit,
        definicion: 'El ADN almacena información genética en dos cadenas de nucleótidos.',
        ejemplo: 'La adenina se une a la timina, y la citosina a la guanina.',
        tiempoLimiteSegundos: timeLimitSeconds,
      };
    }
    if (url === `/cuestionarios/${quizId}/historial`) return history();
  }
  if (method === 'post') {
    if (url === `/cuestionarios/${quizId}/iniciar`) return startAttempt();
    const match = /^\/intentos\/(\d+)\/(responder|finalizar)$/.exec(url);
    if (match) {
      const [, attemptId, action] = match;
      const id = Number(attemptId);
      const attempt = attempts.get(id);
      if (attempt) return action === 'responder' ? answer(attempt, data) : finish(id, attempt);
    }
  }
  reject(HTTP_ERROR_KIND.NOT_FOUND, 404, 'La operación no está disponible en el fixture local.');
}

export function runBiologyFixtureRequest(config, token) {
  return { data: routeRequest(config, token), message: null };
}
