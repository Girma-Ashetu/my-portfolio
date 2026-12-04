const { test } = require('node:test');
const assert = require('node:assert/strict');

test('uses compressed local screenshots without rewriting custom image URLs', async () => {
  const { projectImage } = await import('../client/src/data/projects.js');
  assert.equal(projectImage('phms-dashboard.png'), '/phms-dashboard.webp');
  assert.equal(projectImage('/jcsms-home.png'), '/jcsms-vercel-home.webp');
  assert.equal(projectImage('https://example.com/phms-dashboard.png'), 'https://example.com/phms-dashboard.png');
  assert.equal(projectImage('/api/screenshots/custom'), '/api/screenshots/custom');
  assert.equal(projectImage('/api/screenshots/0158a025-efe9-4f4c-b800-0460dd0b587b'), '/jcsms-vercel-home.webp');
  assert.equal(projectImage('/api/screenshots/23ac3f92-3944-4c17-a084-3b5375fc896a'), '/phms-dashboard.webp');
});
test('replaces the legacy AI artwork while preserving custom screenshots', async () => {
  const { isLegacyArtwork } = await import('../client/src/data/projectArtwork.js');
  for (const path of ['/project_ai.png', 'background.png', '/bank-optimized.jpg', 'cyber.png', '', null]) assert.equal(isLegacyArtwork(path), true);
  for (const path of ['uploads/my-app.png', '/screenshots/dashboard.webp', 'https://example.com/bank.png']) assert.equal(isLegacyArtwork(path), false);
});
test('selects a distinct interface for each current project', async () => {
  const { projectType } = await import('../client/src/data/projectArtwork.js');
  const titles = {
    'Cybersecurity Vulnerability Scanner': 'security',
    'Personal Finance Mobile App': 'finance',
    'Cloud File Storage System': 'storage',
    'E-Commerce Web Application': 'commerce',
    'Student Registration Management System': 'academic',
    'Bank Management System': 'banking',
    'Cloud Infrastructure Automation': 'pipeline',
    'Developer Portfolio': 'portfolio',
  };
  for (const [title, expected] of Object.entries(titles)) assert.equal(projectType({ title }), expected);
});
