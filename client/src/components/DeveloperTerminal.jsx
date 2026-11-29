import { useState } from 'react';
import { Link } from 'react-router-dom';

const answers = {
  help: 'Try: about · skills · projects · contact · clear',
  about: 'Girma Ashetu Asefa. Software engineering student at Jimma Institute of Technology. I connect interfaces, APIs, and databases.',
  skills: 'React · JavaScript · Node.js · Express · MySQL. Also learned PostgreSQL and MongoDB. Exploring NestJS, Django, Angular, and TypeScript.',
  projects: 'Explore the SOS Student Record System and Developer Portfolio below.',
  contact: 'Let’s connect: girme405@gmail.com',
};
export default function DeveloperTerminal() {
  const [command, setCommand] = useState('');
  const [history, setHistory] = useState([{ command: 'whoami', text: 'Girma Ashetu Asefa\nSoftware engineering student / Full-stack development' }, { command: 'focus', text: 'Thoughtful interfaces. Practical applications.\nType help to explore.' }]);
  function submit(event) {
    event.preventDefault();
    const input = command.trim().toLowerCase();
    if (!input) return;
    setCommand('');
    if (input === 'clear') { setHistory([]); return; }
    setHistory(previous => [...previous.slice(-2), { command: input, text: answers[input] || 'Command not found. Type help for available commands.', link: input === 'projects' ? '/projects' : input === 'contact' ? '/contact' : input === 'about' ? '/about' : null }]);
  }
  return <section className="orbit-terminal" aria-label="Interactive portfolio terminal">
    <div className="orbit-terminal-bar"><span className="orbit-window-dots" aria-hidden="true"><i/><i/><i/></span><span>girma@portfolio:~</span><span aria-hidden="true">⌘</span></div>
    <div className="orbit-terminal-body"><p className="orbit-terminal-comment">// A small window into how I build.</p><div className="orbit-terminal-output" role="log" aria-live="polite" aria-relevant="additions">{history.map((entry,index) => <div key={index} className="orbit-terminal-entry"><p><span>❯</span> {entry.command}</p><p>{entry.text}</p>{entry.link && <Link to={entry.link}>Open {entry.command} ↗</Link>}</div>)}</div>
      <form onSubmit={submit}><label htmlFor="portfolio-command">girma@portfolio:~$</label><input id="portfolio-command" autoComplete="off" autoCapitalize="none" spellCheck="false" value={command} maxLength={80} onChange={event=>setCommand(event.target.value)} aria-label="Portfolio command" placeholder="help"/><button type="submit" aria-label="Run portfolio command">↵</button></form>
    </div><div className="orbit-terminal-bottom"><span><i/>Interactive portfolio</span><span>Try “projects” ↵</span></div>
  </section>;
}
