import { resumeUrl } from '../data/profileLinks';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const destinations = [
  { title: 'Home', detail: 'Introduction & featured work', href: '/', keywords: 'start girma' },
  { title: 'About me', detail: 'My story & approach', href: '/about', keywords: 'education student jimma' },
  { title: 'Selected work', detail: 'Projects, demos & case studies', href: '/projects', keywords: 'srs student registration portfolio github' },
  { title: 'Skills & toolkit', detail: 'Technologies used in published work', href: '/skills', keywords: 'react node mysql django angular nestjs' },
  { title: 'Education', detail: 'Study, team project, and what I am learning', href: '/education', keywords: 'jimma university path experience' },
  { title: 'Get in touch', detail: 'Start a conversation', href: '/contact', keywords: 'email message contact' },
  { title: 'Download CV', detail: 'Open the CV file', href: resumeUrl, external: true, keywords: 'cv resume download' },
  { title: 'GitHub', detail: 'Source code & public repositories', href: 'https://github.com/Girma-Ashetu', external: true, keywords: 'code source' },
  { title: 'LinkedIn', detail: 'Connect professionally', href: 'https://www.linkedin.com/in/girma-ashetu-a146b9422', external: true, keywords: 'social connect' },
];

export default function QuickJump() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [shortcut, setShortcut] = useState('Ctrl K');
  const dialog = useRef(null);
  const search = useRef(null);
  const opener = useRef(null);
  const navigate = useNavigate();
  const results = destinations.filter(item => `${item.title} ${item.detail} ${item.keywords}`.toLowerCase().includes(query.trim().toLowerCase()));
  function show() { opener.current = document.activeElement; setQuery(''); setActive(0); setOpen(true); }
  useEffect(() => {
    setShortcut(/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K');
    const key = event => {
      const target = event.target;
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && !event.altKey && !target.closest('input,textarea,select,[contenteditable=true]')) {
        event.preventDefault(); show();
      }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);
  useEffect(() => {
    if (!open) return;
    const element = dialog.current;
    const previousOverflow = document.body.style.overflow;
    element.showModal(); document.body.style.overflow = 'hidden'; search.current.focus();
    return () => { element.close(); document.body.style.overflow = previousOverflow; opener.current?.focus(); };
  }, [open]);
  function choose(item) {
    if (!item) return;
    if (item.external) window.open(item.href, '_blank', 'noopener,noreferrer');
    setOpen(false);
    if (!item.external) navigate(item.href);
  }
  function keys(event) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setActive(previous => results.length ? (previous + (event.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length : 0);
    } else if (event.key === 'Enter') { event.preventDefault(); choose(results[active]); }
  }
  useEffect(() => { if (open) document.getElementById(`quick-result-${active}`)?.scrollIntoView({block:'nearest'}); }, [active, open]);
  return <>
    <button className="orbit-quick-trigger" type="button" onClick={show} aria-label="Open quick navigation" aria-haspopup="dialog"><span aria-hidden="true">⌕</span><span className="quick-trigger-label">Quick jump</span><kbd>{shortcut}</kbd></button>
    {open && <dialog ref={dialog} className="orbit-quick-dialog" aria-labelledby="quick-title" onCancel={()=>setOpen(false)} onClick={event=>{if(event.target===dialog.current)setOpen(false);}}>
      <div className="quick-heading"><div><span className="studio-eyebrow">FIND YOUR WAY</span><h2 id="quick-title">Where would you like to go?</h2></div><button type="button" aria-label="Close quick navigation" onClick={()=>setOpen(false)}>×</button></div>
      <label className="quick-search"><span aria-hidden="true">⌕</span><input ref={search} value={query} onChange={event=>{setQuery(event.target.value);setActive(0);}} onKeyDown={keys} placeholder="Search pages, skills, or projects…" aria-label="Search portfolio destinations" role="combobox" aria-expanded="true" aria-autocomplete="list" aria-controls="quick-results" aria-activedescendant={results[active]?`quick-result-${active}`:undefined}/><kbd>ESC</kbd></label>
      <div id="quick-results" className="quick-results" role="listbox" aria-label="Portfolio destinations">{results.map((item,index)=><button key={item.href} type="button" role="option" aria-selected={index===active} id={`quick-result-${index}`} className={index===active?'is-selected':''} onMouseMove={()=>setActive(index)} onClick={()=>choose(item)}><span className="quick-result-number" aria-hidden="true">{String(index+1).padStart(2,'0')}</span><span><strong>{item.title}</strong><small>{item.detail}</small></span><span aria-hidden="true">{item.external?'↗':'→'}</span></button>)}</div>
      {!results.length && <p className="quick-empty" role="status">No destinations found. Try “projects”, “contact”, or “CV”.</p>}
      <footer className="quick-footer"><span><kbd>↑</kbd><kbd>↓</kbd> navigate <kbd>↵</kbd> open</span><span>{results.length} destinations</span></footer>
    </dialog>}
  </>;
}
