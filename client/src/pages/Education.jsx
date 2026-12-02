import CertificateGallery from '../components/CertificateGallery';
import { Link } from 'react-router-dom';
import { educationPath } from '../data/education';
import { resumeUrl } from '../data/profileLinks';
import { learningSkills, courseworkSkills } from '../data/skills';
import './education-studio.css';

export function EducationPath() {
  return <ol className="education-path">{educationPath.map((item, index) => <li key={item.title}>
    <div className="education-marker"><span className="education-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span><span className="education-period">{item.period}</span></div>
    <div className="education-milestone"><p className="education-status">{item.status}</p><h3>{item.title}</h3><p className="education-place">{item.place}</p><p>{item.text}</p>
      <ul className="education-tags" aria-label={item.title + ' topics'}>{item.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
      <div className="education-milestone-actions"><Link className="education-story-link" to={item.href}>{item.action} <span aria-hidden="true">↗</span></Link>{item.demo && <a className="education-story-link" href={item.demo} target="_blank" rel="noopener noreferrer" aria-label={'Open ' + item.title + ' demo in a new tab'}>{item.demo.includes('staging') ? 'Try the staging demo' : 'Open live demo'} <span aria-hidden="true">↗</span></a>}</div>
    </div>
  </li>)}</ol>;
}

export default function Education() {
  return <div className="studio-page studio-container education-page">
    <header className="education-intro"><div><p className="studio-eyebrow">STUDY · BUILD · REFINE</p><h1>The path so far.<span> Still learning.</span></h1></div><div><p>From software engineering coursework to connected applications. Each build is a chance to turn an idea into experience—and bring that experience into the next one.</p><a className="education-story-link" href="#path-timeline-heading">Follow the journey <span aria-hidden="true">↓</span></a></div></header>
    <nav className="education-section-nav" aria-label="On this page"><span>ON THIS PAGE</span><a href="#path-timeline-heading">The journey <span aria-hidden="true">01</span></a><a href="#path-practice-heading">Where I am today <span aria-hidden="true">02</span></a><a href="#path-certificates-heading">Certificates <span aria-hidden="true">03</span></a><a href="#path-next-heading">The next step <span aria-hidden="true">04</span></a></nav>
    <section id="path-timeline" className="education-timeline" aria-labelledby="path-timeline-heading"><div className="education-section-heading"><p className="studio-eyebrow">THE JOURNEY</p><h2 id="path-timeline-heading" tabIndex={-1}>Learning through the work.</h2><p>Education, hands-on projects, and the tools I’m exploring now.</p></div><EducationPath /></section>
    <section className="education-practice" aria-labelledby="path-practice-heading"><div className="education-section-heading"><p className="studio-eyebrow">WHERE I AM TODAY</p><h2 id="path-practice-heading" tabIndex={-1}>Experience, with context.</h2></div><div className="education-practice-grid"><article><p className="education-status">Used in projects</p><h3>Building connected applications</h3><p>React and JavaScript interfaces, Express APIs, and MySQL data. See how these pieces come together in my work.</p><Link className="education-story-link" to="/projects">Explore the projects <span aria-hidden="true">↗</span></Link></article><article><p className="education-status">Coursework practice</p><h3>Strengthening the foundations</h3><p>{courseworkSkills.map(skill => skill.name).join(' and ')} are part of my coursework, alongside programming and software design fundamentals.</p><Link className="education-story-link" to="/skills">Explore my skills <span aria-hidden="true">↗</span></Link></article><article><p className="education-status">Currently learning</p><h3>Broadening my toolkit</h3><p>I’m studying {learningSkills.slice(0, -1).join(', ')} and {learningSkills.at(-1)}, with a focus on backend structure and frontend application development.</p><Link className="education-story-link" to="/skills">See my learning focus <span aria-hidden="true">↗</span></Link></article></div></section>
    <CertificateGallery />
    <section className="education-next" aria-labelledby="path-next-heading"><div><p className="studio-eyebrow">THE NEXT STEP</p><h2 id="path-next-heading" tabIndex={-1}>Keep learning. Keep building.</h2><p>My current focus is connecting what I study with practical applications, then revisiting the details through testing and feedback.</p></div><div className="education-actions"><Link className="studio-button" to="/projects">Explore my work</Link><a className="studio-button secondary" href={resumeUrl} download>Download CV</a><Link className="education-story-link" to="/contact">Let’s connect <span aria-hidden="true">↗</span></Link></div></section>
  </div>;
}
