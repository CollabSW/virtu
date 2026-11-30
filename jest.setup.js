const mockTokens = new Map();

jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(async (key) => mockTokens.get(key) ?? null),
  setItemAsync: jest.fn(async (key, value) => {
    mockTokens.set(key, value);
  }),
  deleteItemAsync: jest.fn(async (key) => {
    mockTokens.delete(key);
  }),
}));

beforeEach(() => mockTokens.clear());
