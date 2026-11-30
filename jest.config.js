module.exports = {
  preset: 'jest-expo',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  testPathIgnorePatterns: ['/node_modules/', '/dist/', '/local/'],
  collectCoverageFrom: ['src/**/*.{js,jsx}', 'scripts/**/*.js', '!**/__tests__/**'],
  clearMocks: true,
  coverageThreshold: {
    './src/shared/features/quiz/domain/': {
      statements: 95,
      branches: 95,
      functions: 95,
      lines: 95,
    },
  },
};
