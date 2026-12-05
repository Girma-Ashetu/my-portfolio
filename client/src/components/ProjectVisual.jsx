import { lazy, Suspense, useState, useEffect } from 'react';
import { projectImage } from '../data/projects';
import { isLegacyArtwork, projectType } from '../data/projectArtwork';
import './mobile-project-preview.css';
const ProjectInterface = lazy(() => import('./ProjectInterface'));

const unavailable = new Set();
export default function ProjectVisual({ project, className = '', eager = false, decorative = false, privateImage = false }) {
  const src = projectImage(project.image_url);
  const [failedSource, setFailedSource] = useState('');
  const [privateSource, setPrivateSource] = useState(null);
  const needsPrivateSource = privateImage && src.startsWith('/api/screenshots/');
  useEffect(() => {
    if (!needsPrivateSource) return;
    let active = true, objectUrl;
    const controller = new AbortController();
    let token = ''; try { token = localStorage.getItem('token') || ''; } catch {}
    fetch(src, { signal: controller.signal, cache: 'no-store', headers: { Authorization: 'Bearer ' + token } })
      .then(response => { if (!response.ok) throw new Error('Image unavailable'); return response.blob(); })
      .then(blob => { if (active) { objectUrl = URL.createObjectURL(blob); setPrivateSource({ src, url: objectUrl }); } })
      .catch(() => { if (active) setFailedSource(src); });
    return () => { active = false; controller.abort(); if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [src, needsPrivateSource]);
  const displaySource = needsPrivateSource ? (privateSource?.src === src ? privateSource.url : undefined) : src;
  const concept = (isLegacyArtwork(project.image_url) && src !== '/portfolio-home-real.jpg') || src === '/project_ai.png' || failedSource === src || (!needsPrivateSource && unavailable.has(src));
  const type = projectType(project);
  const screenshotVariants = ['/srs-login.jpg', '/portfolio-home-real.jpg'].includes(src);
  const modernVariants = ['/phms-dashboard.webp', '/jcsms-home.webp', '/jcsms-vercel-home.webp'].includes(src);
  const fullWidth = src === '/jcsms-vercel-home.webp' ? 1265 : src.includes('phms') ? 1280 : 1800;
  const srcSet = modernVariants ? `${src.replace('.webp', '-small.webp')} 480w, ${src.replace('.webp', '-medium.webp')} 900w, ${src} ${fullWidth}w` : screenshotVariants ? `${src.replace('.jpg', '-small.jpg')} 480w, ${src.replace('.jpg', '-medium.jpg')} 900w, ${src} 1265w` : undefined;
  const sizes = eager ? '(max-width: 780px) 92vw, 780px' : '(max-width: 700px) 90vw, (max-width: 1280px) 46vw, 610px';
  const mobileScreenshot = src === '/bet-kiray-iphone.jpg' && !concept;
  return <div aria-hidden={decorative || undefined} className={'studio-project-visual ' + (concept ? 'has-concept ' : 'has-screenshot ') + (mobileScreenshot ? 'is-mobile-screenshot ' : '') + className}>
    {mobileScreenshot ? <div className="studio-phone-frame"><img src={displaySource} width="430" height="780" loading={eager ? 'eager' : 'lazy'} decoding="async" alt="Bet Kiray tenant homepage captured at an iPhone-sized browser viewport, showing rental search and ETB budget filters" onError={() => setFailedSource(src)} /></div> : <>
    {concept ? <div className="studio-interface-art" role="img" aria-label={'Illustrative interface concept for ' + project.title + ', with sample data'}><Suspense fallback={<span className="studio-visually-hidden">Loading interface illustration…</span>}><ProjectInterface type={type} /></Suspense></div> : <img src={displaySource} srcSet={srcSet} sizes={srcSet ? sizes : undefined} width="900" height="560" loading={eager ? 'eager' : 'lazy'} decoding="async" alt={project.title + ' project image'} onError={() => { if (!needsPrivateSource) unavailable.add(src); setFailedSource(src); }} />}
    {concept && <span className="studio-artwork-label">Interface concept · sample data</span>}</>}
  </div>;
}
