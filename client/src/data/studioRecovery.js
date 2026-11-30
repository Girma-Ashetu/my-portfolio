const KEY = 'portfolio.studio.recovery.v1';
const MAX_AGE = 24 * 60 * 60 * 1000;
const textFields = ['title', 'description', 'long_description', 'technologies', 'link', 'demo_url', 'image_url'];
function storageOrDefault(storage) { return storage === undefined ? window.sessionStorage : storage; }
function snapshot(kind, value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid editor');
  const result = {};
  if (value.id !== undefined) {
    if (!/^[1-9]\d*$/.test(String(value.id))) throw new Error('Invalid project');
    result.id = value.id;
  }
  const fields = kind === 'demo' ? ['title', 'demo_url'] : textFields;
  for (const field of fields) {
    if (value[field] !== undefined && typeof value[field] !== 'string') throw new Error('Invalid text');
    result[field] = value[field] || '';
  }
  if (kind === 'demo' && !result.id) throw new Error('Missing project');
  if (kind === 'project') {
    result.publication_status = value.publication_status === 'published' ? 'published' : 'draft';
    result.featured = Boolean(value.featured);
    result.case_study = {};
    for (const key of ['role','problem','approach','outcome','lessons']) {
      const content = value.case_study?.[key];
      if (content !== undefined && typeof content !== 'string') throw new Error('Invalid case study');
      if (content) result.case_study[key] = content;
    }
  }
  return result;
}
export function readStudioRecovery(storage, now = Date.now()) {
  try {
    const raw = storageOrDefault(storage).getItem(KEY);
    if (!raw || raw.length > 100000) return null;
    const saved = JSON.parse(raw);
    if (saved.version !== 1 || !['project','demo'].includes(saved.kind) || !Number.isFinite(saved.savedAt) || saved.savedAt > now || now - saved.savedAt > MAX_AGE) return null;
    return { version: 1, kind: saved.kind, savedAt: saved.savedAt, data: snapshot(saved.kind, saved.data), baseline: snapshot(saved.kind, saved.baseline) };
  } catch { return null; }
}
export function writeStudioRecovery(kind, data, baseline, storage, now = Date.now()) {
  try {
    if (!['project','demo'].includes(kind)) return null;
    const saved = { version: 1, kind, savedAt: now, data: snapshot(kind, data), baseline: snapshot(kind, JSON.parse(baseline)) };
    const raw = JSON.stringify(saved);
    if (raw.length > 100000) return null;
    storageOrDefault(storage).setItem(KEY, raw);
    return saved;
  } catch { return null; }
}
export function clearStudioRecovery(storage) {
  try { storageOrDefault(storage).removeItem(KEY); return true; } catch { return false; }
}
