module.exports = {
  testEnvironment: '<rootDir>/test/browser-environment.cjs',
  setupFilesAfterEnv: ['<rootDir>/test/setup.cjs'],
  testMatch: ['<rootDir>/src/**/*.test.jsx'],
  transform: { '^.+\\.[cm]?jsx?$': 'babel-jest' },
  transformIgnorePatterns: [],
  collectCoverageFrom: ['src/**/*.{js,jsx}', '!src/**/*.test.jsx'],
  coverageDirectory: 'coverage/unit',
  coverageThreshold: { global: { statements: 71, branches: 71, functions: 71, lines: 71 } },
}
