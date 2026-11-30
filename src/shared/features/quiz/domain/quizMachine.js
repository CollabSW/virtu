export const initialQuizState = {
  status: 'idle',
  attempt: null,
  index: 0,
  selectedId: null,
  answers: [],
  expired: false,
  error: null,
  result: null,
};

export function remainingSeconds(deadline, now) {
  return Math.max(0, Math.ceil((deadline - now) / 1000));
}

// Events describe facts. HTTP, clocks and navigation belong outside this reducer.
export function quizReducer(state, event) {
  switch (event.type) {
    case 'START':
      return state.status === 'idle' ? { ...state, status: 'starting' } : state;
    case 'STARTED':
      return state.status === 'starting'
        ? { ...state, status: 'answering', attempt: event.attempt }
        : state;
    case 'SELECT':
      return state.status === 'answering' &&
        state.attempt.questions[state.index].options.some(({ id }) => id === event.optionId)
        ? { ...state, selectedId: event.optionId }
        : state;
    case 'CONFIRM':
      return state.status === 'answering' && state.selectedId !== null
        ? { ...state, status: 'submitting', error: null }
        : state;
    case 'CONFIRMED':
      return state.status === 'submitting'
        ? {
            ...state,
            status: state.expired ? 'expired' : 'feedback',
            answers: [...state.answers, { ...event.feedback, selectedId: state.selectedId }],
          }
        : state;
    case 'NEXT':
      if (state.status !== 'feedback') return state;
      return state.index + 1 < state.attempt.questions.length
        ? { ...state, status: 'answering', index: state.index + 1, selectedId: null }
        : { ...state, status: 'ready' };
    case 'EXPIRE':
      if (!['answering', 'submitting', 'feedback', 'ready', 'answerError'].includes(state.status))
        return state;
      return {
        ...state,
        expired: true,
        status: state.status === 'submitting' ? 'submitting' : 'expired',
      };
    case 'FINISH':
      return ['ready', 'expired'].includes(state.status)
        ? { ...state, status: 'finishing', error: null }
        : state;
    case 'FINISHED':
      return ['finishing', 'finishError'].includes(state.status)
        ? { ...state, status: 'completed', result: event.result, error: null }
        : state;
    case 'FAILED': {
      const errors = {
        starting: 'startError',
        submitting: 'answerError',
        finishing: 'finishError',
      };
      return errors[state.status]
        ? { ...state, status: errors[state.status], error: event.error }
        : state;
    }
    default:
      return state;
  }
}
