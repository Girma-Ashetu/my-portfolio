import { useEffect, useRef, useState } from 'react';
export default function AmbientBackground() {
  const [paused,setPaused] = useState(false);
  const [hidden,setHidden] = useState(document.hidden);
  const scene = useRef(null);
  useEffect(() => {
    const visibility = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', visibility);
    return () => document.removeEventListener('visibilitychange', visibility);
  }, []);
  useEffect(() => {
    const media = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    let frame = 0;
    const reset = () => { scene.current?.style.setProperty('--pointer-x','0px'); scene.current?.style.setProperty('--pointer-y','0px'); };
    const move = event => {
      if (!media.matches || paused || document.hidden || frame) return;
      const x = (event.clientX / window.innerWidth - .5) * 34;
      const y = (event.clientY / window.innerHeight - .5) * 26;
      frame = requestAnimationFrame(() => {
        scene.current?.style.setProperty('--pointer-x', `${x}px`);
        scene.current?.style.setProperty('--pointer-y', `${y}px`);
        frame = 0;
      });
    };
    window.addEventListener('pointermove',move,{passive:true});
    document.documentElement.addEventListener('pointerleave',reset);
    media.addEventListener('change',reset);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('pointermove',move); document.documentElement.removeEventListener('pointerleave',reset); media.removeEventListener('change',reset); };
  }, [paused]);
  return <><div ref={scene} className={'orbit-ambient'+(paused || hidden?' is-paused':'')} aria-hidden="true"><div className="orbit-cinematic-field"><div className="orbit-aurora-veil"/><div className="orbit-halo"><span/><span/></div></div><div className="orbit-dot-field"/><div className="orbit-aura aura-one"/><div className="orbit-aura aura-two"/><div className="orbit-aura aura-three"/><div className="orbit-ribbons"><svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" fill="none"><defs><linearGradient id="ambient-ribbon" x1="0" y1="0" x2="1600" y2="1000" gradientUnits="userSpaceOnUse"><stop stopColor="#dfc09a" stopOpacity="0"/><stop offset=".35" stopColor="#dfc09a" stopOpacity=".6"/><stop offset=".7" stopColor="#70b9b0" stopOpacity=".45"/><stop offset="1" stopColor="#70b9b0" stopOpacity="0"/></linearGradient></defs>{[0,1,2,3].map(i=><path key={i} className={'orbit-flow flow-'+i} transform={`translate(0 ${i*26})`} d="M-200 660C170 200 360 940 770 520S1210 10 1800 340" stroke="url(#ambient-ribbon)" strokeWidth={i===0?'1.5':'.7'}/>)}</svg></div><div className="orbit-orb orb-one"/><div className="orbit-orb orb-two"/><div className="orbit-ring ring-one"/><div className="orbit-ring ring-two"/>{Array.from({length:18},(_,i)=><i className="orbit-spark" key={i} style={{'--x':`${(i*37+9)%100}%`,'--y':`${(i*23+13)%100}%`,'--delay':`${i*-2}s`,'--duration':`${18+i%5*3}s`}}/>)}</div><button type="button" className="orbit-motion-toggle" aria-pressed={paused} onClick={()=>setPaused(!paused)} aria-label={paused?'Resume background animation':'Pause background animation'}><span aria-hidden="true">{paused?'▷':'Ⅱ'}</span><span>{paused?'Motion paused':'Pause motion'}</span></button></>;
}
