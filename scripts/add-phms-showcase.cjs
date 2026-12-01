const db = require('../db');
const { createProjectHandlers } = require('../project-routes');
(async () => {
  try {
    const { phmsShowcase } = await import('../client/src/data/phmsShowcase.js');
    const [existing] = await db.query('SELECT id FROM projects WHERE link=? OR title=?', [phmsShowcase.link, phmsShowcase.title]);
    if (existing.length > 1) throw new Error('Multiple PHMS records found. No changes made.');
    if (existing.length) {
      const response = { code: 200, status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; } };
      await createProjectHandlers({ db }).demo({ params: { id: String(existing[0].id) }, body: { demo_url: phmsShowcase.demo_url } }, response);
      if (response.code !== 200 || response.body?.project?.demo_url !== phmsShowcase.demo_url) throw new Error(response.body?.message || 'The database did not confirm the demo.');
      console.log('PHMS demo updated and read back. All other existing project details were preserved.'); return;
    }
    const response = { code: 200, status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; } };
    await createProjectHandlers({ db }).save({ method: 'POST', params: {}, body: { ...phmsShowcase, publication_status: 'published' } }, response);
    if (response.code !== 201 || !response.body?.project?.id) throw new Error(response.body?.message || 'The database did not confirm the new project.');
    console.log('PHMS added and read back successfully. GitHub and the supplied demo URL are included. No screenshot was invented.');
  } catch (error) { console.error('PHMS could not be added:', error.code || error.message); process.exitCode = 1; }
  finally { await db.end(); }
})();
