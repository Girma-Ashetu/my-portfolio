const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createContactHandler } = require('../contact-handler');
function response() { return { code: 200, status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; } }; }
const body = { name: 'Visitor', email: 'visitor@example.com', message: 'A project inquiry.' };
test('contact confirms receipt only after database storage', async () => {
  const res = response(); await createContactHandler({ db: { query: async () => [{ insertId: 5 }] }, notify: async () => false })({ body }, res); assert.equal(res.code, 201);
});
test('contact can fall back to confirmed email delivery', async () => {
  const res = response(); await createContactHandler({ db: { query: async () => { throw new Error('offline'); } }, notify: async () => true })({ body }, res); assert.equal(res.code, 201);
});
test('contact reports failure when neither storage nor email is available', async () => {
  const res = response(); await createContactHandler({ db: { query: async () => [[]] }, notify: async () => false })({ body }, res); assert.equal(res.code, 503);
});

test('contact reports saved-only receipt without claiming email delivery', async () => {
  const res = response(); await createContactHandler({ db: { query: async () => [{ insertId: 5 }] }, notify: async () => false })({ body }, res);
  assert.deepEqual(res.body.delivery, { stored: true, emailed: false });
});
test('contact reports both delivery paths when owner email succeeds', async () => {
  const res = response(); await createContactHandler({ db: { query: async () => [{ insertId: 5 }] }, notify: async () => true })({ body }, res);
  assert.deepEqual(res.body.delivery, { stored: true, emailed: true });
});
test('saved messages remain received if email throws', async () => {
  const res = response(); await createContactHandler({ db: { query: async () => [{ insertId: 5 }] }, notify: async () => { throw Error('offline'); } })({ body }, res);
  assert.equal(res.code, 201); assert.deepEqual(res.body.delivery, { stored: true, emailed: false });
});
test('visitor receipt distinguishes Studio delivery, email, and older API responses', async () => {
  const { contactReceipt } = await import('../client/src/data/contactReceipt.js');
  assert.match(contactReceipt({delivery:{stored:true,emailed:false}}).text,/Studio inbox/);
  assert.doesNotMatch(contactReceipt({delivery:{stored:true,emailed:false}}).text,/email notification was sent/);
  assert.match(contactReceipt({delivery:{stored:false,emailed:true}}).text,/sent by email/);
  assert.match(contactReceipt({delivery:{stored:true,emailed:true}}).text,/saved.*email notification/);
  assert.equal(contactReceipt({}).heading, 'Message received.');
});
