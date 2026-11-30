import { api } from '../../../services/apiClient';
import { toAttempt, toFeedback, toHistory, toResult } from '../mappers/quizMappers';

const pathId = (id) => encodeURIComponent(id);

export const quizApi = {
  async start(quizId, startedAt) {
    const { data } = await api.post(`/cuestionarios/${pathId(quizId)}/iniciar`);
    return toAttempt(data, startedAt);
  },
  async answer(attemptId, questionId, optionId) {
    const { data } = await api.post(`/intentos/${pathId(attemptId)}/responder`, {
      preguntaId: questionId,
      opcionSeleccionadaId: optionId,
    });
    return toFeedback(data);
  },
  async finish(attemptId) {
    const { data } = await api.post(`/intentos/${pathId(attemptId)}/finalizar`);
    return toResult(data);
  },
  async history(quizId) {
    const { data } = await api.get(`/cuestionarios/${pathId(quizId)}/historial`);
    return toHistory(data);
  },
};
