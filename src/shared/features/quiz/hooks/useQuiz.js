import { useCallback, useEffect, useRef, useState } from 'react';
import { quizApi } from '../api/quizApi';
import { initialQuizState, quizReducer, remainingSeconds } from '../domain/quizMachine';
import { useQuizTimer } from './useQuizTimer';

export function useQuiz(quizId, adapter = quizApi) {
  const [state, setState] = useState(initialQuizState);
  const current = useRef(initialQuizState);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  // The synchronous ref closes the gap between two taps before React renders.
  const send = useCallback((event) => {
    const previous = current.current;
    const next = quizReducer(previous, event);
    current.current = next;
    if (mounted.current) setState(next);
    return next !== previous;
  }, []);
  const expire = useCallback(() => send({ type: 'EXPIRE' }), [send]);
  const remaining = useQuizTimer(state.attempt?.deadline, expire);

  async function start() {
    if (!send({ type: 'START' })) return;
    try {
      const attempt = await adapter.start(quizId, Date.now());
      send({ type: 'STARTED', attempt });
      if (!remainingSeconds(attempt.deadline, Date.now())) expire();
    } catch (error) {
      send({ type: 'FAILED', error });
    }
  }

  async function confirm() {
    const snapshot = current.current;
    if (snapshot.attempt && !remainingSeconds(snapshot.attempt.deadline, Date.now())) expire();
    if (!send({ type: 'CONFIRM' })) return;
    try {
      const feedback = await adapter.answer(
        snapshot.attempt.id,
        snapshot.attempt.questions[snapshot.index].id,
        snapshot.selectedId,
      );
      send({ type: 'CONFIRMED', feedback });
    } catch (error) {
      send({ type: 'FAILED', error });
    }
  }

  const finish = useCallback(async () => {
    if (!send({ type: 'FINISH' })) return;
    try {
      send({ type: 'FINISHED', result: await adapter.finish(current.current.attempt.id) });
    } catch (error) {
      send({ type: 'FAILED', error });
    }
  }, [adapter, send]);

  useEffect(() => {
    if (state.status === 'expired' || state.status === 'ready') void finish();
  }, [state.status, finish]);

  // Only a read is retried after an ambiguous finalization. Never POST twice.
  async function recoverResult() {
    const history = await adapter.history(quizId);
    const result = history.find(
      (item) => item.id === current.current.attempt?.id && item.grade != null,
    );
    if (result) send({ type: 'FINISHED', result });
    return Boolean(result);
  }

  return {
    state,
    remaining,
    start,
    confirm,
    recoverResult,
    select: (optionId) => send({ type: 'SELECT', optionId }),
    next: () => send({ type: 'NEXT' }),
  };
}
