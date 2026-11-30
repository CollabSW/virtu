module.exports = {
  preset: 'jest-expo',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  testPathIgnorePatterns: ['/node_modules/', '/dist/', '/local/'],
  collectCoverageFrom: ['src/**/*.{js,jsx}', 'scripts/**/*.js', '!**/__tests__/**'],
  clearMocks: true,
};
