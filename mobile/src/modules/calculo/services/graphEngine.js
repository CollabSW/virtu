/**
 * Motor seguro para graficar f(x).
 *
 * Tokenizador + parser descendente recursivo + intérprete propio del AST.
 * Sin dependencias y sin evaluación dinámica: solo se acepta una lista blanca
 * de símbolos (números, x, + - * / ^ con alias unicode × ÷ −, paréntesis, pi/e
 * y sin cos tan sqrt abs ln log exp).
 */

export const GRAPH_LIMITS = {
  maxExpressionLength: 120,
  maxTokens: 200,
  maxDepth: 32,
  maxSamples: 400,
};

const MAX_SPAN = 1000;

const FUNCTIONS = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  sqrt: Math.sqrt,
  abs: Math.abs,
  ln: Math.log,
  log: Math.log10,
  exp: Math.exp,
};

const CONSTANTS = {
  pi: Math.PI,
  e: Math.E,
};

const SYMBOL_PREFIXES = ['sqrt', 'sin', 'cos', 'tan', 'abs', 'log', 'exp', 'ln', 'pi', 'e', 'x'];

function wordToken(name) {
  if (Object.prototype.hasOwnProperty.call(FUNCTIONS, name)) {
    return { type: 'func', name };
  }
  if (Object.prototype.hasOwnProperty.call(CONSTANTS, name)) {
    return { type: 'const', value: CONSTANTS[name] };
  }
  if (name === 'x') {
    return { type: 'var' };
  }
  return null;
}

function splitAlphabetRun(name) {
  const exact = wordToken(name);
  if (exact) return [exact];

  const parts = [];
  let offset = 0;
  while (offset < name.length) {
    const rest = name.slice(offset);
    const match = SYMBOL_PREFIXES.find((prefix) => rest.startsWith(prefix));
    if (!match) return null;
    parts.push(wordToken(match));
    offset += match.length;
  }
  return parts;
}

// Alias de operadores que la app muestra en la ayuda de sintaxis.
const OPERATOR_ALIASES = new Map([
  ['×', '*'],
  ['÷', '/'],
  ['−', '-'],
]);

// Multiplicación implícita: un valor seguido de otro valor (p. ej. 2x, 3sin(x), (x+1)(x-1))
// inserta automáticamente el operador '*'.
const VALUE_ENDING = new Set(['number', 'var', 'const', 'rparen']);
const VALUE_STARTING = new Set(['number', 'var', 'const', 'func', 'lparen']);

class GraphError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

function fail(code, message) {
  throw new GraphError(code, message);
}

function appendToken(tokens, token) {
  if (tokens.length >= GRAPH_LIMITS.maxTokens) {
    fail('too-complex', `La expresión tiene demasiados símbolos (máximo ${GRAPH_LIMITS.maxTokens}).`);
  }
  tokens.push(token);
}

function pushToken(tokens, token) {
  const previous = tokens[tokens.length - 1];
  if (previous && VALUE_ENDING.has(previous.type) && VALUE_STARTING.has(token.type)) {
    appendToken(tokens, { type: 'op', value: '*' });
  }
  appendToken(tokens, token);
}

function tokenize(expression) {
  const tokens = [];
  let index = 0;

  while (index < expression.length) {
    const char = expression[index];

    if (/\s/.test(char)) {
      index += 1;
      continue;
    }

    if (/[0-9]/.test(char) || (char === '.' && /[0-9]/.test(expression[index + 1] ?? ''))) {
      const start = index;
      while (index < expression.length && /[0-9.]/.test(expression[index])) index += 1;
      const raw = expression.slice(start, index);
      const value = Number(raw);
      if (!Number.isFinite(value) || !/^(?:[0-9]+(?:\.[0-9]*)?|\.[0-9]+)$/.test(raw)) {
        fail('unknown-token', `El número "${raw}" no es válido.`);
      }
      pushToken(tokens, { type: 'number', value });
      continue;
    }

    if (/[a-zA-Z]/.test(char)) {
      const start = index;
      while (index < expression.length && /[a-zA-Z]/.test(expression[index])) index += 1;
      const raw = expression.slice(start, index);
      const parts = splitAlphabetRun(raw.toLowerCase());
      if (!parts) {
        fail('unknown-token', `"${raw}" no es un símbolo permitido.`);
      }
      parts.forEach((part) => pushToken(tokens, part));
      continue;
    }

    const operator = OPERATOR_ALIASES.get(char) ?? char;
    if ('+-*/^'.includes(operator)) {
      pushToken(tokens, { type: 'op', value: operator });
      index += 1;
      continue;
    }

    if (char === '(') {
      pushToken(tokens, { type: 'lparen' });
      index += 1;
      continue;
    }

    if (char === ')') {
      pushToken(tokens, { type: 'rparen' });
      index += 1;
      continue;
    }

    fail('unknown-token', `El carácter "${char}" no está permitido en la expresión.`);
  }

  tokens.push({ type: 'eof' });
  return tokens;
}

function parse(tokens) {
  let position = 0;
  let depth = 0;

  const peek = () => tokens[position];
  const next = () => tokens[position++];

  const expect = (type, message) => {
    const token = next();
    if (token.type !== type) fail('unexpected-token', message);
    return token;
  };

  const enter = () => {
    depth += 1;
    if (depth > GRAPH_LIMITS.maxDepth) {
      fail('too-complex', `La expresión anida demasiados paréntesis (máximo ${GRAPH_LIMITS.maxDepth}).`);
    }
  };

  const parseExpression = () => {
    let left = parseTerm();
    while (peek().type === 'op' && (peek().value === '+' || peek().value === '-')) {
      const op = next().value;
      const right = parseTerm();
      left = { type: 'binary', op, left, right, hasX: left.hasX || right.hasX };
    }
    return left;
  };

  const parseTerm = () => {
    let left = parseUnary();
    while (peek().type === 'op' && (peek().value === '*' || peek().value === '/')) {
      const op = next().value;
      const right = parseUnary();
      left = { type: 'binary', op, left, right, hasX: left.hasX || right.hasX };
    }
    return left;
  };

  const parseUnary = () => {
    const token = peek();
    if (token.type === 'op' && (token.value === '-' || token.value === '+')) {
      next();
      const argument = parseUnary();
      return { type: 'unary', op: token.value, argument, hasX: argument.hasX };
    }
    return parsePower();
  };

  const parsePower = () => {
    const base = parseAtom();
    const token = peek();
    if (token.type === 'op' && token.value === '^') {
      next();
      const exponent = parseUnary();
      return {
        type: 'binary',
        op: '^',
        left: base,
        right: exponent,
        hasX: base.hasX || exponent.hasX,
      };
    }
    return base;
  };

  const parseAtom = () => {
    const token = next();

    if (token.type === 'number' || token.type === 'const') {
      return { type: 'number', value: token.value, hasX: false };
    }

    if (token.type === 'var') {
      return { type: 'variable', hasX: true };
    }

    if (token.type === 'lparen') {
      enter();
      const inner = parseExpression();
      depth -= 1;
      expect('rparen', 'Falta cerrar un paréntesis.');
      return inner;
    }

    if (token.type === 'func') {
      enter();
      expect('lparen', `La función ${token.name} necesita paréntesis: ${token.name}(x).`);
      const argument = parseExpression();
      depth -= 1;
      expect('rparen', `Falta cerrar el paréntesis de ${token.name}(...).`);
      return { type: 'call', name: token.name, argument, hasX: argument.hasX };
    }

    return fail('unexpected-token', 'La expresión está incompleta.');
  };

  const ast = parseExpression();
  if (peek().type !== 'eof') {
    fail('unexpected-token', 'Hay símbolos sin usar al final de la expresión.');
  }
  return ast;
}

function computeValue(node, x) {
  switch (node.type) {
    case 'number':
      return node.value;
    case 'variable':
      return x;
    case 'unary': {
      const value = evaluate(node.argument, x);
      return node.op === '-' ? -value : value;
    }
    case 'binary': {
      const left = evaluate(node.left, x);
      const right = evaluate(node.right, x);
      switch (node.op) {
        case '+':
          return left + right;
        case '-':
          return left - right;
        case '*':
          return left * right;
        case '/':
          // Un divisor constante en cero es un error de la expresión; si depende de x
          // solo es un punto sin definir (asíntota) y lo reporta el muestreo.
          if (right === 0 && !node.right.hasX) {
            fail('division-by-zero', 'Hay una división por cero en la expresión.');
          }
          return left / right;
        case '^':
          return Math.pow(left, right);
        default:
          return fail('unexpected-token', 'Operador no permitido en la expresión.');
      }
    }
    case 'call':
      return FUNCTIONS[node.name](evaluate(node.argument, x));
    default:
      return fail('unexpected-token', 'No se pudo interpretar la expresión.');
  }
}

function evaluate(node, x) {
  const value = computeValue(node, x);
  if (!node.hasX && !Number.isFinite(value)) {
    fail('not-a-number', 'La expresión produce un resultado que no es un número válido.');
  }
  return value;
}

function sampleX(index, count, min, max) {
  if (index === 0) return min;
  if (index === count - 1) return max;
  return min + (max - min) * (index / (count - 1));
}

// ponytail: |y| > 1e6 se considera divergencia para el dibujo; dominios con valores
// legítimos por encima de ese tope necesitan una escala relativa en lugar de absoluta.
const MAX_ABS_Y = 1e6;
const isPlottable = (y) => Number.isFinite(y) && Math.abs(y) <= MAX_ABS_Y;

/**
 * ¿La curva crece hacia el salto por ambos lados? Es lo que distingue una asíntota
 * de un simple cambio de signo (por ejemplo log(x) cruzando cero).
 */
function divergesTowardsBreak(samples, leftIndex, rightIndex) {
  const leftOuter = samples[leftIndex - 1];
  const rightOuter = samples[rightIndex + 1];
  const growsLeft =
    leftOuter &&
    isPlottable(leftOuter.y) &&
    Math.abs(samples[leftIndex].y) >= Math.abs(leftOuter.y);
  const growsRight =
    rightOuter &&
    isPlottable(rightOuter.y) &&
    Math.abs(samples[rightIndex].y) >= Math.abs(rightOuter.y);
  return Boolean(growsLeft && growsRight);
}

// ponytail: detección de asíntotas por muestreo heurístico; upgrade a análisis del denominador si hacen falta más funciones
function splitBranches(samples) {
  const scale = samples.reduce(
    (max, sample) => (isPlottable(sample.y) ? Math.max(max, Math.abs(sample.y)) : max),
    0,
  );

  const branches = [];
  const discontinuities = [];
  let current = [];

  for (let index = 0; index < samples.length; index += 1) {
    const sample = samples[index];

    if (!isPlottable(sample.y)) {
      if (current.length) {
        branches.push({ points: current });
        current = [];
      }

      // Una sola discontinuidad por tramo sin definir, en la muestra más cercana
      // a la zona donde la función sí está definida.
      let end = index;
      while (end + 1 < samples.length && !isPlottable(samples[end + 1].y)) end += 1;
      const boundary = end + 1 < samples.length ? end : index;
      discontinuities.push({ x: samples[boundary].x });
      index = end;
      continue;
    }

    const previous = samples[index - 1];
    if (
      previous &&
      isPlottable(previous.y) &&
      previous.y * sample.y < 0 &&
      Math.abs(sample.y - previous.y) > scale &&
      divergesTowardsBreak(samples, index - 1, index)
    ) {
      discontinuities.push({ x: previous.x + (sample.x - previous.x) / 2 });
      branches.push({ points: current });
      current = [];
    }

    current.push({ x: sample.x, y: sample.y });
  }

  if (current.length) branches.push({ points: current });
  return { branches, discontinuities };
}

export const graphFunction = (expression, { min = -10, max = 10, samples = 200 } = {}) => {
  try {
    if (typeof expression !== 'string' || expression.trim() === '') {
      fail('empty-expression', 'Escribe una función, por ejemplo x^2.');
    }
    if (expression.length > GRAPH_LIMITS.maxExpressionLength) {
      fail(
        'expression-too-long',
        `La expresión supera los ${GRAPH_LIMITS.maxExpressionLength} caracteres.`,
      );
    }
    if (!Number.isFinite(min) || !Number.isFinite(max) || min >= max || max - min > MAX_SPAN) {
      fail(
        'invalid-domain',
        `El dominio no es válido: se necesita min < max y un rango máximo de ${MAX_SPAN}.`,
      );
    }
    if (!Number.isInteger(samples) || samples < 2 || samples > GRAPH_LIMITS.maxSamples) {
      fail(
        'invalid-domain',
        `El número de muestras debe ser un entero entre 2 y ${GRAPH_LIMITS.maxSamples}.`,
      );
    }

    const ast = parse(tokenize(expression));

    const points = [];
    for (let index = 0; index < samples; index += 1) {
      const x = sampleX(index, samples, min, max);
      points.push({ x, y: evaluate(ast, x) });
    }

    const { branches, discontinuities } = splitBranches(points);
    const yValues = branches.flatMap((branch) => branch.points.map((point) => point.y));
    const yRange = yValues.length
      ? { min: Math.min(...yValues), max: Math.max(...yValues) }
      : null;

    const warnings = [];
    if (discontinuities.length > 0) {
      warnings.push(
        `Se detectaron ${discontinuities.length} ${discontinuities.length === 1 ? 'discontinuidad o asíntota' : 'discontinuidades o asíntotas'} en el dominio.`,
      );
    }
    if (!yRange) {
      warnings.push('La función no produce valores reales finitos en el dominio indicado.');
    }

    return {
      ok: true,
      expression: expression.trim(),
      branches,
      discontinuities,
      xDomain: { min, max },
      yRange,
      warnings,
    };
  } catch (error) {
    if (error instanceof GraphError) {
      return { ok: false, error: { code: error.code, message: error.message } };
    }
    throw error;
  }
};
