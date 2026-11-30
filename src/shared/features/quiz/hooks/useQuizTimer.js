import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { remainingSeconds } from '../domain/quizMachine';

export function useQuizTimer(deadline, onExpire) {
  const [remaining, setRemaining] = useState(null);
  useEffect(() => {
    if (!deadline) return;
    const update = () => {
      const seconds = remainingSeconds(deadline, Date.now());
      setRemaining(seconds);
      if (seconds === 0) onExpire();
    };
    update();
    const interval = setInterval(update, 250);
    const subscription = AppState.addEventListener('change', (status) => {
      if (status === 'active') update();
    });
    return () => {
      clearInterval(interval);
      subscription.remove();
    };
  }, [deadline, onExpire]);
  return remaining;
}
