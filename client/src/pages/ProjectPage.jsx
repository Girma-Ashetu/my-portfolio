import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import ProjectVisual from '../components/ProjectVisual';
import { caseStudySections } from '../data/caseStudies';
import { fallbackProjects, listedProjects, projectSlug, safeUrl, publicSourceUrl, withShowcaseNotes } from '../data/projects';
import { loadProjects } from '../data/projectStore';
import './project-page.css';

function demoLabel(url) {
  return /(^|[.-])staging([.-]|$)/i.test(new URL(url).hostname) ? 'Staging demo' : 'Live demo';
}

export default function ProjectPage() {
  const { slug } = useParams();
  const [project, setProject] = useState(null);
  const [status, setStatus] = useState('loading');
  const [expanded, setExpanded] = useState(false);
  const [shareStatus, setShareStatus] = useState('');

  useEffect(() => {
    let active = true;
    setStatus('loading');
    setExpanded(false);
    loadProjects().then(data => {
      if (!active) return;
      const match = listedProjects(data).map(withShowcaseNotes).find(item => projectSlug(item) === slug) || null;
      setProject(match);
      setStatus(match ? 'ready' : 'missing');
    }).catch(() => {
      if (!active) return;
      const match = listedProjects(fallbackProjects).find(item => projectSlug(item) === slug) || null;
      setProject(match);
      setStatus(match ? 'ready' : 'missing');
    });
    return () => { active = false; };
  }, [slug]);

  useEffect(() => {
    if (project) document.title = project.title + ' | Girma Ashetu Asefa';
    const heading = document.querySelector('#project-page-title');
    if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
  }, [project, status]);

  if (status === 'loading') return <section className="studio-page studio-container project-story"><p role="status">Loading project…</p></section>;
  if (!project) return <section className="studio-page studio-container project-story"><h1 id="project-page-title">Project not found</h1><p>This address is not one of the published projects.</p><Link className="studio-button" to="/projects">Back to selected work</Link></section>;

  const source = publicSourceUrl(project);
  const demo = safeUrl(project.demo_url);
  const sections = caseStudySections(project.case_study);
  const pageUrl = '/projects/' + projectSlug(project);

  async function shareProject() {
    try {
      await navigator.clipboard.writeText(new URL(pageUrl, window.location.origin).href);
      setShareStatus('Project link copied.');
    } catch {
      setShareStatus('Copy unavailable. The address is in the browser bar.');
    }
  }

  return <article className="studio-page studio-container project-story">
    <p className="project-story-back"><Link to="/projects">← Selected work</Link></p>
    <div className={'project-story-visual' + (expanded ? ' is-expanded' : '')}>
      <ProjectVisual project={project} className="studio-dialog-image" eager />
    </div>
    {project.image_url && <button type="button" className="studio-button secondary project-story-fit" aria-pressed={expanded} onClick={() => setExpanded(value => !value)}>{expanded ? 'Fit screenshot' : 'View full screenshot'}</button>}
    <header className="project-story-head">
      <p className="studio-eyebrow">{sections.length ? 'PROJECT CASE STUDY' : 'BEHIND THE BUILD'}</p>
      <h1 id="project-page-title">{project.title}</h1>
      <p className="studio-detail-description">{project.long_description || project.description}</p>
    </header>
    <dl className="case-study-overview"><div><dt>Demo status</dt><dd>{demo ? demoLabel(demo) + ' available' : 'Not published yet'}</dd></div>{project.link && <div><dt>Source</dt><dd>{source ? 'Public repository' : 'Private repository'}</dd></div>}</dl>
    <div className="studio-tags">{String(project.technologies || '').split(',').filter(Boolean).map(tech => <span key={tech}>{tech.trim()}</span>)}</div>
    <div className="studio-actions project-story-actions">
      {demo && <a className="studio-button" href={demo} target="_blank" rel="noopener noreferrer">{demoLabel(demo)} <span aria-hidden="true">↗</span></a>}
      {source && <a className="studio-button secondary" href={source} target="_blank" rel="noopener noreferrer">View source code</a>}
      <button type="button" className="studio-button secondary" onClick={shareProject}>Copy project link</button>
    </div>
    <p className="project-share-status" role="status">{shareStatus}</p>
    {sections.length > 0 && <div className="studio-case-study">{sections.map((section, index) => <section key={section.key} id={'study-' + section.key}><span className="case-study-step" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span><div><h2>{section.label}</h2><p>{section.content}</p></div></section>)}</div>}
    <div className="case-study-contact"><h2>Want to talk about this build?</h2><p>Ask about the implementation, the decisions, or a similar project.</p><Link className="studio-button" to="/contact">Get in touch</Link></div>
  </article>;
}
