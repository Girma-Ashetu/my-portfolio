import { useState } from 'react';
export default function AmbientBackground() {
  const [paused,setPaused] = useState(false);
  return <><div className={'orbit-ambient'+(paused?' is-paused':'')} aria-hidden="true"><div className="orbit-dot-field"/><div className="orbit-aura aura-one"/><div className="orbit-aura aura-two"/><div className="orbit-ring ring-one"/><div className="orbit-ring ring-two"/>{Array.from({length:12},(_,i)=><i className="orbit-spark" key={i} style={{'--x':`${(i*37+9)%100}%`,'--y':`${(i*23+13)%100}%`,'--delay':`${i*-2}s`,'--duration':`${18+i%5*3}s`}}/>)}</div><button type="button" className="orbit-motion-toggle" aria-pressed={paused} onClick={()=>setPaused(!paused)} aria-label={paused?'Resume background animation':'Pause background animation'}><span aria-hidden="true">{paused?'▷':'Ⅱ'}</span><span>{paused?'Motion paused':'Pause motion'}</span></button></>;
}
