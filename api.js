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
require('dotenv').config();

// ── Email Helpers ──
const sendContactNotification = createContactNotifier();

const app = express();

const auth = require('./auth');

// Middleware
app.use(cors());
app.use(express.json());

// Routes
require('./screenshot-routes').registerScreenshotRoutes(app, { db, auth });
require('./certificate-routes').registerCertificateRoutes(app, { db, auth });
registerProjectRoutes(app, { db, auth });




// Submit a contact message (Public)
const allowContact = createContactLimiter();
app.post('/api/messages', createContactHandler({ db, notify: sendContactNotification, allow: req => allowContact(contactClientKey(req)) }));

// Admin Login
app.post('/api/admin/login', createAdminLogin({ db }));

registerMessageRoutes(app, { db, auth });

module.exports = app;
