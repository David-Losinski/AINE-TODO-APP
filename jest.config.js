module.exports = {
  projects: [
    {
      displayName: 'frontend',
      testEnvironment: 'jsdom',
      testMatch: ['**/tests/frontend*.test.js']
    },
    {
      displayName: 'api',
      testEnvironment: 'node',
      testMatch: ['**/tests/api*.test.js']
    }
  ]
};
