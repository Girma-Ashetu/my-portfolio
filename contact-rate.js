function createContactLimiter({ limit = 5, windowMs = 15 * 60 * 1000, now = () => Date.now() } = {}) {
  const hits = new Map();
  return function allow(key) {
    const id = String(key || 'unknown');
    const time = now();
    const recent = (hits.get(id) || []).filter(stamp => time - stamp < windowMs);
    if (recent.length >= limit) {
      hits.set(id, recent);
      return { ok: false, retryAfter: Math.max(1, Math.ceil((windowMs - (time - recent[0])) / 1000)) };
    }
    recent.push(time);
    hits.set(id, recent);
    return { ok: true };
  };
}

function contactClientKey(req) {
  const forwarded = req?.headers?.['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) return forwarded.split(',')[0].trim();
  return req?.ip || req?.socket?.remoteAddress || 'unknown';
}

module.exports = { createContactLimiter, contactClientKey };
