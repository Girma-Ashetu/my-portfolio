import { studentShowcase } from './studentShowcase.js';
import { phmsShowcase } from './phmsShowcase.js';
import { jcsmsShowcase } from './jcsmsShowcase.js';
import { betKirayShowcase } from './betKirayShowcase.js';

function hasCaseStudy(value) {
  let study = value;
  if (!study) return false;
  if (typeof study === 'string') { try { study = JSON.parse(study); } catch { return false; } }
  return ['role', 'problem', 'approach', 'outcome', 'lessons'].some(key => typeof study?.[key] === 'string' && study[key].trim());
}

const portfolioShowcase = {
  title: 'Developer Portfolio',
  description: 'This site: a React portfolio with a project catalogue, an authenticated studio, and a contact workflow.',
  long_description: 'A public portfolio for selected work. The interface is built with React, and an Express API stores project notes, screenshots, and contact messages in MySQL.',
  technologies: 'React, JavaScript, Node.js, Express, MySQL',
  link: 'https://github.com/Girma-Ashetu/my-portfolio',
  demo_url: 'https://my-portfolio-ac-0af9.vercel.app/',
  image_url: 'portfolio-home-real.jpg',
  featured: false,
  case_study: {
    role: 'I designed and built this portfolio, including the public pages and the studio used to edit projects.',
    problem: 'Give a visitor one place to read what I have actually built, see the stack, and get in touch, without inflated project claims.',
    approach: 'React and Vite for the interface, Express for the API, and MySQL for projects, screenshots, and messages. Studio edits stay behind authentication.',
    outcome: 'Published pages for home, about, work, skills, and contact, plus case-study pages for repository-backed projects. The live site is this portfolio.',
    lessons: 'A catalogue is only useful when every public project can be traced to a repository, a screenshot, or a demo that is actually online.',
  },
};

export const fallbackProjects = [
  { id: 'student-records', ...studentShowcase },
  { id: 'developer-portfolio', ...portfolioShowcase },
  { id: 'photo-house-management', ...phmsShowcase },
  { id: 'jit-class-schedules', ...jcsmsShowcase },
  { id: 'bet-kiray', ...betKirayShowcase },
];

export function safeUrl(value) {
  try { const url = new URL(value); return ['https:', 'http:'].includes(url.protocol) ? url.href : null; } catch { return null; }
}

export function publicSourceUrl(project) {
  const url = safeUrl(project?.link);
  const showcase = fallbackProjects.find(item => safeUrl(item.link) === url);
  return project?.source_visibility === 'private' || showcase?.source_visibility === 'private' ? null : url;
}

export function projectSlug(project) {
  return String(project?.title || 'project').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'project';
}

export function hasOwnRepository(project) {
  const href = safeUrl(project?.link);
  if (!href) return false;
  return new URL(href).pathname.split('/').filter(Boolean).length >= 2;
}

export function listedProjects(projects) {
  return (Array.isArray(projects) ? projects : []).filter(hasOwnRepository);
}

export function withShowcaseNotes(project) {
  // Upgrade only the retired JCSMS tunnel; retain any newer Studio demo edits.
  if (safeUrl(project?.link) === jcsmsShowcase.link && project.demo_url === 'https://results-parties-ratios-pro.trycloudflare.com/') {
    const story = typeof project.case_study === 'object' && project.case_study ? project.case_study : null;
    project = { ...project, demo_url: jcsmsShowcase.demo_url,
      ...(story?.outcome?.includes('temporary Cloudflare Tunnel') ? { case_study: { ...story, outcome: jcsmsShowcase.case_study.outcome } } : {}) };
  }
  const notes = fallbackProjects.find(item => projectSlug(item) === projectSlug(project));
  if (!notes || hasCaseStudy(project?.case_study)) return project;
  return { ...project, case_study: notes.case_study };
}

export function projectImage(value) {
  // Replace only the two known original uploads with their optimized assets.
  const originalUploads = {
    '/api/screenshots/0158a025-efe9-4f4c-b800-0460dd0b587b': '/jcsms-vercel-home.webp',
    '/api/screenshots/23ac3f92-3944-4c17-a084-3b5375fc896a': '/phms-dashboard.webp',
  };
  if (originalUploads[value]) return originalUploads[value];
  if (/^\/?jcsms-home\.png$/.test(value || '')) return '/jcsms-vercel-home.webp';
  const responsive = /^\/?(phms-dashboard|jcsms-home)\.png$/.exec(value || '');
  if (responsive) return '/' + responsive[1] + '.webp';
  if (/^\/?portfolio\.png$/.test(value || '')) return '/portfolio-home-real.jpg';
  if (safeUrl(value)) return value;
  const optimized = /^(?:\/)?(bank|portfolio|csms|cyber|ecommerce|cloud)\.png$/.exec(value || '');
  if (optimized) return '/' + optimized[1] + '-optimized.jpg';
  return value && !value.includes(':') && !value.startsWith('//') ? '/' + value.replace(/^\/+/, '') : '/project_ai.png';
}
