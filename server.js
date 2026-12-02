const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const path = require('path');
const { createContactNotifier } = require('./contact-mail');
const db = require('./db');
const { registerProjectRoutes } = require('./project-routes');
const { registerMessageRoutes } = require('./message-routes');
const { createAdminLogin } = require('./admin-auth');
const { createContactHandler } = require('./contact-handler');
const { createContactLimiter, contactClientKey } = require('./contact-rate');
const { applyShareMeta, sitemapXml, projectSlug, listedProjects, siteOrigin } = require('./share-meta');
require('dotenv').config();

// ── Email Transporter ────────────────────────────────────────────────────────
const sendContactNotification = createContactNotifier();

const app = express();
const PORT = process.env.PORT || 5001;

const auth = require('./auth');

// Middleware
app.use(cors());
app.use(express.json());

const multer = require('multer');
const fs = require('fs');

const uploadDir = path.join(__dirname, 'client', 'public', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});
const upload = multer({ storage: storage });

// Serve static files from the React client build directory (supports root dist or client/dist)
const clientDistPath = fs.existsSync(path.join(__dirname, 'dist', 'index.html'))
  ? path.join(__dirname, 'dist')
  : path.join(__dirname, 'client', 'dist');

const allowContact = createContactLimiter();
async function catalogueForSharing() {
  try {
    const [rows] = await db.query("SELECT title, description, long_description, link, image_url FROM projects WHERE publication_status = 'published' AND deleted_at IS NULL");
    const listed = listedProjects(rows);
    if (listed.length) return listed;
  } catch { /* The built-in catalogue remains available while the database is offline. */ }
  const { fallbackProjects } = await import('./client/src/data/projects.js');
  return listedProjects(fallbackProjects);
}
function requestOrigin(req) {
  if (process.env.SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL) return siteOrigin();
  return `${req.headers['x-forwarded-proto'] || req.protocol || 'http'}://${req.get('host')}`;
}
app.get('/sitemap.xml', async (req, res) => {
  res.type('application/xml');
  res.setHeader('Cache-Control', 'no-cache');
  res.send(sitemapXml(requestOrigin(req), await catalogueForSharing()));
});
app.get('/projects/:slug', async (req, res, next) => {
  const indexFile = path.join(clientDistPath, 'index.html');
  if (!fs.existsSync(indexFile)) return next();
  const project = (await catalogueForSharing()).find(item => projectSlug(item) === req.params.slug);
  if (!project) return next();
  res.setHeader('Cache-Control', 'no-cache');
  res.type('html').send(applyShareMeta(fs.readFileSync(indexFile, 'utf8'), { project, origin: requestOrigin(req), path: '/projects/' + req.params.slug }));
});
app.use('/uploads', express.static(uploadDir));
app.use(express.static(clientDistPath, {
  setHeaders(res, filePath) {
    if (filePath.includes(path.sep + 'assets' + path.sep)) res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    else if (filePath.endsWith('.html')) res.setHeader('Cache-Control', 'no-cache');
  }
}));

// ── Routes ───────────────────────────────────────────────────────────────────

require('./screenshot-routes').registerScreenshotRoutes(app, { db, auth });
require('./certificate-routes').registerCertificateRoutes(app, { db, auth });
registerProjectRoutes(app, { db, auth, upload });

// In-Memory fallback store for messages


// Submit a contact message (Public)
app.post('/api/messages', createContactHandler({ db, notify: sendContactNotification, allow: req => allowContact(contactClientKey(req)) }));

// Admin Login
app.post('/api/admin/login', createAdminLogin({ db }));

registerMessageRoutes(app, { db, auth });

// ── Catchall → React app ─────────────────────────────────────────────────────
app.get('/*splat', (req, res) => {
  const indexFile = path.join(clientDistPath, 'index.html');
  if (fs.existsSync(indexFile)) {
    res.sendFile(indexFile);
  } else {
    res.status(200).send('Portfolio API Server is Live!');
  }
});

app.listen(PORT, error => {
  if (error) {
    console.error(`Portfolio API could not start on port ${PORT}: ${error.code || error.message}`);
    process.exitCode = 1;
    return;
  }
  console.log(`✅ Server running on port ${PORT}`);
});
