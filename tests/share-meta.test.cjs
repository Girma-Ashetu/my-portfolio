const { test } = require('node:test');
const assert = require('node:assert/strict');
const { applyShareMeta, sitemapXml, listedProjects } = require('../share-meta');

const html = `<!doctype html><html><head><title>Old</title><meta name="description" content="Old description" /><meta property="og:title" content="Old" /></head><body></body></html>`;
const project = { title: 'SOS Student Record System', description: 'School records.', long_description: 'A school workflow.', link: 'https://github.com/Girma-Ashetu/SOS-SRS', image_url: 'srs-login.jpg' };

test('a project page gets its own title, description, image, and canonical address', () => {
  const next = applyShareMeta(html, { project, origin: 'https://portfolio.example', path: '/projects/sos-student-record-system' });
  assert.match(next, /<title>SOS Student Record System \| Girma Ashetu Asefa<\/title>/);
  assert.match(next, /property="og:url" content="https:\/\/portfolio\.example\/projects\/sos-student-record-system"/);
  assert.match(next, /property="og:image" content="https:\/\/portfolio\.example\/srs-login\.jpg"/);
  assert.match(next, /name="description" content="A school workflow\."/);
  assert.match(next, /rel="canonical" href="https:\/\/portfolio\.example\/projects\/sos-student-record-system"/);
});

test('the sitemap lists the public pages and repository-backed projects', () => {
  const xml = sitemapXml('https://portfolio.example', [project, { title: 'Notes', link: 'https://github.com/Girma-Ashetu' }]);
  assert.match(xml, /<loc>https:\/\/portfolio\.example\/<\/loc>/);
  assert.match(xml, /<loc>https:\/\/portfolio\.example\/projects\/sos-student-record-system<\/loc>/);
  assert.equal(listedProjects([{ title: 'Notes', link: 'https://github.com/Girma-Ashetu' }]).length, 0);
  assert.doesNotMatch(xml, /notes/);
});
