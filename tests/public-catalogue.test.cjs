const { test } = require('node:test');
const assert = require('node:assert/strict');

test('the public catalogue keeps only repository-backed projects', async () => {
  const { fallbackProjects, listedProjects, projectSlug, hasOwnRepository } = await import('../client/src/data/projects.js');
  assert.deepEqual(listedProjects(fallbackProjects).map(project => project.title), ['SOS Student Record System', 'Developer Portfolio']);
  assert.equal(projectSlug(fallbackProjects[0]), 'sos-student-record-system');
  assert.equal(hasOwnRepository({ link: 'https://github.com/Girma-Ashetu' }), false);
  assert.equal(hasOwnRepository({ link: 'https://github.com/Girma-Ashetu/SOS-SRS' }), true);
});
