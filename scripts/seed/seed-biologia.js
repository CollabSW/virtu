const content = require('./biologia-content.json');
const { validateContent, planSeed, summarizePlan } = require('./seedPlanner');

const DEFAULT_API = 'https://backend-virtu.onrender.com/api';
const createOperations = {
  CREATE_UNIT: ({ subject }) => ['/admin/unidades', { contenidoId: subject.id }],
  CREATE_LESSON: ({ unitId }) => ['/admin/lecciones', { unidadId: unitId }],
  CREATE_QUIZ: ({ lessons }, { lessonKey }) => [
    '/admin/cuestionarios',
    { leccionId: lessons.get(lessonKey) },
  ],
  CREATE_QUESTION: ({ quizzes }, { quizKey }) => [
    `/admin/cuestionarios/${quizzes.get(quizKey)}/preguntas`,
    {},
  ],
  CREATE_TERM: () => [`/admin/glosarios/${content.subjectSlug}`, {}],
};

function createClient(baseUrl) {
  let token;
  async function request(method, path, body, retryRead = method === 'GET') {
    let response;
    try {
      response = await fetch(baseUrl + path, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(60000),
      });
    } catch {
      if (retryRead) return request(method, path, body, false);
      throw new Error(`${method} ${path}: error de conexión o tiempo de espera.`);
    }
    if (!response.ok) {
      const permission =
        path.startsWith('/admin/') && [401, 403].includes(response.status)
          ? ' El equipo de backend debe confirmar los permisos para esta cuenta.'
          : '';
      throw new Error(`${method} ${path}: HTTP ${response.status}.${permission}`);
    }
    const result = await response.json().catch(() => null);
    if (!result) throw new Error(`${method} ${path}: respuesta inesperada.`);
    return result;
  }
  return {
    request,
    async login(username, password) {
      const result = await request('POST', '/auth/login', { username, password });
      token = result.data?.token;
      if (typeof token !== 'string' || !token) throw new Error('El login no devolvió un token.');
    },
  };
}

function requireId(value) {
  if (!Number.isInteger(value) || value <= 0)
    throw new Error('La respuesta no contiene un ID válido.');
  return value;
}

function recordOperation(state, operation, id) {
  switch (operation.type) {
    case 'SKIP_UNIT':
    case 'CREATE_UNIT':
      state.unitId = requireId(id ?? operation.unitId);
      break;
    case 'SKIP_LESSON':
    case 'CREATE_LESSON':
      state.lessons.set(operation.lessonKey, requireId(id ?? operation.lessonId));
      break;
    case 'CREATE_QUIZ':
      state.quizzes.set(operation.quizKey, id);
      break;
  }
}

function readCreatedId(result, type) {
  const names = {
    CREATE_UNIT: 'unidad',
    CREATE_LESSON: 'leccion',
    CREATE_QUIZ: 'cuestionario',
    CREATE_QUESTION: 'pregunta',
    CREATE_TERM: 'termino',
  };
  const key = names[type];
  const data = result.data ?? result;
  // Published Swagger documents the 201 status without a response schema.
  return requireId(data.id ?? data[key]?.id ?? data[`${key}Id`]);
}

async function applyPlan({ operations, subject, request, output }) {
  const state = { subject, unitId: null, lessons: new Map(), quizzes: new Map() };
  const created = [];
  let current;
  try {
    for (const operation of operations) {
      current = operation;
      const create = createOperations[operation.type];
      if (!create) {
        recordOperation(state, operation);
        continue;
      }
      if (operation.type === 'CREATE_QUESTION') requireId(state.quizzes.get(operation.quizKey));
      const [path, ids] = create(state, operation);
      Object.values(ids).forEach(requireId);
      const result = await request('POST', path, { ...operation.payload, ...ids });
      const id = readCreatedId(result, operation.type);
      created.push({ tipo: operation.type, elemento: operation.label, id });
      recordOperation(state, operation, id);
    }
  } catch (error) {
    output.table(created);
    throw new Error(
      `Carga interrumpida en ${current?.label}: ${error.message}\n` +
        'Confirma en el backend si el último POST se aplicó. Si el cuestionario quedó incompleto, ' +
        'coordina la recuperación con backend antes de repetir la carga. Consulta scripts/seed/README.md.',
    );
  }
  output.table(created);
}

async function main({ env = process.env, args = process.argv.slice(2), output = console } = {}) {
  if (args.length > 1 || args.some((arg) => arg !== '--apply')) {
    throw new Error('Uso: npm run seed:biologia [-- --apply]');
  }
  const errors = validateContent(content);
  if (errors.length) throw new Error(errors.join('\n'));
  const { VIRTU_SEED_USERNAME: username, VIRTU_SEED_PASSWORD: password } = env;
  if (!username?.trim() || !password) {
    throw new Error('Configura VIRTU_SEED_USERNAME y VIRTU_SEED_PASSWORD para ejecutar el seed.');
  }

  const client = createClient((env.VIRTU_API_URL || DEFAULT_API).replace(/\/+$/, ''));
  await client.login(username.trim(), password);
  const [subject, glossary] = await Promise.all([
    client.request('GET', `/contenidos/${content.subjectSlug}`),
    client.request('GET', `/glosarios/${content.subjectSlug}`),
  ]);
  if (
    subject.data?.slug !== content.subjectSlug ||
    !Array.isArray(subject.data.unidades) ||
    !Array.isArray(glossary.data)
  ) {
    throw new Error('La API devolvió un formato inesperado de contenidos o glosario.');
  }
  const { operations } = planSeed({ content, subject: subject.data, glossary: glossary.data });
  for (const { type, label } of operations) output.log(`${type}  ${label}`);
  output.table(summarizePlan(operations));

  if (!args.includes('--apply')) {
    output.log('Simulación: no se creó contenido. Revisa el plan antes de usar --apply.');
    return;
  }
  await applyPlan({ operations, subject: subject.data, request: client.request, output });
}

if (require.main === module) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}

module.exports = { main };
