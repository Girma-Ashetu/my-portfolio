const multer = require('multer');
const { randomUUID } = require('node:crypto');
const defaults = require('./client/src/data/certificates.json');
const { validScreenshot } = require('./screenshot-routes');
const ready = new WeakMap();
function ensureCertificates(db) {
  if (!ready.has(db)) ready.set(db, (async () => {
    await db.query('CREATE TABLE IF NOT EXISTS certificates (id VARCHAR(36) PRIMARY KEY, payload TEXT NOT NULL)');
    await db.query('CREATE TABLE IF NOT EXISTS certificate_assets (id CHAR(36) PRIMARY KEY, mime VARCHAR(32) NOT NULL, content MEDIUMBLOB NOT NULL)');
    for (const item of defaults) await db.query('INSERT IGNORE INTO certificates (id,payload) VALUES (?,?)', [item.id, JSON.stringify(item)]);
  })().catch(error => { ready.delete(db); throw error; }));
  return ready.get(db);
}
const builtinFiles = new Set(defaults.flatMap(c => [c.file_url, c.preview_url]));
const assetPath = /^\/api\/certificate-assets\/[a-f0-9-]{36}$/;
function validateCertificate(body) {
  const result = {}, errors = {};
  for (const [key,max] of [['title',180],['issuer',180],['description',2000],['date',10],['file_url',255],['preview_url',255]]) {
    result[key] = typeof body[key] === 'string' ? body[key].trim() : '';
    if (result[key].length > max) errors[key] = `Use ${max} characters or fewer.`;
  }
  result.publication_status = body.publication_status;
  if (!['draft','published'].includes(result.publication_status)) errors.publication_status = 'Choose Draft or Published.';
  if (!result.title) errors.title = 'Enter a certificate title.';
  if (result.date && (!/^\d{4}-\d{2}-\d{2}$/.test(result.date) || Number.isNaN(Date.parse(result.date)) || new Date(result.date).toISOString().slice(0,10) !== result.date)) errors.date = 'Enter a valid completion date.';
  for (const key of ['file_url','preview_url']) if (result[key] && !builtinFiles.has(result[key]) && !assetPath.test(result[key])) errors[key] = 'Upload a certificate file using the controls below.';
  if (result.publication_status === 'published') for (const key of ['issuer','date','file_url']) if (!result[key]) errors[key] = 'Required before publishing.';
  return { value: result, errors };
}
function assetMime(buffer) {
  if (validScreenshot(buffer)) return 'image/webp';
  if (Buffer.isBuffer(buffer) && buffer.length > 20 && buffer.length <= 3500000 && buffer.subarray(0,5).toString() === '%PDF-' && buffer.subarray(-1024).toString().includes('%%EOF')) return 'application/pdf';
  return null;
}
function registerCertificateRoutes(app, { db, auth }) {
  const list = async () => { await ensureCertificates(db); const [rows] = await db.query('SELECT payload FROM certificates'); return rows.map(r => JSON.parse(r.payload)); };
  app.get('/api/certificates', async (req,res) => {
    res.setHeader('Cache-Control','no-store');
    try { res.json((await list()).filter(c => c.publication_status === 'published').sort((a,b) => b.date.localeCompare(a.date))); }
    catch { res.status(503).json({ message:'Certificates are temporarily unavailable.' }); }
  });
  app.get('/api/admin/certificates', auth, async (req,res) => {
    res.setHeader('Cache-Control','no-store');
    try { res.json(await list()); } catch { res.status(503).json({ message:'Certificate storage is unavailable. Retry without leaving your edits.' }); }
  });
  async function save(req,res) {
    const {value,errors} = validateCertificate(req.body || {});
    if (Object.keys(errors).length) return res.status(400).json({message:'Check the certificate fields.',errors});
    try {
      await ensureCertificates(db);
      const id = req.params.id || randomUUID();
      if (req.params.id) { const [found] = await db.query('SELECT payload FROM certificates WHERE id=?',[id]); if (!found.length) return res.status(404).json({message:'Certificate not found.'}); }
      for (const key of ['file_url','preview_url']) if (assetPath.test(value[key])) {
        const [found] = await db.query('SELECT mime FROM certificate_assets WHERE id=?',[value[key].split('/').pop()]);
        if (!found.length || (key === 'preview_url' && found[0].mime !== 'image/webp')) return res.status(400).json({message:'Upload a valid file; previews must be images.',errors:{[key]:'Upload this file again.'}});
      }
      const certificate = {id,...value};
      if (req.params.id) await db.query('UPDATE certificates SET payload=? WHERE id=?',[JSON.stringify(certificate),id]);
      else await db.query('INSERT INTO certificates (id,payload) VALUES (?,?)',[id,JSON.stringify(certificate)]);
      res.status(req.params.id ? 200 : 201).json({certificate,message:value.publication_status === 'published' ? 'Certificate published to Path.' : 'Private certificate draft saved.'});
    } catch { res.status(503).json({message:'Could not save the certificate. Your edits are still here.'}); }
  }
  app.post('/api/admin/certificates',auth,save);
  app.put('/api/admin/certificates/:id',auth,save);
  const upload = multer({storage:multer.memoryStorage(),limits:{fileSize:3500000,files:1,fields:0}}).single('file');
  app.post('/api/admin/certificate-assets',auth,(req,res) => upload(req,res,async error => {
    const mime = !error && assetMime(req.file?.buffer);
    if (!mime) return res.status(400).json({message:'Choose a PDF under 3.5 MB or an optimized WebP image under 700 KB.'});
    try { await ensureCertificates(db); const id=randomUUID(); await db.query('INSERT INTO certificate_assets (id,mime,content) VALUES (?,?,?)',[id,mime,req.file.buffer]); res.status(201).json({url:'/api/certificate-assets/'+id,mime}); }
    catch { res.status(503).json({message:'Upload failed. Please retry.'}); }
  }));
  app.get('/api/certificate-assets/:id',async(req,res) => {
    if (!/^[a-f0-9-]{36}$/.test(req.params.id)) return res.status(404).end();
    res.setHeader('Cache-Control','private, no-store'); res.setHeader('X-Content-Type-Options','nosniff'); res.setHeader('Content-Security-Policy',"sandbox; default-src 'none'");
    try {
      const url='/api/certificate-assets/'+req.params.id;
      const published=(await list()).some(c=>c.publication_status==='published' && [c.file_url,c.preview_url].includes(url));
      const send=async()=>{ const [rows]=await db.query('SELECT mime,content FROM certificate_assets WHERE id=?',[req.params.id]); if (!rows.length) return res.status(404).end(); res.setHeader('Content-Disposition','inline; filename="certificate.'+(rows[0].mime==='application/pdf'?'pdf':'webp')+'"'); res.type(rows[0].mime).send(rows[0].content); };
      if(published) return await send();
      return auth(req,res,()=>send().catch(()=>res.status(503).end()));
    } catch { res.status(503).end(); }
  });
}
module.exports={registerCertificateRoutes,validateCertificate,assetMime};
