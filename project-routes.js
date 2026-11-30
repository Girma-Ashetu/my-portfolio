const { normalizeProject, normalizeDemoUrl } = require('./project-fields');
const { ensureProjectSchema } = require('./project-schema');
const { projectRecord } = require('./project-case-study');

function createProjectHandlers({ db, ensureSchema = ensureProjectSchema }) {
  const validId = value => /^\d+$/.test(String(value)) && Number(value) > 0;
  function failure(res, err) {
    console.error('Project operation failed:', err.code || 'UNKNOWN');
    const schemaError = ['PROJECT_SCHEMA_MISSING', 'ER_TABLEACCESS_DENIED_ERROR', 'ER_DBACCESS_DENIED_ERROR', 'ER_BAD_FIELD_ERROR', 'ER_NO_SUCH_TABLE'].includes(err.code);
    return res.status(503).json({ message: schemaError ? 'The project database needs setup or migration access. Run npm run db:migrate with your database administrator account.' : 'The project database is unavailable. Nothing was saved. Please try again when the database is connected.' });
  }
  async function read(id) {
    const [rows] = await db.query('SELECT * FROM projects WHERE id = ?', [id]);
    return projectRecord(rows[0]);
  }
  return {
    async list(req, res) {
      try {
        await ensureSchema(db);
        const [rows] = await db.query("SELECT * FROM projects WHERE publication_status = 'published' AND deleted_at IS NULL ORDER BY created_at DESC, id DESC");
        res.setHeader('Cache-Control', 'no-store');
        return res.json(rows.map(projectRecord));
      } catch (err) { return failure(res, err); }
    },
    async adminList(req, res) {
      try {
        await ensureSchema(db);
        const [rows] = await db.query('SELECT * FROM projects ORDER BY created_at DESC, id DESC');
        res.setHeader('Cache-Control', 'no-store');
        return res.json(rows.map(projectRecord));
      } catch (err) { return failure(res, err); }
    },
    async save(req, res) {
      if (req.method === 'PUT' && !validId(req.params.id)) return res.status(400).json({ message: 'Invalid project ID.' });
      if (req.is?.('multipart/form-data') && !req.file && !req.body?.title) return res.status(400).json({ message: 'Use a screenshot URL on this deployment. File uploads need the persistent Express server.' });
      if (req.file) req.body.image_url = `uploads/${req.file.filename}`;
      let project;
      try { project = normalizeProject(req.body); }
      catch (err) { return res.status(400).json({ message: err.message }); }
      try {
        await ensureSchema(db);
        const existing = req.method === 'PUT' ? await read(req.params.id) : null;
        if (req.method === 'PUT' && !existing) return res.status(404).json({ message: 'Project not found.' });
        if (existing?.deleted_at) return res.status(409).json({ message: 'Restore this project from Trash before editing it.' });
        const publication_status = req.body.publication_status === undefined && existing ? existing.publication_status : project.publication_status;
        if (publication_status === 'published' && (!project.description || !project.technologies)) return res.status(400).json({ message: 'Add a description and technologies before publishing.' });
        const { title, description, long_description, technologies, link, demo_url, image_url, case_study, featured } = project;
        const values = [title, description, long_description, technologies, link, demo_url || null, image_url, JSON.stringify(case_study), featured ? 1 : 0, publication_status];
        let id = req.params?.id;
        if (req.method === 'PUT') {
          const [result] = await db.query('UPDATE projects SET title=?, description=?, long_description=?, technologies=?, link=?, demo_url=?, image_url=?, case_study=?, featured=?, publication_status=? WHERE id=? AND deleted_at IS NULL', [...values, id]);
          if (!result.affectedRows && !await read(id)) return res.status(404).json({ message: 'Project not found.' });
        } else {
          const [result] = await db.query('INSERT INTO projects (title, description, long_description, technologies, link, demo_url, image_url, case_study, featured, publication_status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', values);
          id = result.insertId;
          if (!id) throw new Error('The database did not confirm the write.');
        }
        const saved = await read(id);
        if (!saved) throw new Error('The saved project could not be read back.');
        if (saved.deleted_at) return res.status(409).json({ message: 'This project was moved to Trash while saving. Restore it before editing.' });
        if (saved.publication_status !== publication_status) throw new Error('The database did not confirm project visibility.');
        return res.status(req.method === 'POST' ? 201 : 200).json({ message: saved.publication_status === 'draft' ? 'Draft saved privately.' : 'Project published successfully.', project: saved });
      } catch (err) { return failure(res, err); }
    },
    async demo(req, res) {
      if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid project ID.' });
      let demoUrl;
      try { demoUrl = normalizeDemoUrl(req.body?.demo_url); }
      catch (err) { return res.status(400).json({ message: err.message }); }
      try {
        await ensureSchema(db);
        const existing = await read(req.params.id);
        if (!existing) return res.status(404).json({ message: 'Project not found.' });
        if (existing.deleted_at) return res.status(409).json({ message: 'Restore this project from Trash before editing its demo.' });
        await db.query('UPDATE projects SET demo_url=? WHERE id=? AND deleted_at IS NULL', [demoUrl || null, req.params.id]);
        const saved = await read(req.params.id);
        if (!saved) return res.status(404).json({ message: 'Project not found.' });
        if (saved.deleted_at) return res.status(409).json({ message: 'This project was moved to Trash while saving. Restore it before editing.' });
        if (String(saved.demo_url || '') !== demoUrl) throw new Error('The database did not confirm the demo change.');
        return res.json({ message: demoUrl ? 'Live demo saved.' : 'Live demo removed.', project: saved });
      } catch (err) { return failure(res, err); }
    },
    async restore(req, res) {
      if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid project ID.' });
      try {
        await ensureSchema(db);
        const [result] = await db.query("UPDATE projects SET deleted_at=NULL, publication_status='draft' WHERE id=? AND deleted_at IS NOT NULL", [req.params.id]);
        if (!result.affectedRows) return res.status(404).json({ message: 'Project not found in Trash.' });
        const saved = await read(req.params.id);
        if (!saved || saved.deleted_at || saved.publication_status !== 'draft') throw new Error('The database did not confirm the restore.');
        return res.json({ message: 'Project restored as a private draft.', project: saved });
      } catch (err) { return failure(res, err); }
    },
    async remove(req, res) {
      if (!validId(req.params.id)) return res.status(400).json({ message: 'Invalid project ID.' });
      try {
        await ensureSchema(db);
        const [result] = await db.query('UPDATE projects SET deleted_at=CURRENT_TIMESTAMP WHERE id=? AND deleted_at IS NULL', [req.params.id]);
        if (!result.affectedRows) return res.status(404).json({ message: 'Project not found or already in Trash.' });
        const saved = await read(req.params.id);
        if (!saved?.deleted_at) throw new Error('The database did not confirm the move to Trash.');
        return res.json({ message: 'Project moved to Trash. You can restore it anytime.', project: saved });
      } catch (err) { return failure(res, err); }
    },
  };
}

function registerProjectRoutes(app, { db, auth, upload }) {
  const handlers = createProjectHandlers({ db });
  app.get('/api/projects', handlers.list);
  app.get('/api/admin/projects', auth, handlers.adminList);
  const middleware = upload ? [auth, upload.single('image')] : [auth];
  app.post('/api/admin/projects', ...middleware, handlers.save);
  app.put('/api/admin/projects/:id', ...middleware, handlers.save);
  app.patch('/api/admin/projects/:id/demo', auth, handlers.demo);
  app.patch('/api/admin/projects/:id/restore', auth, handlers.restore);
  app.delete('/api/admin/projects/:id', auth, handlers.remove);
}
module.exports = { createProjectHandlers, registerProjectRoutes };
