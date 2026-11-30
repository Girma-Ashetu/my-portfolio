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
  }, [paused]);
  const motes = [
    ['14%', '18%', '18px', '0s', '28s'],
    ['78%', '12%', '12px', '-9s', '34s'],
    ['64%', '72%', '16px', '-16s', '30s'],
    ['28%', '78%', '10px', '-6s', '36s'],
    ['88%', '46%', '8px', '-20s', '32s'],
    ['42%', '36%', '14px', '-12s', '40s'],
  ];
  return <>
    <div ref={scene} className={'orbit-ambient' + (paused || hidden ? ' is-paused' : '')} aria-hidden="true">
      <div className="orbit-layer orbit-layer-far">
        <div className="orbit-aurora-veil" />
        <div className="orbit-aura aura-one" />
        <div className="orbit-aura aura-two" />
        <div className="orbit-aura aura-three" />
      </div>
      <div className="orbit-layer orbit-layer-mid">
        <div className="orbit-halo"><span /><span /></div>
        <div className="orbit-silk" aria-hidden="true">
          <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id="silk-light" x1="0" y1="200" x2="1600" y2="700" gradientUnits="userSpaceOnUse">
                <stop offset="0" stopColor="#f0d2b0" stopOpacity="0" />
                <stop offset=".35" stopColor="#f0d2b0" stopOpacity=".7" />
                <stop offset=".7" stopColor="#8fd0c4" stopOpacity=".45" />
                <stop offset="1" stopColor="#8fd0c4" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d="M-80 620C220 180 420 860 820 460S1280 40 1700 280" fill="none" stroke="url(#silk-light)" strokeWidth="1.4" />
            <path d="M-80 690C260 250 460 920 860 520S1320 110 1700 350" fill="none" stroke="url(#silk-light)" strokeWidth=".6" opacity=".6" />
          </svg>
        </div>
      </div>
      <div className="orbit-layer orbit-layer-near">
        {motes.map(([x, y, size, delay, duration]) => <i key={x + y} className="orbit-mote" style={{ '--x': x, '--y': y, '--size': size, '--delay': delay, '--duration': duration }} />)}
      </div>
      <div className="orbit-wash" />
    </div>
    <button type="button" className="orbit-motion-toggle" aria-pressed={paused} onClick={() => setPaused(!paused)} aria-label={paused ? 'Resume background animation' : 'Pause background animation'}><span aria-hidden="true">{paused ? '▷' : 'Ⅱ'}</span><span>{paused ? 'Motion paused' : 'Pause motion'}</span></button>
  </>;
}
