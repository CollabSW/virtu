import { initialQuizState, quizReducer, remainingSeconds } from '../domain/quizMachine';

const questions = [1, 2].map((id) => ({ id, options: [{ id: 10 }, { id: 20 }] }));
const answering = { ...initialQuizState, status: 'answering', attempt: { id: 1, questions } };
const transition = (state, type, extra = {}) => quizReducer(state, { type, ...extra });

test('starts, loads, selects, locks, advances and finishes without mutating its input', () => {
  const started = transition(initialQuizState, 'START');
  let state = transition(started, 'STARTED', { attempt: answering.attempt });
  for (let index = 0; index < 2; index++) {
    state = transition(state, 'SELECT', { optionId: 10 });
    const selected = state;
    state = transition(state, 'CONFIRM');
    expect(selected.status).toBe('answering');
    expect(transition(state, 'SELECT', { optionId: 20 })).toBe(state);
    expect(transition(state, 'CONFIRM')).toBe(state);
    state = transition(state, 'CONFIRMED', { feedback: { correct: true } });
    expect(transition(state, 'SELECT', { optionId: 20 })).toBe(state);
    state = transition(state, 'NEXT');
  }
  expect(state.status).toBe('ready');
  expect(state.answers).toHaveLength(2);
  state = transition(state, 'FINISH');
  expect(transition(state, 'FINISH')).toBe(state);
  state = transition(state, 'FINISHED', { result: { grade: 7 } });
  expect(state.status).toBe('completed');
  expect(state.result.grade).toBe(7);
  expect(initialQuizState.status).toBe('idle');
});

test.each([
  'STARTED',
  'SELECT',
  'CONFIRM',
  'CONFIRMED',
  'NEXT',
  'EXPIRE',
  'FINISH',
  'FINISHED',
  'FAILED',
  'UNKNOWN',
])('ignores invalid %s in idle', (type) => {
  expect(transition(initialQuizState, type)).toBe(initialQuizState);
});

test('requires a valid selection and cannot start twice', () => {
  expect(transition(answering, 'CONFIRM')).toBe(answering);
  expect(transition(answering, 'SELECT', { optionId: 99 })).toBe(answering);
  expect(transition(answering, 'START')).toBe(answering);
});

test.each(['answering', 'feedback', 'ready', 'answerError'])(
  'expiration blocks confirmation in %s',
  (status) => {
    const state = transition({ ...answering, status }, 'EXPIRE');
    expect(state.status).toBe('expired');
    expect(state.expired).toBe(true);
    expect(transition(state, 'CONFIRM')).toBe(state);
    expect(transition(state, 'FINISH').status).toBe('finishing');
  },
);

test('expiration waits for an in-flight answer before finishing', () => {
  let state = transition({ ...answering, status: 'submitting', selectedId: 10 }, 'EXPIRE');
  expect(state.status).toBe('submitting');
  expect(transition(state, 'FINISH')).toBe(state);
  state = transition(state, 'CONFIRMED', { feedback: { correct: false } });
  expect(state.status).toBe('expired');
  expect(state.answers[0].selectedId).toBe(10);
});

test.each([
  ['starting', 'startError'],
  ['submitting', 'answerError'],
  ['finishing', 'finishError'],
])('preserves confirmed answers on failure in %s', (status, expected) => {
  const state = { ...answering, status, answers: [{ selectedId: 10 }] };
  const error = new Error('offline');
  const failed = transition(state, 'FAILED', { error });
  expect(failed.status).toBe(expected);
  expect(failed.answers).toBe(state.answers);
  expect(failed.error).toBe(error);
});

test('can reconcile a finalization from history without resubmitting', () => {
  const state = { ...answering, status: 'finishError' };
  expect(transition(state, 'FINISH')).toBe(state);
  expect(transition(state, 'FINISHED', { result: {} }).status).toBe('completed');
});

test('remaining time uses an absolute deadline and rounds up', () => {
  expect(remainingSeconds(10000, 1000)).toBe(9);
  expect(remainingSeconds(10000, 9999)).toBe(1);
  expect(remainingSeconds(10000, 15000)).toBe(0);
});
