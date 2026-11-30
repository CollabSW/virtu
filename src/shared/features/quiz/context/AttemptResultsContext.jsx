import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const emptyContext = { results: {}, remember: () => {} };
const AttemptResultsContext = createContext(emptyContext);

// Mounted inside the authenticated student navigator: never shared across sessions.
export function AttemptResultsProvider({ children }) {
  const [results, setResults] = useState({});
  const remember = useCallback((result) => {
    setResults((previous) => ({ ...previous, [result.id]: result }));
  }, []);
  const value = useMemo(() => ({ results, remember }), [results, remember]);
  return <AttemptResultsContext.Provider value={value}>{children}</AttemptResultsContext.Provider>;
}

export const useAttemptResults = () => useContext(AttemptResultsContext);
