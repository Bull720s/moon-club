import { useEffect, useMemo, useRef, useState } from "react";
import { Camera, X, ExternalLink, FileText } from "lucide-react";
import { useStore, set, uid, IMG, MUSCLES, type Ex, type Sess, type State } from "./store";
import { useT } from "./i18n";
import { getBlobUrl } from "./blobs";
import Player from "./Player";
import { nameEs } from "./entrenoData";
import { PASTEL, PV, num, volume, dayKey, weekStreak } from "./util";
import Achievements, { AchievementsCard, achTotals } from "./Achievements";
import gymReal from "../img/gym-1.jpg";

// Solo la primera letra en mayúscula: "Diciembre de 2026", no "Diciembre De 2026".
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Reproductor de un ejercicio: usa el video del coach si existe, si no la animación gratuita. */
export function ExPlayer({ ex, fill }: { ex: Ex; fill?: boolean }) {
  const s = useStore();
  const key = s.exVideos[ex.id];
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => { let u: string | null = null; if (key) getBlobUrl(key).then(x => { u = x; setUrl(x); }); else setUrl(null); return () => { if (u) URL.revokeObjectURL(u); }; }, [key]);
  return <Player src={url} imgs={ex.imgs.map(i => IMG + i)} title={nameEs(ex.id, ex.n)} fill={fill} />;
}

/** Feed vertical estilo TikTok con los ejercicios del día. */
export function Feed({ items, onClose }: { items: { ex: Ex; info: string }[]; onClose: () => void }) {
  return <div className="feed"><button className="close" onClick={onClose} aria-label="cerrar"><X size={22} /></button>
    {items.map(({ ex, info }) => <section key={ex.id}><ExPlayer ex={ex} fill /><div className="info"><b>{nameEs(ex.id, ex.n)}</b><span>{info}</span></div></section>)}</div>;
}

export function Resources() {
  const s = useStore(); const t = useT();
  const [open, setOpen] = useState<string | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const cur = s.resources.find(r => r.id === open);
  useEffect(() => { let u: string | null = null; setUrl(null); if (cur?.blobKey) getBlobUrl(cur.blobKey).then(x => { u = x; setUrl(x); }); return () => { if (u) URL.revokeObjectURL(u); }; }, [open]);
  if (!s.lib.enabled) return <div><h2 className="big">{t("Biblioteca")}</h2><div className="card muted" style={{ marginTop: 12 }}>Tu entrenador deshabilitó la biblioteca.</div></div>;
  const secs = [...new Set(s.resources.map(r => r.cat))];
  return <div><h2 className="big">{t("Biblioteca")}</h2><p className="muted" style={{ margin: "4px 0 6px" }}>Videos, guías, recetas y documentos de tu entrenador.</p>
    {s.resources.length === 0 && <div className="card muted" style={{ textAlign: "center" }}>Tu entrenador aún no sube recursos</div>}
    {secs.map(sec => <div key={sec} style={{ margin: "18px 0" }}><b style={{ fontSize: 18 }}>{sec} ›</b>
      <div className="hrow">{s.resources.filter(r => r.cat === sec).map((r, k) => <button key={r.id} className="rcard" onClick={() => setOpen(r.id)} style={r.cover ? { backgroundImage: "url(" + r.cover + ")" } : { background: PASTEL[k % 6], color: "#fff" }}><span>{r.title}</span></button>)}</div></div>)}
    {cur && <div className="modal" onClick={() => setOpen(null)}><div className="card" style={{ borderRadius: 26 }} onClick={e => e.stopPropagation()}>
      {cur.cover && <img src={cur.cover} style={{ width: "100%", height: 150, objectFit: "cover", borderRadius: 18, marginBottom: 12 }} />}
      <h2>{cur.title}</h2><div className="muted" style={{ fontSize: 12, marginBottom: 8 }}>{cur.cat}</div>
      {cur.desc && <p style={{ lineHeight: 1.6, fontSize: 15 }}>{cur.desc}</p>}
      {cur.type === "video" && url && <Player src={url} title={cur.title} autoPlay={false} />}
      {cur.type === "image" && url && <img src={url} style={{ width: "100%", borderRadius: 16 }} />}
      {cur.type === "pdf" && url && <a className="btn sm" href={url} target="_blank" rel="noreferrer"><FileText size={16} />Abrir PDF</a>}
      {cur.type === "link" && cur.url && <a className="btn sm" href={cur.url} target="_blank" rel="noreferrer"><ExternalLink size={16} />Abrir enlace</a>}
      <button className="btn ghost block" style={{ marginTop: 12 }} onClick={() => setOpen(null)}>Cerrar</button></div></div>}
  </div>;
}

function MetricChart({ list, fields }: { list: { id: string; date: string; vals: Record<string, string> }[]; fields: readonly (readonly [string, string, string])[] }) {
  const [k, setK] = useState("peso");
  const f = fields.find(x => x[0] === k)!;
  const pts = [...list].reverse().filter(m => m.vals[k]).map(m => ({ d: new Date(m.date), v: num(m.vals[k]) }));
  if (list.filter(m => m.vals.peso || m.vals.cintura).length === 0) return null;
  const W = 300, H = 120, pad = 14;
  const mn = Math.min(...pts.map(p => p.v)), mx = Math.max(...pts.map(p => p.v)), rg = mx - mn || 1;
  const xy = pts.map((p, i) => [pad + (pts.length === 1 ? (W - 2 * pad) / 2 : (i / (pts.length - 1)) * (W - 2 * pad)), H - pad - ((p.v - mn) / rg) * (H - 2 * pad)]);
  const line = xy.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
  const delta = pts.length > 1 ? pts[pts.length - 1].v - pts[0].v : 0;
  return <div className="card" style={{ borderRadius: 24, margin: "16px 0" }}>
    <div className="row" style={{ flexWrap: "wrap", gap: 6, marginBottom: 8 }}>{fields.map(x => <button key={x[0]} className={"chip" + (k === x[0] ? " on" : "")} onClick={() => setK(x[0])}>{x[1].split(" ")[0]}</button>)}</div>
    {pts.length === 0 ? <div className="muted" style={{ padding: "18px 0" }}>Aún no hay registros de {f[1].toLowerCase()}.</div> : <>
      <div className="row" style={{ alignItems: "baseline", gap: 10 }}><b style={{ fontSize: 30 }}>{pts[pts.length - 1].v}<small style={{ fontSize: 14 }}> {f[2]}</small></b>{pts.length > 1 && <span style={{ fontWeight: 700, color: delta === 0 ? "var(--mut)" : (k === "peso" || k === "cintura" ? (delta < 0 ? "#e8a33d" : "#dec28f") : delta > 0 ? "#e8a33d" : "#dec28f") }}>{delta > 0 ? "+" : ""}{Math.round(delta * 10) / 10} {f[2]} desde el primero</span>}</div>
      <svg viewBox={`0 0 ${W} ${H}`} className="mchart" preserveAspectRatio="none"><defs><linearGradient id="mg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e8a33d" stopOpacity=".35" /><stop offset="1" stopColor="#e8a33d" stopOpacity="0" /></linearGradient></defs>
        {xy.length > 1 && <path d={line + ` L${xy[xy.length - 1][0]} ${H} L${xy[0][0]} ${H} Z`} fill="url(#mg)" />}
        <path d={line} fill="none" stroke="#e8a33d" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" style={{ filter: "drop-shadow(0 0 4px rgba(232,163,61,.55))" }} />
        {xy.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={i === xy.length - 1 ? 4.5 : 2.8} fill="#e8a33d" />)}</svg>
      <div className="row muted" style={{ fontSize: 11, justifyContent: "space-between" }}><span>{pts[0].d.toLocaleDateString("es-MX", { day: "numeric", month: "short" })}</span><span>{pts[pts.length - 1].d.toLocaleDateString("es-MX", { day: "numeric", month: "short" })}</span></div></>}
  </div>;
}

export function Metrics({ userId }: { userId: string }) {
  const s = useStore();
  const list = s.metrics[userId] || [];
  const [v, setV] = useState<Record<string, string>>({});
  const fields = [["peso", "Peso corporal", "kg"], ["brazo", "Brazo contraído", "cm"], ["pecho", "Pecho", "cm"], ["cintura", "Cintura", "cm"], ["cadera", "Cadera", "cm"], ["muslo", "Muslo", "cm"]] as const;
  const save = () => { const vals = Object.fromEntries(Object.entries(v).filter(([, x]) => x.trim())); if (!Object.keys(vals).length) return; set(st => ({ metrics: { ...st.metrics, [userId]: [{ id: uid(), date: new Date().toISOString(), vals }, ...(st.metrics[userId] || [])] } })); setV({}); };
  const last = (k: string) => list.find(m => m.vals[k])?.vals[k];
  return <div><h2 className="big">Métricas corporales</h2>
    <div className="grid" style={{ gridTemplateColumns: "1fr 1fr", margin: "14px 0" }}>{fields.map(([k, l, u], i) => <label key={k} className="card" style={{ background: PV[i % 6], border: 0, borderRadius: 22 }}><span style={{ fontSize: 12 }} className="muted">{l}</span><div className="row"><input className="input lg" style={{ padding: 10, fontSize: 20, fontWeight: 800 }} inputMode="decimal" placeholder={last(k) || "0"} value={v[k] || ""} onChange={e => setV({ ...v, [k]: e.target.value })} /><span>{u}</span></div></label>)}</div>
    <button className="btn lg block" onClick={save}>Guardar medidas</button>
    <MetricChart list={list} fields={fields} />
    <h3 className="big" style={{ fontSize: 19, margin: "22px 0 10px" }}>Historial</h3>
    {list.map(m => <div key={m.id} className="card" style={{ marginBottom: 10, borderRadius: 22 }}><b>{new Date(m.date).toLocaleDateString("es-MX", { day: "numeric", month: "long" })}</b><div className="muted" style={{ marginTop: 4, fontSize: 14 }}>{fields.filter(([k]) => m.vals[k]).map(([k, l, u]) => `${l}: ${m.vals[k]} ${u}`).join(" · ")}</div></div>)}
  </div>;
}

function Cal({ hist, onBack }: { hist: State["history"][string]; onBack: () => void }) {
  const [m, setM] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); });
  const [sel, setSel] = useState<string | null>(null);
  const by: Record<string, typeof hist> = {};
  hist.forEach(h => { const k = new Date(h.date).toDateString(); (by[k] = by[k] || []).push(h); });
  const first = (m.getDay() + 6) % 7; const n = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
  const cells = [...Array(first).fill(null), ...Array.from({ length: n }, (_, i) => new Date(m.getFullYear(), m.getMonth(), i + 1))];
  const list = sel ? by[sel] || [] : [];
  return <div>
    <button className="backb" onClick={onBack}>‹ Atrás</button>
    <div className="row" style={{ margin: "12px 0" }}><button className="calnav" onClick={() => setM(new Date(m.getFullYear(), m.getMonth() - 1, 1))} aria-label="mes anterior">‹</button><b className="sp" style={{ textAlign: "center", fontSize: 18 }}>{cap(m.toLocaleDateString("es-MX", { month: "long", year: "numeric" }))}</b><button className="calnav" onClick={() => setM(new Date(m.getFullYear(), m.getMonth() + 1, 1))} aria-label="mes siguiente">›</button></div>
    <div className="calg">{["L", "M", "M", "J", "V", "S", "D"].map((d, i) => <span key={i} className="calh">{d}</span>)}{cells.map((d, i) => d ? <button key={i} className={"cald" + (by[d.toDateString()] ? " has" : "") + (sel === d.toDateString() ? " sel" : "") + (d.toDateString() === new Date().toDateString() ? " today" : "")} onClick={() => setSel(d.toDateString())}>{d.getDate()}</button> : <span key={i} />)}</div>
    {sel && <div style={{ marginTop: 16 }}>{list.length === 0 ? <div className="card muted" style={{ borderRadius: 18, textAlign: "center" }}>Sin entreno ese día</div> : list.map(h => <div key={h.id} className="card" style={{ borderRadius: 18, marginBottom: 8 }}><b>{h.name}</b><div className="muted" style={{ fontSize: 13, marginTop: 2 }}>{h.minutes} min · {Object.values(h.sets).flat().filter(r => r.done).length} series</div></div>)}</div>}
  </div>;
}

export function Progress({ s, userId, exs, goal }: { s: State; userId: string; exs: Ex[]; goal: number }) {
  const hist = s.history[userId] || [];
  const [lb, setLb] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [side, setSide] = useState("Frontal");
  const [cal, setCal] = useState(false);
  const [ach, setAch] = useState(false);
  const [openG, setOpenG] = useState<string | null>(null);
  const f = useRef<HTMLInputElement>(null);
  const k = lb ? 2.20462 : 1; const unit = lb ? "lb" : "kg";
  const stats = useMemo(() => {
    const m = new Map<string, { id: string; best: number; last: number; pts: number[] }>();
    [...hist].reverse().forEach(h => Object.entries(h.sets).forEach(([id, rows]) => {
      const w = Math.max(0, ...rows.filter(r => r.done).map(r => num(r.w))); if (!w) return;
      const e = m.get(id) || { id, best: 0, last: 0, pts: [] }; e.best = Math.max(e.best, w); e.last = w; e.pts.push(w); m.set(id, e);
    }));
    return [...m.values()].sort((a, b) => b.pts.length - a.pts.length);
  }, [hist]);
  const recGroups = useMemo(() => { const m = new Map<string, typeof stats>(); stats.forEach(x => { const g = MUSCLES[exs.find(e => e.id === x.id)?.tg || ""] || "Otros"; m.set(g, [...(m.get(g) || []), x]); }); return [...m.entries()].sort((a, b) => b[1].length - a[1].length); }, [stats, exs]);
  const vol = hist.reduce((a, h) => a + volume(h), 0);
  const mins = hist.reduce((a, h) => a + h.minutes, 0);
  const streak = weekStreak(hist, goal);
  // recuento anual: 53 semanas x 7 dias
  const days = useMemo(() => { const c = new Map<string, number>(); hist.forEach(h => c.set(dayKey(h.date), (c.get(dayKey(h.date)) || 0) + 1)); const end = new Date(); end.setHours(0, 0, 0, 0); const start = new Date(end); start.setDate(start.getDate() - 7 * 52 - ((end.getDay() + 6) % 7)); const cells: number[] = []; for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) cells.push(c.get(dayKey(d)) || 0); return cells; }, [hist]);
  const groups = useMemo(() => { const m = new Map<string, number>(); hist.forEach(h => Object.entries(h.sets).forEach(([id, rows]) => { const ex = exs.find(e => e.id === id); const g = MUSCLES[ex?.tg || ""] || "Otros"; const v = rows.filter(r => r.done).reduce((a, r) => a + num(r.w) * num(r.r), 0); m.set(g, (m.get(g) || 0) + v); })); return [...m.entries()].sort((a, b) => b[1] - a[1]); }, [hist, exs]);
  const photos = s.photos.filter(p => p.side === side);
  const add = (file?: File) => { if (!file) return; const r = new FileReader(); r.onload = () => set(st => ({ photos: [{ id: uid(), date: new Date().toLocaleDateString("es-MX", { month: "short", day: "numeric" }), side, src: String(r.result) }, ...st.photos] })); r.readAsDataURL(file); };
  const t = useT();
  if (cal) return <Cal hist={hist} onBack={() => setCal(false)} />;
  if (ach) return <Achievements s={s} userId={userId} exs={exs} goal={goal} onBack={() => setAch(false)} />;
  const at = achTotals(s, userId, exs, goal);
  return <div><h2 className="big">{t("Progreso")}</h2>
    <div className="rs-card" style={{ margin: "12px 0" }}><b className="rs-t">Racha semanal</b><div className="rs-n" style={{ color: "#e8a33d" }}>{streak}<em>{streak === 1 ? "semana" : "semanas"}</em></div><small>Meta: {goal} entrenos por semana</small></div>
    <div className="rs-three">
      <div className="rs-card"><b className="rs-t">Sesiones</b><div className="rs-n" style={{ color: "#e8a33d" }}>{hist.length}</div></div>
      <div className="rs-card"><b className="rs-t">Horas</b><div className="rs-n" style={{ color: "#dec28f" }}>{Math.round(mins / 60)}</div></div>
      <div className="rs-card"><b className="rs-t">Toneladas</b><div className="rs-n" style={{ color: "#f5efe5" }}>{Math.round((vol * k) / 1000)}</div><small>{unit}</small></div></div>
    <div className="rs-card rs-unit"><b className="rs-t">Unidad</b><div className="seg2"><button className={!lb ? "on" : ""} onClick={() => setLb(false)}>Kg</button><button className={lb ? "on" : ""} onClick={() => setLb(true)}>Lb</button></div></div>
    <AchievementsCard onOpen={() => setAch(true)} total={at.total} max={at.max} />
    <h3 className="big" style={{ fontSize: 19, margin: "16px 0 10px" }}>Recuento anual</h3>
    <div className="card" role="button" tabIndex={0} onClick={() => setCal(true)} onKeyDown={e => e.key === "Enter" && setCal(true)} ref={el => { if (el) el.scrollLeft = el.scrollWidth; }} style={{ borderRadius: 22, overflowX: "auto", cursor: "pointer" }}><div className="heat">{days.map((c, i) => <i key={i} className={"h" + Math.min(c, 2)} />)}</div></div>
    <div className="muted" style={{ fontSize: 12, marginTop: 6 }}>Toca para abrir el calendario</div>
    <h3 className="big" style={{ fontSize: 19, margin: "22px 0 10px" }}>Volumen por grupo muscular</h3>
    <div className="card" style={{ borderRadius: 22 }}>{groups.map(([g, v]) => <div key={g} style={{ marginBottom: 10 }}><div className="row" style={{ fontSize: 13 }}><span className="sp">{g}</span><b>{Math.round(v * k / 1000 * 10) / 10} t</b></div><div className="bar" style={{ marginTop: 4 }}><i style={{ width: (v / (groups[0]?.[1] || 1)) * 100 + "%", background: "var(--lime-d)" }} /></div></div>)}</div>
    <h3 className="big" style={{ fontSize: 19, margin: "22px 0 10px" }}>Récords por grupo muscular</h3>
    {stats.length === 0 && <div className="card muted" style={{ textAlign: "center" }}>Aún no hay entrenos registrados</div>}
    {recGroups.map(([g, items]) => <section key={g} className="rgrp">
      <button className="rgh" aria-expanded={openG === g} onClick={() => setOpenG(openG === g ? null : g)}><b>{g}</b><span className="muted">{items.length} {items.length === 1 ? "ejercicio" : "ejercicios"}</span><i className={"rchev" + (openG === g ? " up" : "")} /></button>
      {openG === g && <div className="rbody">{items.map(x => { const ex = exs.find(e => e.id === x.id); const mx = Math.max(...x.pts, 1); return (
        <button key={x.id} className="rrow" onClick={() => setOpen(open === x.id ? null : x.id)}>
          <div className="row"><span className="sp">{nameEs(x.id, ex?.n || x.id)}</span><b>{Math.round(x.best * k * 10) / 10} {unit}</b></div>
          {open === x.id && <><div className="spark sm">{x.pts.slice(-12).map((p, j) => <i key={j} style={{ height: `${Math.max(10, (p / mx) * 100)}%` }} />)}</div>
            <div className="muted" style={{ fontSize: 12, marginTop: 6 }}>Último {Math.round(x.last * k * 10) / 10} {unit} · {x.pts.length} sesiones</div></>}
        </button>); })}</div>}
    </section>)}
    <h3 className="big" style={{ fontSize: 19, margin: "22px 0 10px" }}>Fotos de progreso</h3>
    <div className="chips" style={{ marginBottom: 10 }}>{["Frontal", "Izquierda", "Derecha", "Trasera"].map(x => <button key={x} className={"chip" + (x === side ? " on" : "")} onClick={() => setSide(x)}>{x}</button>)}</div>
    {photos.length === 0 ? <div className="card muted" style={{ textAlign: "center" }}>Sin fotos de esta vista</div> : <div className="row" style={{ gap: 6 }}>{photos.slice(0, 2).reverse().map(p => <div key={p.id} style={{ flex: 1, position: "relative" }}><img src={p.src} style={{ width: "100%", height: 240, objectFit: "cover", borderRadius: 20 }} /><span className="tag" style={{ position: "absolute", bottom: 8, left: 8, background: "#fff" }}>{p.date}</span></div>)}</div>}
    <input ref={f} type="file" accept="image/*" hidden onChange={e => add(e.target.files?.[0])} />
    <button className="btn dark lg block" style={{ marginTop: 12 }} onClick={() => f.current?.click()}><Camera size={20} />Subir foto de {side.toLowerCase()}</button>
  </div>;
}

/** Imagen para redes: foto + estadísticas del entrenamiento. */
export async function shareCard(sess: Sess, coach: string, prs: string[]) {
  const c = document.createElement("canvas"); c.width = 1080; c.height = 1350; const g = c.getContext("2d")!;
  const img = new Image(); img.crossOrigin = "anonymous"; img.src = gymReal;
  await new Promise(r => { img.onload = r; img.onerror = r; });
  g.fillStyle = "#0a0a0a"; g.fillRect(0, 0, 1080, 1350);
  if (img.width) { const sc = Math.max(1080 / img.width, 1350 / img.height); g.drawImage(img, (1080 - img.width * sc) / 2, (1350 - img.height * sc) / 2, img.width * sc, img.height * sc); }
  const gr = g.createLinearGradient(0, 500, 0, 1350); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,.88)"); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1350);
  g.fillStyle = "#e8a33d"; g.fillRect(70, 90, 70, 70); g.fillStyle = "#171208"; g.font = "800 48px sans-serif"; g.fillText("M", 86, 142);
  g.fillStyle = "#fff"; g.font = "800 44px sans-serif"; g.fillText("Moon Wellness Club", 160, 140);
  g.font = "800 96px sans-serif"; g.fillText(sess.name, 70, 900);
  g.fillStyle = "#e8a33d"; g.font = "700 40px sans-serif"; g.fillText(new Date(sess.date).toLocaleDateString("es-MX", { day: "numeric", month: "long", year: "numeric" }), 70, 960);
  const vol = Math.round(volume(sess)); const sets = Object.values(sess.sets).flat().filter(r => r.done).length;
  [[vol.toLocaleString(), "kg de volumen"], [String(sets), "series"], [`${sess.minutes}`, "minutos"]].forEach(([a, b], i) => { g.fillStyle = "#fff"; g.font = "800 84px sans-serif"; g.fillText(a, 70 + i * 330, 1120); g.fillStyle = "rgba(255,255,255,.7)"; g.font = "500 34px sans-serif"; g.fillText(b, 70 + i * 330, 1170); });
  if (prs.length) { g.fillStyle = "#e8a33d"; g.font = "700 36px sans-serif"; g.fillText(`${prs.length} récord${prs.length > 1 ? "s" : ""} nuevo${prs.length > 1 ? "s" : ""}`, 70, 1250); }
  g.fillStyle = "rgba(255,255,255,.6)"; g.font = "500 30px sans-serif"; g.fillText("Coach: " + coach, 70, 1300);
  const blob: Blob | null = await new Promise(r => c.toBlob(r, "image/png"));
  if (!blob) return;
  const file = new File([blob], "entrenamiento.png", { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], text: `Terminé ${sess.name} con Moon Wellness Club` }).catch(() => {}); return; }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "entrenamiento.png"; a.click();
}
