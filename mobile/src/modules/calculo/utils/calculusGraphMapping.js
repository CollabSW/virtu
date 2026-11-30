// T18 - Asociaciones de funciones previamente validadas.

const supportedExpressions = new Set([
  'x^2',
  'sin(x)',
  'cos(x)',
  '1/x',
  '1/(x-1)',
]);

// Incorporar únicamente asociaciones oficiales confirmadas
// con el equipo responsable de T15, T16 y T17.
export const CALCULUS_GRAPH_MAPPINGS = [];

export function getValidatedGraph(entry, mappings = []) {
  if (!entry || entry.id == null || !Array.isArray(mappings)) {
    return null;
  }

  const graph = mappings.find(item =>
    item &&
    String(item.conceptId) === String(entry.id) &&
    item.title === entry.title &&
    item.validated === true
  );

  if (!graph) return null;

  const { expression, xMin, xMax } = graph;

  if (
    typeof expression !== 'string' ||
    !supportedExpressions.has(expression)
  ) {
    return null;
  }

  if (
    !Number.isFinite(xMin) ||
    !Number.isFinite(xMax) ||
    xMin >= xMax
  ) {
    return null;
  }

  return {
    expression,
    xMin,
    xMax,
  };
}

export function canShowGraph(entry) {
  return getValidatedGraph(
    entry,
    CALCULUS_GRAPH_MAPPINGS
  ) !== null;
}