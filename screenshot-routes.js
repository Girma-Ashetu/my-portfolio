const multer = require('multer');
const { randomUUID } = require('node:crypto');
const { ensureProjectSchema } = require('./project-schema');
const initialized = new WeakMap();
function ensureScreenshots(db) {
  if (!initialized.has(db)) initialized.set(db, db.query('CREATE TABLE IF NOT EXISTS project_screenshots (id CHAR(36) PRIMARY KEY, content MEDIUMBLOB NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)').catch(error => { initialized.delete(db); throw error; }));
  return initialized.get(db);
}
function validScreenshot(buffer) {
  return Buffer.isBuffer(buffer) && buffer.length >= 30 && buffer.length <= 700000 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP' && buffer.readUInt32LE(4) + 8 === buffer.length;
}
function registerScreenshotRoutes(app, { db, auth }) {
  const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 700000, files: 1, fields: 0 } }).single('image');
  app.post('/api/admin/screenshots', auth, (req, res) => upload(req, res, async error => {
    if (error || !validScreenshot(req.file?.buffer)) return res.status(400).json({ message: 'Choose an image that can be converted to WebP under 700 KB.' });
    try {
      await ensureScreenshots(db);
      const id = randomUUID();
      await db.query('INSERT INTO project_screenshots (id, content) VALUES (?, ?)', [id, req.file.buffer]);
      return res.status(201).json({ image_url: '/api/screenshots/' + id });
    } catch { return res.status(503).json({ message: 'Screenshot storage is unavailable. Your project edits are still here. Retry or use an image URL.' }); }
  }));
  app.get('/api/screenshots/:id', async (req, res) => {
    if (!/^[a-f0-9-]{36}$/.test(req.params.id)) return res.status(404).end();
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    try {
      await ensureProjectSchema(db);
      const imageUrl = '/api/screenshots/' + req.params.id;
      const [published] = await db.query("SELECT id FROM projects WHERE image_url=? AND publication_status='published' AND deleted_at IS NULL LIMIT 1", [imageUrl]);
      const send = async () => {
        try {
          await ensureScreenshots(db);
          const [rows] = await db.query('SELECT content FROM project_screenshots WHERE id=?', [req.params.id]);
          if (!rows.length) return res.status(404).end();
          res.type('image/webp').send(rows[0].content);
        } catch { res.status(503).end(); }
      };
      if (published.length) return send();
      return auth(req, res, send);
    } catch { return res.status(503).end(); }
  });
}
module.exports = { registerScreenshotRoutes, validScreenshot };
