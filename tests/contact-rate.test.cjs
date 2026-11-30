const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createContactHandler } = require('../contact-handler');
const { createContactLimiter, contactClientKey } = require('../contact-rate');

function response() {
  return { code: 200, headers: {}, setHeader(name, value) { this.headers[name] = value; return this; }, status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; } };
}

test('five messages are accepted and the sixth asks the sender to wait', async () => {
  let time = 1_000_000;
  const allow = createContactLimiter({ limit: 5, windowMs: 1000, now: () => time });
  const handler = createContactHandler({ db: { query: async () => [{ insertId: 1 }] }, notify: async () => false, allow: () => allow('203.0.113.8') });
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const res = response();
    await handler({ body: { name: 'Visitor', email: 'visitor@example.com', message: 'A project inquiry.' } }, res);
    assert.equal(res.code, 201);
  }
  const blocked = response();
  await handler({ body: { name: 'Visitor', email: 'visitor@example.com', message: 'A project inquiry.' } }, blocked);
  assert.equal(blocked.code, 429);
  assert.match(blocked.body.message, /wait/);
  assert.ok(Number(blocked.headers['Retry-After']) > 0);
  time += 1000;
  const later = response();
  await handler({ body: { name: 'Visitor', email: 'visitor@example.com', message: 'A project inquiry.' } }, later);
  assert.equal(later.code, 201);
});

test('the client address uses the first forwarded address', () => {
  assert.equal(contactClientKey({ headers: { 'x-forwarded-for': '203.0.113.8, 10.0.0.1' }, ip: '10.0.0.8' }), '203.0.113.8');
});
