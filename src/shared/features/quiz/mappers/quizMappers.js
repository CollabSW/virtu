export function toAttempt(dto, startedAt) {
  if (
    !dto?.intentoId ||
    dto.totalPreguntas !== 5 ||
    dto.preguntas?.length !== 5 ||
    !(dto.tiempoLimiteSegundos > 0) ||
    dto.preguntas.some((question) => question.opciones?.length !== 4)
  ) {
    throw new Error('El servidor no entregó un cuestionario válido de cinco preguntas.');
  }
  return {
    id: dto.intentoId,
    number: dto.numeroIntento,
    deadline: startedAt + dto.tiempoLimiteSegundos * 1000,
    questions: [...dto.preguntas]
      .sort((a, b) => a.orden - b.orden)
      .map((question) => ({
        id: question.id,
        text: question.enunciado,
        options: question.opciones.map((option) => ({ id: option.id, text: option.texto })),
      })),
  };
}

export function toFeedback(dto) {
  return {
    questionId: dto.preguntaId,
    correct: dto.esCorrecta,
    explanation: dto.explicacion ?? null,
    correctOptionId: dto.opcionCorrectaId ?? null,
  };
}

export function toResult(dto) {
  return {
    id: dto.intentoId,
    number: dto.numeroIntento,
    correctCount: dto.aciertos,
    grade: dto.calificacion,
    passed: dto.aprobado,
    lessonCompleted: dto.leccionCompletada,
    date: dto.fechaEjecucion,
    review: (dto.retroalimentacion ?? []).map((item) => ({
      questionId: item.preguntaId,
      text: item.enunciado,
      selectedText: item.opcionSeleccionadaTexto,
      correctText: item.opcionCorrectaTexto,
      correct: item.acerto,
      explanation: item.solucion,
    })),
  };
}

export function toHistory(dtos) {
  return dtos.map((dto) => ({
    id: dto.id,
    number: dto.numeroIntento,
    correctCount: dto.aciertos,
    grade: dto.calificacion,
    passed: dto.aprobado,
    current: dto.esNotaVigente === true,
    date: dto.fechaEjecucion,
  }));
}
