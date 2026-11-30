import { Link } from 'react-router-dom';
import { educationPath } from '../data/education';
import { resumeUrl } from '../data/profileLinks';
import './education-studio.css';

export function EducationPath() {
  return <ol className="education-path">{educationPath.map(item => <li key={item.title}><span>{item.period}</span><div><h3>{item.title}</h3><p className="education-place">{item.place}</p><p>{item.text}</p></div></li>)}</ol>;
}

export default function Education() {
  return <div className="studio-page studio-container education-page">
    <header className="education-intro"><div><p className="studio-eyebrow">STUDY AND PRACTICE</p><h1>The path so far.<span> Still learning.</span></h1></div><p>Education, the team project I implemented, and what I am studying next. No claimed certifications or usage numbers.</p></header>
    <EducationPath />
    <div className="education-actions"><a className="studio-button" href={resumeUrl} download>Download CV</a><Link className="studio-button secondary" to="/projects">See the work</Link></div>
  </div>;
}
