import type { Config } from 'jest';

const config: Config = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  testMatch: ['**/__tests__/**/*.test.ts'],
  moduleFileExtensions: ['ts', 'js', 'json'],
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/__tests__/**',
    '!src/shared/types/**',
    '!src/server.ts',
  ],
  coverageThreshold: {
    global: {
      branches: 50,
      functions: 60,
      lines: 60,
      statements: 60,
    },
  },
  moduleNameMapper: {
    '^@shared/(.*)$': '<rootDir>/src/shared/$1',
    '^@engines/(.*)$': '<rootDir>/src/engines/$1',
    '^@graph/(.*)$': '<rootDir>/src/graph/$1',
    '^@routes/(.*)$': '<rootDir>/src/routes/$1',
    '^@workers/(.*)$': '<rootDir>/src/workers/$1',
    '^@websocket/(.*)$': '<rootDir>/src/websocket/$1',
    '^@middlewares/(.*)$': '<rootDir>/src/middlewares/$1',
    '^@config/(.*)$': '<rootDir>/src/config/$1',
  },
  silent: false,
};

export default config;
