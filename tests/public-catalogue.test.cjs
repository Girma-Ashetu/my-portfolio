const { test } = require('node:test');
const assert = require('node:assert/strict');

test('private PHMS source stays listed without a public source-code link', async () => {
  const { publicSourceUrl, listedProjects } = await import('../client/src/data/projects.js');
  const privateProject = { link: 'https://github.com/Girma-Ashetu/PHMS' };
  assert.equal(publicSourceUrl(privateProject), null);
  assert.equal(listedProjects([privateProject]).length, 1);
  assert.equal(publicSourceUrl({ link: 'https://github.com/Girma-Ashetu/JCSMS' }), 'https://github.com/Girma-Ashetu/JCSMS');
  assert.equal(publicSourceUrl({ link: 'https://example.com/repo', source_visibility: 'private' }), null);
  assert.equal(publicSourceUrl({ link: 'https://github.com/Girma-Ashetu/bet_kiray' }), null);
});

test('JCSMS uses its new Vercel demo and upgrades retired tunnel records only', async () => {
  const { jcsmsShowcase } = await import('../client/src/data/jcsmsShowcase.js');
  const { withShowcaseNotes } = await import('../client/src/data/projects.js');
  assert.equal(jcsmsShowcase.demo_url, 'https://jcsms.vercel.app/');
  const old = { ...jcsmsShowcase, demo_url: 'https://results-parties-ratios-pro.trycloudflare.com/' };
  assert.equal(withShowcaseNotes(old).demo_url, jcsmsShowcase.demo_url);
  assert.equal(withShowcaseNotes({ ...old, demo_url: 'https://example.com/custom' }).demo_url, 'https://example.com/custom');
});

test('the public catalogue keeps only repository-backed projects', async () => {
  const { fallbackProjects, listedProjects, projectSlug, hasOwnRepository } = await import('../client/src/data/projects.js');
  assert.deepEqual(listedProjects(fallbackProjects).map(project => project.title), ['SOS Student Record System', 'Developer Portfolio', 'Photo House Management System', 'JIT Class Schedule Management System', 'Bet Kiray']);
  assert.equal(projectSlug(fallbackProjects[0]), 'sos-student-record-system');
  assert.equal(hasOwnRepository({ link: 'https://github.com/Girma-Ashetu' }), false);
  assert.equal(hasOwnRepository({ link: 'https://github.com/Girma-Ashetu/SOS-SRS' }), true);
});


test('PHMS includes its supplied live demo and source without invented metrics', async () => {
  const { phmsShowcase } = await import('../client/src/data/phmsShowcase.js');
  const { normalizeProject } = require('../project-fields');
  const project = normalizeProject({ ...phmsShowcase, publication_status: 'published' });
  assert.equal(project.demo_url, 'https://phms-delta.vercel.app/');
  assert.equal(project.link, 'https://github.com/Girma-Ashetu/PHMS');
  assert.match(project.technologies, /Angular.*NestJS.*PostgreSQL/);
  assert.equal(project.image_url, 'phms-dashboard.png');
});
