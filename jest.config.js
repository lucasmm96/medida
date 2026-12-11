/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo',
  testMatch: ['**/__tests__/**/*.test.[jt]s?(x)'],
  // O preset do jest-expo não define `setupFilesAfterEnv`, então acrescentar
  // aqui não sobrescreve nada dele (o preset define apenas `setupFiles`).
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
};
