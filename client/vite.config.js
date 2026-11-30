import { createRequire } from 'node:module'
import fs from 'node:fs'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { siteMetadata, resolveSiteUrl } from './site-metadata.js'
import { fallbackProjects, listedProjects, projectSlug } from './src/data/projects.js'
import { fileURLToPath } from 'node:url'

const { applyShareMeta } = createRequire(import.meta.url)('../share-meta.js')
function projectSharePlugin() {
  const indexFile = fileURLToPath(new URL('./index.html', import.meta.url));
  return {
    name: 'project-share-meta',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const match = String(req.url || '').split('?')[0].match(/^\/projects\/([a-z0-9-]+)\/?$/);
        if (!match || req.method !== 'GET') return next();
        const project = listedProjects(fallbackProjects).find(item => projectSlug(item) === match[1]);
        if (!project) return next();
        try {
          const transformed = await server.transformIndexHtml(req.url, fs.readFileSync(indexFile, 'utf8'));
          const html = applyShareMeta(transformed, { project, origin: 'http://localhost:5173', path: '/projects/' + match[1] });
          res.statusCode = 200;
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(html);
        } catch (error) { next(error); }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), projectSharePlugin(), {
    name: 'portfolio-site-metadata',
    transformIndexHtml() {
      const local = loadEnv('production', fileURLToPath(new URL('../', import.meta.url)), 'SITE_');
      return siteMetadata(resolveSiteUrl({ ...local, ...process.env }));
    }
  }],
  base: '/',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    sourcemap: false,
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (/node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/.test(id)) {
              return 'vendor-react';
            }
            if (id.includes('react-markdown') || id.includes('remark-gfm')) {
              return 'vendor-md';
            }
          }
        }
      }
    }
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5001',
        changeOrigin: true
      }
    }
  }
})
