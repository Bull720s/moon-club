import { useEffect, useRef, useState } from "react";
import { Play, Pause, Maximize2, Minimize2, RotateCcw, RotateCw, Expand, X } from "lucide-react";

const SPEEDS = [0.5, 0.75, 1, 1.5, 2];
const t = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

type Props = { src?: string | null; imgs?: string[]; title?: string; autoPlay?: boolean; fill?: boolean };

export default function Player({ src, imgs, title, autoPlay = true, fill }: Props) {
  const v = useRef<HTMLVideoElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(autoPlay);
  const [speed, setSpeed] = useState(1);
  const [big, setBig] = useState(false);
  const [full, setFull] = useState(false);
  const [cur, setCur] = useState(0);
  const [dur, setDur] = useState(0);
  const [frame, setFrame] = useState(0);
  const [menu, setMenu] = useState(false);

  useEffect(() => { if (v.current) v.current.playbackRate = speed; }, [speed, src]);
  useEffect(() => { const el = v.current; if (!el) return; if (playing) el.play().catch(() => setPlaying(false)); else el.pause(); }, [playing, src]);
  useEffect(() => {
    if (src || !imgs || imgs.length < 2 || !playing) return;
    const i = setInterval(() => setFrame(f => (f + 1) % imgs.length), 900 / speed);
    return () => clearInterval(i);
  }, [src, imgs, playing, speed]);
  useEffect(() => { const h = () => { if (!document.fullscreenElement) setFull(f => (f ? false : f)); }; document.addEventListener("fullscreenchange", h); return () => document.removeEventListener("fullscreenchange", h); }, []);

  const toggleFull = () => {
    if (full) { setFull(false); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); return; }
    setFull(true); box.current?.requestFullscreen?.().catch(() => {});
  };
  const seek = (d: number) => { if (v.current) v.current.currentTime = Math.max(0, Math.min(dur, v.current.currentTime + d)); };

  const cls = "pl" + (full ? " full" : big || fill ? " big" : " small");
  return (
    <div ref={box} className={cls}>
      <div className="pl-media" onClick={() => setPlaying(p => !p)}>
        {src ? <video ref={v} src={src} playsInline loop muted={false} onTimeUpdate={e => setCur(e.currentTarget.currentTime)} onLoadedMetadata={e => setDur(e.currentTarget.duration)} />
          : <div className="pl-img">{(imgs || []).map((u, i) => <img key={u} src={u} alt={title} style={{ opacity: i === frame ? 1 : 0 }} />)}</div>}
        {!playing && <div className="pl-big"><Play size={44} fill="#fff" /></div>}
      </div>
      {full && <button className="pl-x" onClick={toggleFull} aria-label="cerrar"><X size={22} /></button>}
      <div className="pl-bar">
        {src && <input type="range" min={0} max={dur || 1} step={0.1} value={cur} onChange={e => { if (v.current) v.current.currentTime = +e.target.value; }} />}
        <div className="pl-row">
          <button onClick={() => setPlaying(p => !p)} aria-label="play">{playing ? <Pause size={20} /> : <Play size={20} />}</button>
          {src && <><button onClick={() => seek(-10)} aria-label="atrás 10"><RotateCcw size={18} /></button><button onClick={() => seek(10)} aria-label="adelantar 10"><RotateCw size={18} /></button><span className="pl-t">{t(cur)} / {t(dur)}</span></>}
          {!src && <span className="pl-t">Animación del ejercicio</span>}
          <div className="sp" />
          <div style={{ position: "relative" }}>
            <button className="pl-sp" onClick={() => setMenu(m => !m)}>{speed}x</button>
            {menu && <div className="pl-menu">{SPEEDS.map(x => <button key={x} className={x === speed ? "on" : ""} onClick={() => { setSpeed(x); setMenu(false); }}>{x}x</button>)}</div>}
          </div>
          {!full && !fill && <button onClick={() => setBig(b => !b)} aria-label="tamaño">{big ? <Minimize2 size={18} /> : <Maximize2 size={18} />}</button>}
          <button onClick={toggleFull} aria-label="pantalla completa"><Expand size={18} /></button>
        </div>
      </div>
    </div>
  );
}
