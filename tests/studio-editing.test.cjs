const { test } = require('node:test');
const assert = require('node:assert/strict');
function memoryStorage() {
  const values = new Map();
  return { getItem: key => values.get(key) ?? null, setItem: (key,value) => values.set(key,value), removeItem: key => values.delete(key), values };
}
test('recovery survives reload without storing credentials or unrelated data', async () => {
  const { writeStudioRecovery, readStudioRecovery, clearStudioRecovery } = await import('../client/src/data/studioRecovery.js');
  const storage = memoryStorage();
  const baseline = { title: 'Original', publication_status: 'draft', password: 'baseline-password' };
  const data = { ...baseline, title: 'Unfinished work', password: 'never-store-password', token: 'never-store-token', messages: [{ email: 'private-inbox@example.com' }], case_study: { problem: 'Registration workflow', unknown: 'never-store-extra' } };
  assert.ok(writeStudioRecovery('project', data, JSON.stringify(baseline), storage, 1000));
  const raw = [...storage.values.values()].join('');
  for (const secret of ['baseline-password','never-store-password','never-store-token','private-inbox@example.com','never-store-extra']) assert.ok(!raw.includes(secret));
  const recovered = readStudioRecovery(storage, 2000);
  assert.equal(recovered.data.title, 'Unfinished work');
  assert.equal(recovered.baseline.title, 'Original');
  assert.equal(recovered.data.publication_status, 'draft');
  assert.equal(recovered.data.case_study.problem, 'Registration workflow');
  assert.equal(clearStudioRecovery(storage), true);
  assert.equal(readStudioRecovery(storage, 2000), null);
});
test('demo recovery retains its project identity and original URL', async () => {
  const { writeStudioRecovery, readStudioRecovery } = await import('../client/src/data/studioRecovery.js');
  const storage = memoryStorage();
  const baseline = { id: 8, title: 'App', demo_url: 'https://example.com/old' };
  writeStudioRecovery('demo', { ...baseline, demo_url: 'https://example.com/new' }, JSON.stringify(baseline), storage, 1000);
  const recovered = readStudioRecovery(storage, 2000);
  assert.equal(recovered.kind, 'demo'); assert.equal(recovered.data.id, 8);
  assert.equal(recovered.baseline.demo_url, baseline.demo_url);
  assert.equal(recovered.data.demo_url, 'https://example.com/new');
});
test('expired, malformed, oversized, and unavailable storage never crash the editor', async () => {
  const { writeStudioRecovery, readStudioRecovery, clearStudioRecovery } = await import('../client/src/data/studioRecovery.js');
  const storage = memoryStorage();
  writeStudioRecovery('project', { title: 'App' }, '{}', storage, 1000);
  assert.equal(readStudioRecovery(storage, 1000 + 25 * 60 * 60 * 1000), null);
  const key = [...storage.values.keys()][0];
  storage.setItem(key, 'broken json'); assert.equal(readStudioRecovery(storage, 2000), null);
  storage.setItem(key, 'x'.repeat(100001)); assert.equal(readStudioRecovery(storage, 2000), null);
  const unavailable = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('full'); }, removeItem() { throw new Error('blocked'); } };
  assert.equal(readStudioRecovery(unavailable), null);
  assert.equal(writeStudioRecovery('project', { title: 'App' }, '{}', unavailable), null);
  assert.equal(clearStudioRecovery(unavailable), false);
  assert.equal(writeStudioRecovery('demo', { title: 'Missing ID' }, '{}', storage), null);
});
test('field validation respects private drafts and identifies every publication error', async () => {
  const { validateStudioProject, demoUrlError, projectFieldId } = await import('../client/src/data/projectValidation.js');
  const { normalizeProject } = require('../project-fields');
  assert.deepEqual(validateStudioProject({ title: 'Draft', publication_status: 'draft' }), {});
  const errors = validateStudioProject({ title: ' ', publication_status: 'published', link: 'javascript:alert(1)', demo_url: 'https://user:secret@example.com', case_study: { lessons: 'x'.repeat(1501) } });
  for (const field of ['title','description','technologies','link','demo_url','case.lessons']) assert.ok(errors[field], field);
  assert.equal(projectFieldId('case.lessons'), 'case-lessons');
  assert.equal(projectFieldId('link'), 'project-source');
  for (const url of ['', 'example.com/demo', 'https://example.com/demo?q=1']) assert.equal(demoUrlError(url), '');
  for (const url of ['data:text/html,test', '/relative', 'not a url', 'https://example.com/' + 'x'.repeat(2048)]) assert.ok(demoUrlError(url));
  for (const publication_status of ['draft','published']) {
    const project = { title: 'App', description: 'A useful app', technologies: 'React', publication_status, link: 'github.com/example/app', demo_url: 'example.com/demo' };
    assert.deepEqual(validateStudioProject(project), {}); assert.doesNotThrow(() => normalizeProject(project));
  }
});
