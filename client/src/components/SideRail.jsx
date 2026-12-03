import { Github, Linkedin } from './SocialIcons';
import { useEffect, useRef } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { House, UserRound, FolderCode, Braces, Mail, ArrowUp, FileText, Phone, GraduationCap } from 'lucide-react';

import { resumeUrl, phoneNumber } from '../data/profileLinks';

const pages = [ ['/', 'Home', House], ['/about', 'About', UserRound], ['/projects', 'Work', FolderCode], ['/skills', 'Skills', Braces], ['/education', 'Path', GraduationCap], ['/contact', 'Contact', Mail] ];
export default function SideRail() {
  const progress = useRef(null);
  const { pathname } = useLocation();
  useEffect(() => {
    let frame = 0;
    const update = () => {
      const distance = document.documentElement.scrollHeight - window.innerHeight;
      const fraction = distance > 0 ? Math.min(1, Math.max(0, window.scrollY / distance)) : 0;
      progress.current?.style.setProperty('--read-progress', fraction);
      frame = 0;
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    const observer = new ResizeObserver(schedule);
    observer.observe(document.documentElement);
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',schedule);
    schedule();
    return () => { cancelAnimationFrame(frame); observer.disconnect(); window.removeEventListener('scroll',schedule); window.removeEventListener('resize',schedule); };
  }, [pathname]);
  if (pathname === '/admin') return null;
  return <aside className="orbit-side-rail" aria-label="Quick access">
    <span className="rail-signature" aria-hidden="true"><img src="/ga-monogram.svg" alt="" width="36" height="36" /></span>
    <nav aria-label="Sidebar navigation">{pages.map(([to,label,Icon])=><NavLink key={to} to={to} end={to !== '/projects'} aria-label={label}><Icon size={19} strokeWidth={1.75} aria-hidden="true"/><span className="rail-tooltip">{label}</span></NavLink>)}</nav>
    <span className="rail-divider"/>
    <div className="rail-actions" aria-label="Contact shortcuts"><a href={resumeUrl} download aria-label="Download CV"><FileText size={19} strokeWidth={1.75} aria-hidden="true"/><span className="rail-tooltip">Download CV</span></a><a href="mailto:seniashetu@gmail.com" aria-label="Email Girma"><Mail size={19} strokeWidth={1.75} aria-hidden="true"/><span className="rail-tooltip">Email Girma</span></a><a href={phoneNumber.href} aria-label={'Call '+phoneNumber.display}><Phone size={19} strokeWidth={1.75} aria-hidden="true"/><span className="rail-tooltip">Call {phoneNumber.display}</span></a></div>
    <span className="rail-divider"/>
    <div className="rail-socials"><a href="https://github.com/Girma-Ashetu" target="_blank" rel="noopener noreferrer" aria-label="GitHub (opens in a new tab)"><Github size={19} strokeWidth={1.75} aria-hidden="true"/><span className="rail-tooltip">GitHub ↗</span></a><a href="https://www.linkedin.com/in/girma-ashetu-a146b9422" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn (opens in a new tab)"><Linkedin size={19} strokeWidth={1.75} aria-hidden="true"/><span className="rail-tooltip">LinkedIn ↗</span></a></div>
    <div className="rail-reading" aria-hidden="true"><span ref={progress}/></div>
    <button type="button" onClick={()=>window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})} aria-label="Return to page top"><ArrowUp size={19} strokeWidth={1.75} aria-hidden="true"/><span className="rail-tooltip">Back to top</span></button>
  </aside>;
}
