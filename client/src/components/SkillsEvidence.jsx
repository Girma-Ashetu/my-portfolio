import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { loadProjects, peekProjects, subscribeProjects } from '../data/projectStore';
import { listedProjects, projectSlug, withShowcaseNotes } from '../data/projects';
import { prioritizeProjects } from '../data/caseStudies';

export default function SkillsEvidence() {
  const [projects, setProjects] = useState(() => prioritizeProjects(listedProjects(peekProjects() || []).map(withShowcaseNotes)));
  const [status, setStatus] = useState(peekProjects() ? 'ready' : 'loading');
  const [selected, setSelected] = useState('');
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    const update = data => { if (active) { setProjects(prioritizeProjects(listedProjects(data).map(withShowcaseNotes))); setStatus('ready'); } };
    const unsubscribe = subscribeProjects(update);
    loadProjects({ force: retry > 0 }).then(update).catch(() => { if (active) setStatus('error'); });
    return () => { active = false; unsubscribe(); };
  }, [retry]);
  const technologies = [...new Set(projects.flatMap(project => String(project.technologies || '').split(',').map(value => value.trim()).filter(Boolean)))].sort((a,b) => a.localeCompare(b));
  const technology = technologies.includes(selected) ? selected : '';
  const matches = projects.filter(project => !technology || String(project.technologies || '').split(',').some(value => value.trim() === technology));
  return <section className="skills-evidence" aria-labelledby="skills-evidence-heading">
    <div className="skills-section-title"><div><p className="studio-eyebrow">FROM TOOLKIT TO IMPLEMENTATION</p><h2 id="skills-evidence-heading">Skills in real projects.</h2></div><p>Choose a technology to see the work behind it. These connections come from the published project catalogue.</p></div>
    {status === 'loading' && <p role="status">Loading project evidence…</p>}
    {status === 'error' && <div role="status"><p>Project evidence could not be refreshed.</p><button className="studio-button secondary" onClick={() => { setStatus('loading'); setRetry(value => value + 1); }}>Try again</button></div>}
    {technologies.length > 0 && <><div className="evidence-filters" role="group" aria-label="Find projects by technology"><button aria-pressed={!technology} onClick={() => setSelected('')}>All technologies</button>{technologies.map(item => <button key={item} aria-pressed={technology === item} onClick={() => setSelected(item)}>{item}</button>)}</div><p className="evidence-count" role="status">{matches.length} {matches.length === 1 ? 'project' : 'projects'}{technology ? ' using ' + technology : ' in the catalogue'}</p><div className="evidence-projects">{matches.map(project => <article key={project.id}><h3>{project.title}</h3><p>{project.description}</p><p className="evidence-stack">{project.technologies}</p><Link to={'/projects/' + projectSlug(project)}>Explore implementation <span aria-hidden="true">↗</span></Link></article>)}</div></>}
    {status === 'ready' && !projects.length && <p>Project examples will appear here as they are published.</p>}
  </section>;
}
