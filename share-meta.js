function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}

function projectSlug(project) {
  return String(project?.title || 'project').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'project';
}

function hasOwnRepository(project) {
  try {
    const url = new URL(project?.link);
    if (!['http:', 'https:'].includes(url.protocol)) return false;
    return url.pathname.split('/').filter(Boolean).length >= 2;
  } catch { return false; }
}

function listedProjects(projects) {
  return (Array.isArray(projects) ? projects : []).filter(hasOwnRepository);
}

function plainText(value, max = 200) {
  const text = String(value || '').replace(/\s+/g, ' ').trim();
  if (text.length <= max) return text;
  return text.slice(0, max - 1).trimEnd() + '…';
}

function absoluteUrl(origin, value) {
  const base = String(origin || '').replace(/\/$/, '');
  try {
    const url = new URL(value);
    if (['http:', 'https:'].includes(url.protocol)) return url.href;
  } catch { /* A project image is stored as a site path. */ }
  return base + '/' + String(value || 'portfolio-social-preview.jpg').replace(/^\/+/, '');
}

function upsertMeta(html, attribute, key, content) {
  const next = `<meta ${attribute}="${key}" content="${escapeHtml(content)}" />`;
  const pattern = new RegExp(`<meta\\b[^>]*\\b${attribute}=["']${key}["'][^>]*>`, 'i');
  if (pattern.test(html)) return html.replace(pattern, next);
  return html.replace('</head>', `  ${next}\n</head>`);
}

function upsertLink(html, rel, href) {
  const next = `<link rel="${rel}" href="${escapeHtml(href)}" />`;
  const pattern = new RegExp(`<link\\b[^>]*\\brel=["']${rel}["'][^>]*>`, 'i');
  if (pattern.test(html)) return html.replace(pattern, next);
  return html.replace('</head>', `  ${next}\n</head>`);
}

function applyShareMeta(html, { project, origin, path }) {
  const title = `${project.title} | Girma Ashetu Asefa`;
  const description = plainText(project.long_description || project.description);
  const page = String(origin).replace(/\/$/, '') + path;
  const image = absoluteUrl(origin, project.image_url);
  let next = html.replace(/<title>[^<]*<\/title>/i, `<title>${escapeHtml(title)}</title>`);
  next = upsertMeta(next, 'name', 'description', description);
  next = upsertMeta(next, 'property', 'og:title', title);
  next = upsertMeta(next, 'property', 'og:description', description);
  next = upsertMeta(next, 'property', 'og:url', page);
  next = upsertMeta(next, 'property', 'og:image', image);
  next = upsertMeta(next, 'property', 'og:type', 'article');
  next = upsertMeta(next, 'name', 'twitter:card', 'summary_large_image');
  next = upsertMeta(next, 'name', 'twitter:title', title);
  next = upsertMeta(next, 'name', 'twitter:description', description);
  next = upsertMeta(next, 'name', 'twitter:url', page);
  next = upsertMeta(next, 'name', 'twitter:image', image);
  next = upsertMeta(next, 'name', 'twitter:image:alt', plainText(`${project.title}. ${project.description || ''}`, 120));
  return upsertLink(next, 'canonical', page);
}

const staticPaths = ['/', '/about', '/projects', '/skills', '/education', '/contact'];

function sitemapXml(origin, projects) {
  const base = String(origin).replace(/\/$/, '');
  const urls = [...staticPaths, ...listedProjects(projects).map(project => '/projects/' + projectSlug(project))];
  const body = urls.map(path => `  <url><loc>${escapeHtml(base + path)}</loc></url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

function siteOrigin(env = process.env) {
  const configured = env.SITE_URL || env.VITE_SITE_URL || (env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}` : '');
  if (!configured) return 'https://my-portfolio-ac-0af9.vercel.app';
  return new URL(configured).origin;
}

module.exports = { applyShareMeta, sitemapXml, projectSlug, listedProjects, hasOwnRepository, plainText, absoluteUrl, staticPaths, siteOrigin };
