import './ambient-refinement.css';
import { useEffect, useRef, useState } from 'react';
export default function AmbientBackground() {
  const [paused, setPaused] = useState(false);
  const [hidden, setHidden] = useState(document.hidden);
  const scene = useRef(null);
  useEffect(() => {
    const visibility = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', visibility);
    return () => document.removeEventListener('visibilitychange', visibility);
  }, []);
  useEffect(() => {
    const media = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    if (paused || hidden) {
      scene.current?.style.setProperty('--pointer-x', '0px');
      scene.current?.style.setProperty('--pointer-y', '0px');
      return;
    }
    let frame = 0;
    const reset = () => { scene.current?.style.setProperty('--pointer-x', '0px'); scene.current?.style.setProperty('--pointer-y', '0px'); };
    const move = event => {
      if (!media.matches || paused || document.hidden || frame) return;
      const x = (event.clientX / window.innerWidth - .5) * 18;
      const y = (event.clientY / window.innerHeight - .5) * 14;
      frame = requestAnimationFrame(() => {
        scene.current?.style.setProperty('--pointer-x', `${x}px`);
        scene.current?.style.setProperty('--pointer-y', `${y}px`);
        frame = 0;
      });
    };
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', reset);
    media.addEventListener('change', reset);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', reset); media.removeEventListener('change', reset); };
  }, [paused, hidden]);
  return <>
    <div ref={scene} className={'orbit-ambient' + (paused || hidden ? ' is-paused' : '')} aria-hidden="true">
      <div className="orbit-cinematic-field">
        <div className="orbit-aurora-veil" />
        <div className="orbit-halo"><span /></div>
        <div className="orbit-orb orb-one" />
        <div className="orbit-orb orb-two" />
      </div>
      <div className="orbit-wash" />
    </div>
    <button type="button" className="orbit-motion-toggle" aria-pressed={paused} onClick={() => setPaused(!paused)} aria-label={paused ? 'Resume background animation' : 'Pause background animation'}><span aria-hidden="true">{paused ? '▷' : 'Ⅱ'}</span><span>{paused ? 'Motion paused' : 'Pause motion'}</span></button>
  </>;
}
