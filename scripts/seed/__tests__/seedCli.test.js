/** @jest-environment node */
const { main } = require('../seed-biologia');

const env = {
  VIRTU_API_URL: 'https://virtutest.invalid/api',
  VIRTU_SEED_USERNAME: 'test-teacher',
  VIRTU_SEED_PASSWORD: 'test-password',
};
const output = { log: jest.fn(), table: jest.fn() };

function fakeBackend(failedPath) {
  let id = 10;
  return jest.spyOn(global, 'fetch').mockImplementation(async (endpoint) => {
    const path = new URL(endpoint).pathname.slice(4);
    if (path === failedPath) return { status: 403, ok: false };
    const data = {
      '/auth/login': { token: 'test-token' },
      '/contenidos/biologia': { id: 1, slug: 'biologia', unidades: [] },
      '/glosarios/biologia': [],
    }[path] ?? { id: id++ };
    return { ok: true, json: async () => ({ data }) };
  });
}

afterEach(() => jest.restoreAllMocks());

test('dry run never writes to content endpoints', async () => {
  const fetchMock = fakeBackend();
  await main({ env, args: [], output });
  expect(fetchMock.mock.calls.map(([, options]) => options.method)).toEqual(['POST', 'GET', 'GET']);
  expect(output.table).toHaveBeenCalledWith(expect.objectContaining({ CREATE_QUESTION: 15 }));
});

test('apply resolves IDs returned by each dependency before creating questions', async () => {
  const fetchMock = fakeBackend();
  await main({ env, args: ['--apply'], output });
  const writes = fetchMock.mock.calls.filter(([endpoint]) => endpoint.includes('/admin/'));
  expect(writes).toHaveLength(46);
  expect(JSON.parse(writes[0][1].body)).toMatchObject({
    contenidoId: 1,
    titulo: 'El Reino Animal',
  });
  expect(JSON.parse(writes[1][1].body)).toMatchObject({ unidadId: 10 });
  expect(JSON.parse(writes[2][1].body)).toMatchObject({ leccionId: 11 });
  expect(writes[3][0]).toContain('/admin/cuestionarios/12/preguntas');
  expect(output.table).toHaveBeenLastCalledWith(
    expect.arrayContaining([expect.objectContaining({ tipo: 'CREATE_UNIT', id: 10 })]),
  );
});

test('apply stops on a failed write and reports previously created IDs', async () => {
  const fetchMock = fakeBackend('/admin/cuestionarios');
  await expect(main({ env, args: ['--apply'], output })).rejects.toThrow('HTTP 403');
  expect(fetchMock).toHaveBeenCalledTimes(6);
  expect(output.table).toHaveBeenLastCalledWith([
    expect.objectContaining({ tipo: 'CREATE_UNIT', id: 10 }),
    expect.objectContaining({ tipo: 'CREATE_LESSON', id: 11 }),
  ]);
});
