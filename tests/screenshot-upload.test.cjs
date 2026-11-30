const { test } = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const { registerScreenshotRoutes, validScreenshot } = require('../screenshot-routes');
const webp = Buffer.from('UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA', 'base64');
test('screenshot validation rejects SVG, truncated, oversized and disguised files', () => {
  assert.equal(validScreenshot(webp), true);
  for (const file of [Buffer.from('<svg onload="alert(1)"/>'), webp.subarray(0, 20), Buffer.alloc(700001), undefined]) assert.equal(validScreenshot(file), false);
});
test('uploads persist and only published screenshots are publicly readable', async () => {
  const images = new Map(); let published = false;
  const db = { query: async (sql, values) => {
    if (sql.includes('INFORMATION_SCHEMA')) return [[...'demo_url,long_description,case_study,featured,publication_status,deleted_at'.split(',').map(COLUMN_NAME => ({ COLUMN_NAME })), { COLUMN_NAME: 'link', CHARACTER_MAXIMUM_LENGTH: 2048 }]];
    if (sql.startsWith('CREATE TABLE')) return [{}];
    if (sql.startsWith('INSERT')) { images.set(values[0], values[1]); return [{ affectedRows: 1 }]; }
    if (sql.startsWith('SELECT id FROM projects')) return [published ? [{ id: 1 }] : []];
    if (sql.startsWith('SELECT content')) return [images.has(values[0]) ? [{ content: images.get(values[0]) }] : []];
    throw new Error('Unexpected query: ' + sql);
  } };
  const app = express();
  registerScreenshotRoutes(app, { db, auth: (req, res, next) => req.headers.authorization === 'Bearer test-only' ? next() : res.status(401).json({ message: 'Access denied' }) });
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  const base = 'http://127.0.0.1:' + server.address().port;
  const upload = async (buffer, authorized = true) => {
    const body = new FormData(); body.append('image', new Blob([buffer], { type: 'image/webp' }), 'image.webp');
    return fetch(base + '/api/admin/screenshots', { method: 'POST', headers: authorized ? { Authorization: 'Bearer test-only' } : {}, body });
  };
  try {
    assert.equal((await upload(webp, false)).status, 401);
    assert.equal((await upload(Buffer.from('<svg/>'))).status, 400);
    assert.equal((await upload(Buffer.alloc(700001))).status, 400);
    const response = await upload(webp); assert.equal(response.status, 201);
    const { image_url } = await response.json(); assert.match(image_url, /^\/api\/screenshots\/[a-f0-9-]{36}$/);
    assert.equal(images.size, 1);
    assert.equal((await fetch(base + image_url)).status, 401);
    const privateImage = await fetch(base + image_url, { headers: { Authorization: 'Bearer test-only' } });
    assert.equal(privateImage.status, 200); assert.equal(privateImage.headers.get('cache-control'), 'private, no-store');
    assert.equal(privateImage.headers.get('x-content-type-options'), 'nosniff');
    assert.deepEqual(Buffer.from(await privateImage.arrayBuffer()), webp);
    published = true;
    const publicImage = await fetch(base + image_url); assert.equal(publicImage.status, 200); assert.match(publicImage.headers.get('content-type'), /image\/webp/);
    published = false; assert.equal((await fetch(base + image_url)).status, 401);
  } finally { await new Promise(resolve => server.close(resolve)); }
});
