const fs = require('fs');
const path = require('path');
const { applyShareMeta, sitemapXml, projectSlug, listedProjects, siteOrigin } = require('../share-meta');

async function main() {
  const { fallbackProjects } = await import('../client/src/data/projects.js');
  const projects = listedProjects(fallbackProjects);
  const dist = path.join(__dirname, '..', 'dist');
  const indexPath = path.join(dist, 'index.html');
  const origin = siteOrigin();
  const html = fs.existsSync(indexPath) ? fs.readFileSync(indexPath, 'utf8') : '';
  if (!html) console.log('Client build is not present yet. Sitemap and robots were updated; project share pages will be written on the next build.');
  for (const project of html ? projects : []) {
    const slug = projectSlug(project);
    const dir = path.join(dist, 'projects', slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), applyShareMeta(html, { project, origin, path: '/projects/' + slug }));
  }
  const sitemap = sitemapXml(origin, projects);
  const robots = `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${origin}/sitemap.xml\n`;
  fs.writeFileSync(path.join(dist, 'sitemap.xml'), sitemap);
  fs.writeFileSync(path.join(dist, 'robots.txt'), robots);
  const publicDir = path.join(__dirname, '..', 'client', 'public');
  fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemap);
  fs.writeFileSync(path.join(publicDir, 'robots.txt'), robots);
  console.log('Share pages ready for ' + projects.map(projectSlug).join(', '));
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
