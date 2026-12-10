module.exports = {
  testEnvironment: '<rootDir>/src/test/jsdom-env.cjs',
  setupFilesAfterEnv: ['<rootDir>/src/test/setupTests.ts'],
  moduleNameMapper: {
    '^@/config/env$': '<rootDir>/src/config/__mocks__/env.ts', // MUSI być przed aliasem @/
    '^@/(.*)$': '<rootDir>/src/$1',
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
    '\\.(svg|png|jpe?g|gif|webp)$': '<rootDir>/src/test/fileMock.cjs',
  },
  testMatch: ['<rootDir>/src/**/*.test.{ts,tsx}'],
}
