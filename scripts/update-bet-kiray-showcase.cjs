const fs = require('node:fs/promises');
const path = require('node:path');
const db = require('../db');
const { ensureProjectSchema } = require('../project-schema');
const { createProjectHandlers } = require('../project-routes');
(async () => {
  try {
    const { betKirayShowcase } = await import('../client/src/data/betKirayShowcase.js');
    await ensureProjectSchema(db);
    const [rows] = await db.query('SELECT * FROM projects WHERE link=? OR title=?', [betKirayShowcase.link, betKirayShowcase.title]);
    if (rows.length > 1) throw new Error('More than one matching Bet Kiray record. No records changed.');
    if (rows[0]?.deleted_at) throw new Error('The existing project is in Trash. Restore it in Studio before updating.');
    const backup = path.resolve(__dirname, '../.local/bet-kiray-before.json');
    await fs.mkdir(path.dirname(backup), { recursive: true });
    await fs.writeFile(backup, JSON.stringify(rows, null, 2), { flag: 'wx' }).catch(error => { if (error.code !== 'EEXIST') throw error; });
    const response = { code: 200, status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; } };
    await createProjectHandlers({ db }).save({ method: rows.length ? 'PUT' : 'POST', params: { id: String(rows[0]?.id || '') }, body: { ...betKirayShowcase, publication_status: 'published' } }, response);
    if (![200, 201].includes(response.code) || response.body?.project?.demo_url !== betKirayShowcase.demo_url) throw new Error(response.body?.message || 'Saved project could not be verified.');
    console.log('Bet Kiray published and verified; project ID:', response.body.project.id);
  } catch (error) { console.error('Bet Kiray update failed:', error.code || error.message); process.exitCode = 1; }
  finally { await db.end(); }
})();
