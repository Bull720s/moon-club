import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { Home, Users, Plus as PlusI, Search as SearchI, CalendarDays, PieChart, Timer, StickyNote, Download, Upload, MessageCircle, User, ChevronLeft, ChevronRight, Play, Check, Minus, Plus, Share2, Flame, Film, BookOpen, Ruler, Bell, Dumbbell, Utensils, History, PlayCircle, Moon } from "lucide-react";
import { useStore, useAuthReady, set, useEx, MUSCLES, BODY, EQUIP, uid, me, lastRow, logoutAsync, syncWorkoutDraft, syncWorkoutSession, syncFoodLog, type Ex, type RxEx, type SetRow, type Sess, IMG, type Recipe, type Prefs, type FoodDay } from "./store";
import { Community, Chat } from "./Social";
import ExLibrary from "./Library";
import Resumen, { NutriSummary } from "./Resumen";
import { Insights, WeeklyChart, MonthCal } from "./Insights";
import Luna from "./Luna";
import Splash from "./Splash";
import { WaterCard, HistoryCard, PhotoAI } from "./NutriExtras";
import { useAchCelebration } from "./Achievements";
import { nameEs, cueFor, ytUrl, REGION } from "./entrenoData";
import { useT, usePrefs } from "./i18n";
import { ExPlayer, Feed, Resources, Metrics, Progress, shareCard } from "./Stats";
import logoFases from "../img/logo-fases.png";
import logoFull from "../img/logo-full.png";
import { getLunaPhase } from "./services/moonSchema";
const MUS_ES: Record<string, string> = { chest: "Pecho", shoulders: "Hombros", biceps: "Bíceps", triceps: "Tríceps", lats: "Dorsales", traps: "Trapecio", lowback: "Lumbar", abs: "Abdomen", quads: "Cuádriceps", hams: "Isquiotibiales", glutes: "Glúteos", calves: "Pantorrillas" };
import { PV, fmt, num, mondayOf, volume, dayKey } from "./util";

const DOW = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

type Scr = { t: "lib"; mode: "browse" | "add" } | { t: "stats" } | { t: "cal" } | { t: "hist" } | { t: "recipe"; r: Recipe } | { t: "ann" } | { t: "res" } | { t: "metrics" } | { t: "day"; i: number } | { t: "log"; i: number; k: number } | { t: "ex"; ex: Ex; rx: RxEx; from?: number } | { t: "nutri" } | { t: "done"; sess: Sess; prs: string[] } | null;

function BigStep({ label, value, onChange, step, unit, ph }: { label: string; value: string; onChange: (v: string) => void; step: number; unit: string; ph?: string }) {
  const bump = (d: number) => onChange(String(Math.max(0, Math.round((num(value || ph || "0") + d) * 100) / 100)));
  return (
    <div className="bst"><small className="bl">{label}</small>
      <div className="bm"><button onClick={() => bump(-step)} aria-label="menos"><Minus size={22} /></button>
        <label><input inputMode="decimal" value={value} placeholder={ph || "0"} onChange={e => onChange(e.target.value)} /><small>{unit}</small></label>
        <button onClick={() => bump(step)} aria-label="más"><Plus size={22} /></button></div></div>
  );
}

export default function Train() {
  const s = useStore();
  const authReady = useAuthReady();
  const exs = useEx();
  const user = me(s);
  const t = useT(); const pref = usePrefs();
  useEffect(() => { document.documentElement.dataset.theme = pref.dark ? "dark" : "light"; return () => { document.documentElement.dataset.theme = "dark"; }; }, [pref.dark]);
  const [tab, setTab] = useState("hoy");
  const [scr, setScr] = useState<Scr>(null);
  const [rest, setRest] = useState<{ end: number } | null>(null);
  const [feed, setFeed] = useState<number | null>(null);
  const [selDay, setSelDay] = useState<number | null>(null);
  const [lbIn, setLbIn] = useState(() => localStorage.getItem("moon-unit") === "lb");
  const setUnit = (v: boolean) => { setLbIn(v); localStorage.setItem("moon-unit", v ? "lb" : "kg"); };
  const [selSet, setSelSet] = useState<Record<string, number>>({});
  const [xf, setXf] = useState({ name: "", kcal: "", p: "", c: "", f: "" });
  const [, tick] = useState(0);
  const draft = user ? s.drafts[user.id] : undefined;
  useEffect(() => { if (!draft && !rest) return; const i = setInterval(() => tick(x => x + 1), 500); return () => clearInterval(i); }, [!!draft, !!rest]);
  const [restOn, setRestOnS] = useState(() => localStorage.getItem("moon-rest") !== "off");
  const setRestOn = (v: boolean) => { setRestOnS(v); localStorage.setItem("moon-rest", v ? "on" : "off"); };
  // Estos valores se calculan ANTES del retorno temprano porque
  // useAchCelebration es un hook: si quedara debajo, al cerrar sesión React
  // veía menos hooks que en el render anterior y la app se quedaba en negro.
  const client = user ? s.clients.find(c => c.id === user.clientId) : undefined;
  const routine = s.routines.find(r => r.id === client?.routineId) || s.routines[0];
  const celebration = useAchCelebration(s, user?.id ?? "", exs, routine.days.length);
  if (!authReady) return <div className="shell"><div className="muted">Cargando...</div></div>;
  if (!user || user.role !== "client") return <Navigate to="/" replace />;

  const setPref = (p: Partial<Prefs>) => set(st => ({ prefs: { ...st.prefs, [user.id]: { ...pref, ...p } } }));
  const hist = s.history[user.id] || [];
  const byId = (id: string) => exs.find(e => e.id === id);
  const diet = (client && s.diets[client.id]) || s.nutrition;
  const fk = dayKey(new Date());
  const fd: FoodDay = (s.foodLog[user.id] || {})[fk] || { eaten: [], extras: [] };
  const setFd = (n: FoodDay) => { set(st => ({ foodLog: { ...st.foodLog, [user.id]: { ...(st.foodLog[user.id] || {}), [fk]: n } } })); syncFoodLog(user.id, fk, n); };
  const tot = { kcal: 0, p: 0, c: 0, f: 0 };
  diet.meals.forEach(m => (m.recipes || []).forEach(r => { if (fd.eaten.includes(m.name + "|" + r.name)) { tot.kcal += r.kcal; tot.p += r.p; tot.c += r.c; tot.f += r.f; } }));
  fd.extras.forEach(e => { tot.kcal += e.kcal; tot.p += e.p; tot.c += e.c; tot.f += e.f; });
  const now = Date.now();
  const elapsed = draft ? Math.floor((now - draft.start) / 1000) : 0;
  const restLeft = rest ? Math.max(0, Math.ceil((rest.end - now) / 1000)) : 0;
  const mon = mondayOf(new Date());
  const weekSess = hist.filter(h => new Date(h.date) >= mon);
  const lastDone = (i: number) => hist.find(h => h.dayIdx === i);
  const nextDayFn = (() => { const l = hist.find(h => h.dayIdx >= 0); return l ? (l.dayIdx + 1) % routine.days.length : 0; })();
  const nextDay = nextDayFn;
  const sel = selDay ?? nextDay;
  const dayOf = (i: number) => { const base = i >= 0 ? routine.days[i] : { name: "Entreno libre", title: "Entreno libre", exercises: [] as RxEx[] }; const extra = draft && draft.dayIdx === i ? draft.extra || [] : []; return extra.length ? { ...base, exercises: [...base.exercises, ...extra] } : base; };
  const startFree = () => { const d = { dayIdx: -1, start: Date.now(), sets: {}, extra: [] }; set(st => ({ drafts: { ...st.drafts, [user.id]: d } })); syncWorkoutDraft(user.id, d); setScr({ t: "lib", mode: "add" }); };
  const addEx = (e: Ex) => set(st => { const d = st.drafts[user.id]; if (!d) return {}; if (d.sets[e.id]) return {}; const rxn: RxEx = { exId: e.id, sets: 3, reps: "8-12", rir: "2", rest: 90 };
    const next = { ...d, extra: [...(d.extra || []), rxn], sets: { ...d.sets, [e.id]: Array.from({ length: 3 }, (_, k) => { const q = lastRow(st, user.id, e.id, k); return { w: q?.w || "", r: q?.r || "", done: false }; }) } };
    syncWorkoutDraft(user.id, next);
    return { drafts: { ...st.drafts, [user.id]: next } }; });
  const addSet = (exId: string) => set(st => { const d = st.drafts[user.id]; if (!d) return {}; const rows = d.sets[exId] || []; const l = rows[rows.length - 1]; const next = { ...d, sets: { ...d.sets, [exId]: [...rows, { w: l?.w || "", r: l?.r || "", done: false }] } }; syncWorkoutDraft(user.id, next); return { drafts: { ...st.drafts, [user.id]: next } }; });
  const delSet = (exId: string) => set(st => { const d = st.drafts[user.id]; if (!d) return {}; const rows = d.sets[exId] || []; if (rows.length <= 1) return {}; const next = { ...d, sets: { ...d.sets, [exId]: rows.slice(0, -1) } }; syncWorkoutDraft(user.id, next); return { drafts: { ...st.drafts, [user.id]: next } }; });
  const setNote = (exId: string, v: string) => set(st => { const d = st.drafts[user.id]; if (!d) return {}; const next = { ...d, notes: { ...(d.notes || {}), [exId]: v } }; syncWorkoutDraft(user.id, next); return { drafts: { ...st.drafts, [user.id]: next } }; });
  const shareFeed = (sess: Sess, prs: string[]) => { const items = Object.entries(sess.sets).filter(([, r]) => r.some(q => q.done)).slice(0, 3).map(([id, r]) => r.filter(q => q.done).length + " series " + nameEs(id, byId(id)?.n || id)); set(st => ({ posts: [{ id: uid(), who: user.name, kind: "comunidad", text: sess.name, likes: 0, ts: new Date().toISOString(), comments: [], stats: { time: sess.minutes + " min", vol: Math.round(volume(sess)), sets: Object.values(sess.sets).flat().filter(q => q.done).length, items, prs: prs.length } }, ...st.posts] })); setTab("comunidad"); setScr(null); };
  const exportData = () => { const blob = new Blob([JSON.stringify({ app: "moon", v: 1, history: hist, metrics: s.metrics[user.id] || [], customEx: s.customEx }, null, 1)], { type: "application/json" }); const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "moon-respaldo.json"; a.click(); };
  const importData = (f?: File) => { if (!f) return; const rd = new FileReader(); rd.onload = () => { try { const j = JSON.parse(String(rd.result)); if (!Array.isArray(j.history)) throw 0; set(st => { const cur = st.history[user.id] || []; const ids = new Set(cur.map(h => h.id)); const add = (j.history as Sess[]).filter(h => h && h.id && !ids.has(h.id)); return { history: { ...st.history, [user.id]: [...cur, ...add].sort((a, b) => +new Date(b.date) - +new Date(a.date)) } }; }); alert("Respaldo importado."); } catch { alert("Ese archivo no es un respaldo válido."); } }; rd.readAsText(f); };

  const startDay = (i: number) => {
    const sets: Record<string, SetRow[]> = {};
    routine.days[i].exercises.forEach(e => { sets[e.exId] = Array.from({ length: e.sets }, (_, k) => { const p = lastRow(s, user.id, e.exId, k); return { w: p?.w || "", r: p?.r || "", done: false }; }); });
    const next = { dayIdx: i, start: Date.now(), sets };
    set(st => ({ drafts: { ...st.drafts, [user.id]: next } }));
    syncWorkoutDraft(user.id, next);
    setScr({ t: "log", i, k: 0 });
  };
  const upd = (exId: string, k: number, p: Partial<SetRow>) => set(st => { const d = st.drafts[user.id]; if (!d) return {}; const next = { ...d, sets: { ...d.sets, [exId]: d.sets[exId].map((r, j) => (j === k ? { ...r, ...p } : r)) } }; syncWorkoutDraft(user.id, next); return { drafts: { ...st.drafts, [user.id]: next } }; });
  const finish = () => {
    if (!draft) return;
    const sess: Sess = { id: uid(), date: new Date().toISOString(), dayIdx: draft.dayIdx, name: dayOf(draft.dayIdx).name, sets: draft.sets, minutes: Math.max(1, Math.round(elapsed / 60)) };
    const prs: string[] = [];
    Object.entries(sess.sets).forEach(([id, rows]) => {
      const best = Math.max(0, ...rows.filter(r => r.done).map(r => num(r.w)));
      const before = Math.max(0, ...hist.flatMap(h => (h.sets[id] || []).filter(r => r.done).map(r => num(r.w))));
      if (best > before && before > 0) prs.push(byId(id)?.n || id);
    });
    set(st => { const d = { ...st.drafts }; delete d[user.id]; return { drafts: d, history: { ...st.history, [user.id]: [sess, ...(st.history[user.id] || [])] } }; });
    syncWorkoutSession(user.id, sess, routine.id);
    setRest(null); setScr({ t: "done", sess, prs });
  };
  const discard = () => { if (!confirm("¿Descartar este entrenamiento?")) return; set(st => { const d = { ...st.drafts }; delete d[user.id]; return { drafts: d }; }); syncWorkoutDraft(user.id, null); setRest(null); setScr(null); };

  const back = <button className="backb" onClick={() => setScr(null)}><ChevronLeft size={22} />{t("Atrás")}</button>;

  const renderDay = (i: number, deep: boolean) => {
    const day = dayOf(i); const running = draft?.dayIdx === i;
    const total = day.exercises.reduce((a, e) => a + e.sets, 0);
    const done = running ? Object.values(draft!.sets).flat().filter(r => r.done).length : 0;
    const pick = (k: number) => (deep ? setScr({ t: "day", i: k }) : setSelDay(k));
    const equip = [...new Set(day.exercises.map(r => EQUIP[byId(r.exId)?.eq || ""] || "").filter(Boolean))].slice(0, 5);
    const muscles = [...new Set(day.exercises.flatMap(r => REGION[byId(r.exId)?.tg || ""] || []))];
    return (
      <div className="entreno">
        {deep && <button className="backb" onClick={() => setScr(null)}><ChevronLeft size={22} />{t("Atrás")}</button>}
        <div className="ehead2"><span className="mono">Ciclo de {(routine.goal || "fuerza").toLowerCase()}</span><button className="ehist" onClick={() => setScr({ t: "hist" })}><History size={17} />Historial ({hist.length})</button></div>
        <div className="wk">{DOW.map((d, n) => { const dt = new Date(mon); dt.setDate(dt.getDate() + n); const did = weekSess.some(h => new Date(h.date).toDateString() === dt.toDateString()); const today = dt.toDateString() === new Date().toDateString(); return <div key={d} className={"wkd" + (today ? " today" : "")}><small>{d[0]}</small><b>{dt.getDate()}</b><i className={did ? "on" : ""} /></div>; })}</div>
        <div className="etabs" role="group" aria-label="Días de la rutina">{routine.days.map((d, k) => <button key={k} className={"etab" + (k === i ? " on" : "") + (weekSess.some(h => h.dayIdx === k) ? " dn" : "")} aria-pressed={k === i} onClick={() => pick(k)}>{d.name}</button>)}</div>
        <section className="ehero">
          <span className="mono">{day.name} · {running ? "en curso" : "hoy"}</span>
          <h2 className="edisp">{day.title || day.name}</h2>
          <p className="emuted">{day.exercises.length} ejercicios · {total} series planificadas{running ? ` · ${done}/${total} hechas` : ""}</p>
          {muscles.length > 0 && <div className="emus">{muscles.map(m => <span key={m}>{MUS_ES[m] || m}</span>)}</div>}
          {running && <><div className="pct"><div className="bar"><i style={{ width: `${(done / total) * 100}%` }} /></div><b>{Math.round((done / total) * 100)}%</b></div>
            <div className="hstats"><div><small>Duración</small><b>{fmt(elapsed)}</b></div><div><small>Volumen</small><b>{Math.round(Object.values(draft!.sets).flat().filter(r => r.done).reduce((a, r) => a + num(r.w) * num(r.r), 0))} kg</b></div><div><small>Calorías</small><b>{Math.round(elapsed / 60 * 6)}</b></div></div></>}
          {equip.length > 0 && <div className="emus eq"><span className="eql">Equipo</span>{equip.map(q => <span key={q}>{q}</span>)}</div>}
          {!running && <button className="ewhite" onClick={() => startDay(i)}><span>Empezar entreno</span><Play size={18} fill="#0a0a0a" /></button>}
        </section>
        <ol className="elist">{day.exercises.map((rx, k) => { const ex = byId(rx.exId); const nm = nameEs(rx.exId, ex?.n || rx.exId); const rows = running ? draft!.sets[rx.exId] : null; const open = () => ex && setScr({ t: "ex", ex, rx, from: i }); return (
          <li key={k} className={"erow" + (rows && rows.every(q => q.done) ? " fin" : "")}>
            <div className="ehead">
              <button className="ethumb" onClick={open} aria-label={"Ver " + nm}>{ex && <img src={IMG + ex.imgs[0]} alt="" loading="lazy" />}</button>
              <div className="etext" role="button" tabIndex={0} onClick={open} onKeyDown={e => e.key === "Enter" && open()}>
                <div className="etitle"><span className="eidx">{k + 1}</span><h3 className="ename">{nm}</h3></div>
                <p className="emeta"><span className="egreen">{rx.sets} × {rx.reps}</span> · descanso {rx.rest} s · te sobran {rx.rir}{rx.rpe ? " · RPE " + rx.rpe : ""}{rx.kind && rx.kind !== "normal" ? " · " + rx.kind : ""}</p>
                <p className="edesc">{cueFor(ex?.n || nm)}</p>
              </div>
              <a className="eplay" href={ytUrl(nm)} target="_blank" rel="noopener noreferrer" aria-label={"Ver video de " + nm} title="Ver video"><PlayCircle size={20} /></a>
            </div>
            {rows ? <button className="elog" onClick={() => setScr({ t: "log", i, k })}><span className="spills mini">{rows.map((q, n) => <i key={n} className={q.done ? "ok" : ""} />)}</span><span className="sp" /><b>{rows.filter(q => q.done).length}/{rows.length}</b><span className="lgo">{rows.every(q => q.done) ? "Revisar" : "Registrar"}</span></button> : null}
          </li>); })}</ol>
        {running && <button className="xadd" onClick={() => setScr({ t: "lib", mode: "add" })}><PlusI size={18} />Añadir ejercicio</button>}
      </div>
    );
  };
  const renderNutri = (showBack: boolean) => (
    <div>{showBack && back}<h2 className="big" style={{ marginBottom: 12 }}>Plan alimenticio</h2>
      <NutriSummary tot={tot} diet={diet} />
      <WaterCard fd={fd} setFd={setFd} note={diet.water} />
      {diet.meals.map((m, k) => <div key={k} className="card" style={{ marginBottom: 12, borderRadius: 24, background: PV[k % 6], border: 0 }}><div className="row"><b style={{ fontSize: 18 }}>{m.name}</b><span style={{ opacity: .6 }}>{m.time}</span><span className="sp" /><b>~{m.kcal} kcal</b></div>{(m.recipes || []).length > 1 && <div style={{ fontSize: 12, opacity: .65, margin: "4px 0" }}>{m.recipes!.length} {t("Opciones posibles")}</div>}{(m.recipes || []).map((r, j) => <div key={j}>{j > 0 && <div style={{ textAlign: "center", fontSize: 11, opacity: .6, margin: "4px 0" }}>O</div>}<button className="row" style={{ width: "100%", textAlign: "left", background: "rgba(255,255,255,.06)", borderRadius: 18, padding: 8, marginTop: 6, gap: 12 }} onClick={() => setScr({ t: "recipe", r })}>{r.photo && <img src={r.photo} style={{ width: 56, height: 56, borderRadius: 14, objectFit: "cover" }} />}<div className="sp"><b style={{ fontSize: 14 }}>{r.name}</b><div style={{ fontSize: 12, opacity: .65 }}>{r.kcal} kcal · P {r.p} · C {r.c} · G {r.f}</div></div>›</button><button className={"chip" + (fd.eaten.includes(m.name + "|" + r.name) ? " on" : "")} style={{ width: "100%", textAlign: "center", marginTop: 6, padding: 10 }} onClick={() => { const key = m.name + "|" + r.name; setFd({ ...fd, eaten: fd.eaten.includes(key) ? fd.eaten.filter(x => x !== key) : [...fd.eaten, key] }); }}>{fd.eaten.includes(m.name + "|" + r.name) ? "Registrada" : "Comí esto"}</button></div>)}{m.items.length > 0 && <ul style={{ margin: "10px 0 0 20px", lineHeight: 1.8 }}>{m.items.map(i => <li key={i}>{i}</li>)}</ul>}</div>)}
      <PhotoAI onAdd={e => setFd({ ...fd, extras: [...fd.extras, { id: uid(), name: e.name, kcal: e.kcal, p: e.p, c: e.c, f: e.f }] })} />
      <h3 className="big" style={{ fontSize: 19, margin: "20px 0 10px" }}>Agregar lo que comiste</h3>
      <div className="card" style={{ borderRadius: 24 }}>
        {fd.extras.map(e => <div key={e.id} className="item"><span className="sp"><b>{e.name}</b><div className="muted" style={{ fontSize: 12 }}>{e.kcal} kcal · P {e.p} · C {e.c} · G {e.f}</div></span><button className="muted" onClick={() => setFd({ ...fd, extras: fd.extras.filter(x => x.id !== e.id) })}>Quitar</button></div>)}
        <input className="input lg" style={{ marginTop: 8 }} placeholder="Qué comiste (ej. 2 tacos de pollo)" value={xf.name} onChange={e => setXf({ ...xf, name: e.target.value })} />
        <div className="grid" style={{ gridTemplateColumns: "repeat(4,1fr)", gap: 6, margin: "8px 0" }}>{([["kcal", "kcal"], ["p", "Prot g"], ["c", "Carbs g"], ["f", "Gras g"]] as const).map(([k, l]) => <input key={k} className="input" inputMode="decimal" placeholder={l} value={xf[k]} onChange={e => setXf({ ...xf, [k]: e.target.value })} />)}</div>
        <button className="btn lg block" onClick={() => { if (!xf.name.trim() || !num(xf.kcal)) return; setFd({ ...fd, extras: [...fd.extras, { id: uid(), name: xf.name.trim(), kcal: num(xf.kcal), p: num(xf.p), c: num(xf.c), f: num(xf.f) }] }); setXf({ name: "", kcal: "", p: "", c: "", f: "" }); }}>Agregar alimento</button>
      </div>
      <HistoryCard s={s} userId={user.id} diet={diet} />
      <p className="muted" style={{ fontSize: 12, marginTop: 12 }}>Plan de ejemplo. Tu coach lo ajusta a ti.</p></div>
  );

  let body;

  if (scr?.t === "log" && draft) {
    const day = dayOf(scr.i); const rx = day.exercises[scr.k]; const ex = byId(rx.exId); const nm = nameEs(rx.exId, ex?.n || rx.exId);
    const rows = draft.sets[rx.exId] || []; const fu = rows.findIndex(r => !r.done); const cur = Math.min(selSet[rx.exId] ?? (fu < 0 ? rows.length - 1 : fu), rows.length - 1); const r = rows[cur]; const p = lastRow(s, user.id, rx.exId, cur);
    const rec = Math.max(0, ...hist.flatMap(h => (h.sets[rx.exId] || []).filter(q => q.done).map(q => num(q.w))));
    const uf = lbIn ? 2.20462 : 1; const fw = (kg: string | number) => Math.round(num(String(kg)) * uf * 10) / 10; const un = lbIn ? "lb" : "kg";
    const nextEx = scr.k + 1 < day.exercises.length;
    const doneAll = rows.every(q => q.done);
    const register = () => { const nd = !r.done; upd(rx.exId, cur, { done: nd, w: r.w || p?.w || "", r: r.r || p?.r || "" }); if (nd) { if (restOn) setRest({ end: Date.now() + rx.rest * 1000 }); setSelSet(m => { const c = { ...m }; delete c[rx.exId]; return c; }); } };
    body = <div className="entreno logv">
      <div className="row"><button className="backb" onClick={() => setScr({ t: "day", i: scr.i })}><ChevronLeft size={22} />Rutina</button><div className="sp" /><div className="lgnav"><button disabled={scr.k === 0} onClick={() => setScr({ t: "log", i: scr.i, k: scr.k - 1 })} aria-label="Ejercicio anterior"><ChevronLeft size={20} /></button><span>{scr.k + 1} / {day.exercises.length}</span><button disabled={!nextEx} onClick={() => setScr({ t: "log", i: scr.i, k: scr.k + 1 })} aria-label="Ejercicio siguiente"><ChevronRight size={20} /></button></div></div>
      <div className="segs" role="tablist" aria-label="Ejercicios">{day.exercises.map((q, n) => { const rr = draft.sets[q.exId] || []; const full = rr.length > 0 && rr.every(z => z.done); const part = rr.some(z => z.done); return <button key={n} role="tab" className={"seg" + (n === scr.k ? " cur" : "") + (full ? " full" : part ? " part" : "")} onClick={() => setScr({ t: "log", i: scr.i, k: n })} aria-label={"Ejercicio " + (n + 1)}>{full ? <Check size={14} /> : n + 1}</button>; })}</div>
      <h2 className="lgtitle">{nm}</h2>
      {ex && <div className="lgmedia"><ExPlayer ex={ex} /></div>}
      <a className="lgvideo" href={ytUrl(nm)} target="_blank" rel="noopener noreferrer"><PlayCircle size={18} /><span>Ver video del ejercicio</span></a>
      <div className="lgstat"><div><small>Serie</small><b>{cur + 1}<span> de {rows.length}</span></b></div><div><small>Faltan</small><b>{rows.filter(q => !q.done).length}</b></div><div><small>Anterior</small><b>{p ? fw(p.w) + " × " + p.r : "—"}</b></div><div><small>Récord</small><b>{rec ? fw(rec) + " " + un : "—"}</b></div></div>
      <div className="spr" role="group" aria-label="Series">{rows.map((q, n) => <button key={n} className={"spl" + (n === cur ? " cur" : "") + (q.done ? " ok" : "")} onClick={() => setSelSet(m => ({ ...m, [rx.exId]: n }))} aria-label={"Serie " + (n + 1) + (q.done ? " hecha" : "")}>{q.done ? <Check size={15} /> : n + 1}</button>)}<button className="spl add" onClick={() => addSet(rx.exId)} aria-label="Añadir serie"><PlusI size={15} /></button>{rows.length > 1 && <button className="spl add" onClick={() => delSet(rx.exId)} aria-label="Quitar última serie"><Minus size={15} /></button>}</div>
      <div className="bpair p3">
        <BigStep label="Peso" value={r.w ? String(fw(r.w)) : ""} onChange={v => upd(rx.exId, cur, { w: v === "" ? "" : String(Math.round(num(v) / uf * 100) / 100) })} step={lbIn ? 5 : 2.5} unit={un} ph={p?.w ? String(fw(p.w)) : undefined} />
        <BigStep label="Reps" value={r.r} onChange={v => upd(rx.exId, cur, { r: v })} step={1} unit="reps" ph={p?.r} />
        <BigStep label="RIR" value={r.rir ?? ""} onChange={v => upd(rx.exId, cur, { rir: v })} step={1} unit="en reserva" ph={rx.rir} />
      </div>
      <div className="lgmid"><div className="unitsw"><span>Unidad</span><button className={!lbIn ? "on" : ""} onClick={() => setUnit(false)}>kg</button><button className={lbIn ? "on" : ""} onClick={() => setUnit(true)}>lb</button></div><button className={"rchip" + (restOn ? " on" : "")} onClick={() => setRestOn(!restOn)}><Timer size={15} />Descanso {restOn ? rx.rest + " s" : "off"}</button></div>
      
      <label className="lgnote"><StickyNote size={15} /><input placeholder="Notas del ejercicio" value={draft.notes?.[rx.exId] || ""} onChange={e => setNote(rx.exId, e.target.value)} /></label>
      <button className={"bigchk" + (r.done ? " on" : "")} onClick={register}>{r.done ? <><Check size={20} /> Serie hecha</> : "Registrar serie"}</button>
      {doneAll && (nextEx ? <button className="bigchk ghost" onClick={() => setScr({ t: "log", i: scr.i, k: scr.k + 1 })}>Siguiente ejercicio</button> : <button className="bigchk ghost" onClick={finish}>Terminar entreno</button>)}
    </div>;
  } else
  if (scr?.t === "ex") {
    const { ex, rx } = scr;
    body = <div><button className="backb" onClick={() => setScr(scr.from !== undefined ? { t: "day", i: scr.from } : { t: "lib", mode: "browse" })}><ChevronLeft size={22} />Atrás</button><h2 className="big">{ex.n}</h2><div style={{ margin: "12px 0" }}><ExPlayer ex={ex} /></div>
      <div className="card" style={{ borderRadius: 24 }}>{[["Músculo principal", MUSCLES[ex.tg] || ex.tg], ["Zona", BODY[ex.bp] || ex.bp], ["Secundarios", ex.sec.map(m => MUSCLES[m] || m).join(", ") || "—"], ["Equipo", EQUIP[ex.eq] || ex.eq], ["Prescripción", `${rx.sets} series · ${rx.reps} reps · RIR ${rx.rir} · ${rx.rest}s`]].map(([a, b]) => <div key={a} className="row" style={{ padding: "8px 0" }}><span className="muted">{a}</span><span className="sp" /><b style={{ textAlign: "right", maxWidth: "58%" }}>{b}</b></div>)}</div>
      <b style={{ display: "block", margin: "16px 0 8px" }}>Instrucciones</b><ol style={{ paddingLeft: 20, lineHeight: 1.7 }}>{(ex.es.length ? ex.es : ex.en).map((x, i) => <li key={i}>{x}</li>)}</ol>
      <p className="muted" style={{ fontSize: 11, marginTop: 10 }}>Ejercicios: free-exercise-db (dominio público)</p></div>;
  } else if (scr?.t === "day") {
    body = renderDay(scr.i, true);
  } else if (scr?.t === "hist") {
    body = <div>{back}<h2 className="big">Historial</h2><p className="muted" style={{ margin: "4px 0 12px" }}>{hist.length} sesiones</p>{hist.map(h => <details key={h.id} className="card" style={{ marginBottom: 10, borderRadius: 22, padding: 14 }}><summary className="row" style={{ listStyle: "none", cursor: "pointer" }}><b className="sp">{h.name}</b><span className="muted" style={{ fontSize: 12 }}>{new Date(h.date).toLocaleDateString("es-MX", { day: "numeric", month: "short" })} · {Math.round(volume(h)).toLocaleString()} kg · {h.minutes} min</span></summary>{Object.entries(h.sets).map(([id, rows]) => <div key={id} style={{ fontSize: 13, padding: "6px 0" }}><b>{nameEs(id, byId(id)?.n || id)}</b>: {rows.filter(r => r.done).map(r => r.w + " x " + r.r).join(", ") || "sin series"}</div>)}</details>)}</div>;
  } else if (scr?.t === "done") {
    const { sess, prs } = scr;
    body = <div><div className="hero" style={{ background: "var(--lime)", textAlign: "center" }}><span style={{ width: 96, height: 96, borderRadius: "50%", background: "#000", display: "grid", placeItems: "center", margin: "0 auto 8px" }}><Moon size={48} color="#e8a33d" fill="#e8a33d" /></span><h2 className="big">¡Entrenamiento terminado!</h2><div>{sess.name} · {sess.minutes} min</div></div>
      <div className="grid" style={{ margin: "14px 0", gridTemplateColumns: "repeat(3,1fr)", gap: 8 }}><div className="stat"><b>{Math.round(volume(sess)).toLocaleString()}</b><span>kg de volumen</span></div><div className="stat"><b>{Object.values(sess.sets).flat().filter(r => r.done).length}</b><span>series hechas</span></div><div className="stat"><b>{prs.length}</b><span>récords nuevos</span></div></div>
      {prs.length > 0 && <div className="card" style={{ borderRadius: 24, marginBottom: 14 }}><b>Récords de peso</b>{prs.map(p => <div key={p} style={{ padding: "6px 0" }}>{p}</div>)}</div>}
      <button className="btn lg block" onClick={() => shareCard(sess, s.brand.coach, prs)}><Share2 size={20} />Compartir imagen</button>
      <button className="btn ghost lg block" style={{ marginTop: 10 }} onClick={() => shareFeed(sess, prs)}>Publicar en la comunidad</button>
      <button className="btn ghost lg block" style={{ marginTop: 10 }} onClick={() => setScr(null)}>Listo</button></div>;
  } else if (scr?.t === "recipe") {
    const r = scr.r;
    body = <div><button className="backb" onClick={() => setScr(tab === "nutricion" ? null : { t: "nutri" })}><ChevronLeft size={22} />{t("Atrás")}</button>{r.photo && <img src={r.photo} style={{ width: "100%", height: 230, objectFit: "cover", borderRadius: 28, margin: "8px 0 14px" }} />}<h2 className="big">{r.name}</h2><div className="grid" style={{ gridTemplateColumns: "repeat(4,1fr)", gap: 8, margin: "14px 0" }}>{[[String(r.kcal), "kcal"], [r.p + "g", "Prot"], [r.c + "g", "Carbs"], [r.f + "g", "Gras"]].map(([a, b]) => <div key={b} className="stat"><b style={{ fontSize: 17 }}>{a}</b><span>{b}</span></div>)}</div><b>{t("Ingredientes")}</b>{r.ingredients.map(i => <div key={i.n} className="item"><span className="sp">{i.n}</span><span className="muted">{i.q}</span></div>)}</div>;
  } else if (scr?.t === "ann") {
    body = <div>{back}<h2 className="big">{t("Anuncios")}</h2>{s.ann.map(a => <div key={a.id} className="card" style={{ borderRadius: 22, margin: "10px 0" }}>{a.text}<div className="muted" style={{ fontSize: 12, marginTop: 6 }}>{new Date(a.ts).toLocaleDateString("es-MX")}</div></div>)}</div>;
  } else if (scr?.t === "nutri") {
    body = renderNutri(true);
  } else if (scr?.t === "res") {
    body = <div>{back}<Resources /></div>;
  } else if (scr?.t === "metrics") {
    body = <div>{back}<Metrics userId={user.id} /></div>;
  } else if (scr?.t === "lib") {
    const inW = draft ? [...(dayOf(draft.dayIdx).exercises.map(r => r.exId))] : [];
    body = <div>{scr.mode === "add" ? <div className="row"><h2 className="big sp">Añadir ejercicio</h2><button className="btn sm" onClick={() => setScr(draft ? { t: "day", i: draft.dayIdx } : null)}>Listo</button></div> : <>{back}<h2 className="big">Ejercicios</h2></>}
      <ExLibrary exs={exs} picked={inW} onPick={scr.mode === "add" ? addEx : undefined} onOpen={e => setScr({ t: "ex", ex: e, rx: { exId: e.id, sets: 3, reps: "8-12", rir: "2", rest: 90 } })} /></div>;
  } else if (scr?.t === "stats") {
    body = <div>{back}<h2 className="big">Estadísticas</h2><WeeklyChart hist={hist} /><Insights hist={hist} exs={exs} /></div>;
  } else if (scr?.t === "cal") {
    body = <div>{back}<h2 className="big">Calendario</h2><MonthCal hist={hist} /></div>;
  } else if (tab === "hoy") {
    const nd = routine.days[nextDay];
    body = <div>
      <div className="moon-app-bar"><img src={logoFases} alt="Moon Wellness Club" /><span>Music · Gym · Design</span></div>
      <div className="row" style={{ gap: 6 }}><div style={{ minWidth: 0 }}><div className="muted" style={{ fontSize: 13 }}>{t("Hola,")}</div><h1 className="big" style={{ fontSize: 28 }}>{user.name.split(" ")[0]}</h1></div><div className="sp" /><button className="streak" onClick={() => { setTab("tu"); setScr(null); }} aria-label="perfil"><User size={16} /></button><button className="streak" onClick={() => setScr({ t: "ann" })} aria-label="anuncios"><Bell size={16} />{s.ann.length}</button><div className="streak"><Flame size={16} color="#e8a33d" />{weekSess.length}/{routine.days.length}</div></div>
      <Resumen s={s} userId={user.id} exs={exs} goal={routine.days.length} onAch={() => document.getElementById("moon-prog")?.scrollIntoView({ behavior: "smooth" })} />
      <section className="rsm" style={{ margin: "0 0 12px" }}><div className="rs-card"><div className="row"><b className="rs-t sp">Entrenos anteriores</b>{hist.length > 0 && <button className="rs-ed" onClick={() => setScr({ t: "hist" })}>Ver todos ({hist.length})</button>}</div>
        {hist.length === 0 && <small>Aún no hay entrenos guardados.</small>}
        {hist.slice(0, 4).map(h => <button key={h.id} className="prow" onClick={() => setScr({ t: "hist" })}><span className="pn"><b>{h.name}</b><small>{new Date(h.date).toLocaleDateString("es-MX", { weekday: "short", day: "numeric", month: "short" })}</small></span><span className="pv">{Object.values(h.sets).flat().filter(r => r.done).length} series<small>{Math.round(volume(h)).toLocaleString()} kg · {h.minutes} min</small></span></button>)}</div></section>
      <div className="days">{DOW.map((d, i) => { const dt = new Date(mon); dt.setDate(dt.getDate() + i); const did = weekSess.some(h => new Date(h.date).toDateString() === dt.toDateString()); const today = dt.toDateString() === new Date().toDateString(); return <div key={d} className={"day" + (did ? " done" : "") + (today ? " today" : "")}>{d}<span>{did ? "✓" : dt.getDate()}</span></div>; })}</div>
      {!localStorage.getItem("tour-" + user.id) && <div className="card" style={{ borderRadius: 26, marginBottom: 14, borderColor: "rgba(222,194,143,.35)" }}><b style={{ fontSize: 17 }}>Cómo usar tu app</b>
        <ol style={{ margin: "8px 0 10px 18px", lineHeight: 1.7, fontSize: 14 }}><li>Toca <b>Empezar</b> para abrir el entrenamiento de hoy.</li><li>En cada serie anota el <b>peso</b> y las <b>reps</b>. A la izquierda ves lo de la vez pasada.</li><li>Toca la palomita para terminar la serie y al final <b>Terminar entrenamiento</b>.</li><li>Para tus comidas abre <b>Plan alimenticio</b> y toca <b>Comí esto</b> o agrega lo que comiste.</li></ol>
        <div className="row"><button className="btn sm" onClick={() => { localStorage.setItem("tour-" + user.id, "1"); tick(x => x + 1); }}>Entendido</button><Link to="/empezar" className="btn sm ghost">Guía completa</Link></div></div>}
      {draft ? <button className="hero big-btn" style={{ background: "var(--lime)" }} onClick={() => setScr({ t: "day", i: draft.dayIdx })}><div className="muted">Entrenamiento en curso</div><h2 className="big">{dayOf(draft.dayIdx).name}</h2><div style={{ fontSize: 34, fontWeight: 800 }}>{fmt(elapsed)}</div><div className="btn dark" style={{ marginTop: 10 }}>Continuar</div></button>
        : <button className="hero big-btn" style={{ background: PV[nextDay % 6] }} onClick={() => setScr({ t: "day", i: nextDay })}><div className="muted">{t("Hoy te toca")}</div><span className="mono" style={{ display: "block", marginTop: 8 }}>Día {nextDay + 1} · {nd.name}</span><h2 className="big" style={{ marginTop: 4 }}>{nd.title || nd.name}</h2><div className="muted">{nd.exercises.length} ejercicios</div><div className="btn" style={{ marginTop: 12 }}><Play size={18} />{t("Empezar")}</div></button>}
      <h3 className="big" style={{ fontSize: 20, margin: "22px 0 10px" }}>{pref.lang === "en" ? "Your " + routine.days.length + "-day routine" : "Tu rutina de " + routine.days.length + " días"}</h3>
      <div className="masonry">{routine.days.map((d, i) => { const l = lastDone(i); return <button key={i} className="tile" style={{ background: PV[i % 6], minHeight: 120 + (i % 3) * 28 }} onClick={() => setScr({ t: "day", i })}><span className="mono">Día {i + 1}</span><b style={{ fontSize: 18 }}>{d.name}</b><span className="muted" style={{ fontSize: 12 }}>{d.title} · {d.exercises.length} ejercicios</span><span className="muted" style={{ fontSize: 12 }}>{l ? "Última: " + new Date(l.date).toLocaleDateString("es-MX", { day: "numeric", month: "short" }) : "Sin hacer"}</span></button>; })}
        <button className="tile" style={{ background: "var(--card)", minHeight: 130 }} onClick={() => setScr({ t: "nutri" })}><Utensils size={30} /><b style={{ fontSize: 18 }}>{t("Plan alimenticio")}</b><span className="muted" style={{ fontSize: 12 }}>{Math.round(tot.kcal)} / {diet.kcal.toLocaleString()} kcal hoy · registrar comidas</span></button>
        <button className="tile" style={{ background: "var(--card)", minHeight: 120 }} onClick={() => setScr({ t: "res" })}><BookOpen size={30} /><b style={{ fontSize: 18 }}>{t("Biblioteca")}</b><span className="muted" style={{ fontSize: 12 }}>{s.resources.length} recursos</span></button>
        <button className="tile" style={{ background: "var(--card)", minHeight: 120 }} onClick={() => setScr({ t: "metrics" })}><Ruler size={30} /><b style={{ fontSize: 18 }}>{t("Métricas corporales")}</b><span className="muted" style={{ fontSize: 12 }}>Peso y medidas</span></button>
        <button className="tile" style={{ background: "var(--card)", minHeight: 120 }} onClick={() => { setTab("comunidad"); setScr(null); }}><Users size={30} /><b style={{ fontSize: 18 }}>{t("Comunidad")}</b><span className="muted" style={{ fontSize: 12 }}>{s.posts.length} publicaciones</span></button>
        <button className="tile" style={{ background: "var(--card)", minHeight: 120 }} onClick={() => { setTab("chat"); setScr(null); }}><MessageCircle size={30} /><b style={{ fontSize: 18 }}>Chat</b><span className="muted" style={{ fontSize: 12 }}>Con {s.brand.coach}</span></button>
        <button className="tile" style={{ background: "var(--card)", minHeight: 120 }} onClick={() => setFeed(nextDay)}><Film size={30} /><b style={{ fontSize: 18 }}>Rutina en video</b><span className="muted" style={{ fontSize: 12 }}>Ejercicios del día</span></button>
        <button className="tile" style={{ background: "var(--card)", minHeight: 120 }} onClick={() => setScr({ t: "lib", mode: "browse" })}><SearchI size={30} /><b style={{ fontSize: 18 }}>Ejercicios</b><span className="muted" style={{ fontSize: 12 }}>{exs.length} con buscador y filtros</span></button>
        <button className="tile" style={{ background: "var(--card)", minHeight: 120 }} onClick={() => setScr({ t: "stats" })}><PieChart size={30} /><b style={{ fontSize: 18 }}>Estadísticas</b><span className="muted" style={{ fontSize: 12 }}>Mapa corporal e informe</span></button>
        <button className="tile" style={{ background: "var(--card)", minHeight: 120 }} onClick={() => setScr({ t: "cal" })}><CalendarDays size={30} /><b style={{ fontSize: 18 }}>Calendario</b><span className="muted" style={{ fontSize: 12 }}>Días entrenados</span></button>
        <button className="tile" style={{ background: "var(--card)", minHeight: 120 }} onClick={() => (draft ? setScr({ t: "day", i: draft.dayIdx }) : startFree())}><PlusI size={30} /><b style={{ fontSize: 18 }}>Entreno libre</b><span className="muted" style={{ fontSize: 12 }}>Elige tus ejercicios</span></button></div>
      <div id="moon-prog" style={{ marginTop: 26 }}><Progress s={s} userId={user.id} exs={exs} goal={routine.days.length} /></div>
    </div>;
  } else if (tab === "entreno") body = renderDay(sel, false);
  else if (tab === "nutricion") body = renderNutri(false);
  else if (tab === "comunidad") body = <Community />;
  else if (tab === "progreso") body = <Progress s={s} userId={user.id} exs={exs} goal={routine.days.length} />;
  else if (tab === "chat") body = <Chat />;
  else {
    const luna = getLunaPhase((s.visits[user.id] || []).length);
    body = <div><h2 className="big">Tú</h2>
    <div className="hero" style={{ background: "var(--card)", marginTop: 12 }}><div className="row"><div className="ico" style={{ width: 64, height: 64, borderRadius: "50%", border: "1px solid var(--line)" }}><User size={28} color="#e8a33d" /></div><div className="sp"><b style={{ fontSize: 20 }}>{user.name}</b><div className="muted">{user.email}</div><div style={{ marginTop: 6, display: "flex", gap: 6, flexWrap: "wrap" }}><span className="tag">{luna.phase.n}</span><span className="tag">{luna.points} pts</span></div></div></div></div>
    <div className="card" style={{ margin: "12px 0", borderRadius: 24 }}><div style={{ marginBottom: 10 }}><span style={{ display: "inline-block", background: "#090909", borderRadius: 10, padding: "6px 10px" }}><img src={logoFull} alt="Moon Wellness Club" style={{ height: 22, display: "block" }} /></span></div><b>Tu equipo Moon</b><div style={{ marginTop: 4, fontSize: 18 }}>{s.brand.coach}</div><p className="muted" style={{ marginTop: 4 }}>{s.brand.bio}</p></div>
    <WeeklyChart hist={hist} />
    <div className="card" style={{ borderRadius: 24 }}><b>Tu plan</b><div className="muted" style={{ marginTop: 4 }}>{s.sub || client?.plan || "Sin plan"} · objetivo: {client?.goal}</div></div>
    <div className="card" style={{ borderRadius: 24, margin: "12px 0" }}><b>{t("Configuración")}</b><div style={{ marginTop: 10 }}><span className="muted" style={{ fontSize: 12, letterSpacing: ".1em", textTransform: "uppercase" }}>Apariencia</span><div className="apgrid"><button className={"ap ap-dark" + (pref.dark ? " on" : "")} onClick={() => setPref({ dark: true })}><i /><b>Obsidiana</b><span>Oscura</span></button><button className={"ap ap-light" + (!pref.dark ? " on" : "")} onClick={() => setPref({ dark: false })}><i /><b>Crema</b><span>Clara</span></button></div></div><div className="row" style={{ marginTop: 10 }}><span className="sp">{t("Idioma")}</span><button className={"chip" + (pref.lang === "es" ? " on" : "")} onClick={() => setPref({ lang: "es" })}>ES</button><button className={"chip" + (pref.lang === "en" ? " on" : "")} onClick={() => setPref({ lang: "en" })}>EN</button></div>
    <div className="row" style={{ marginTop: 10 }}><span className="sp">{t("Unidades")}</span><button className={"chip" + (!lbIn ? " on" : "")} onClick={() => setUnit(false)}>kg</button><button className={"chip" + (lbIn ? " on" : "")} onClick={() => setUnit(true)}>lb</button></div><div className="row" style={{ marginTop: 10 }}><span className="sp">Temporizador de descanso</span><button className={"chip" + (restOn ? " on" : "")} onClick={() => setRestOn(!restOn)}>{restOn ? "On" : "Off"}</button></div><div className="row" style={{ marginTop: 10, gap: 8 }}><button className="chip" onClick={exportData}><Download size={14} /> Exportar datos</button><label className="chip" style={{ cursor: "pointer" }}><Upload size={14} /> Importar<input type="file" accept="application/json" hidden onChange={e => importData(e.target.files?.[0])} /></label></div></div>
    <Link to="/pay" className="btn lg block" style={{ marginTop: 14 }}>{t("Ver planes")}</Link>
    <button className="btn ghost lg block" style={{ marginTop: 10 }} onClick={() => void logoutAsync()}>{t("Cerrar sesión")}</button></div>;
  }

  const showBar = !!draft && (scr?.t === "day" || (tab === "entreno" && !scr));
  // La barra dorada "Entrenamiento en curso" solo se muestra cuando no está
  // la barra de terminar rutina, para que no se tapen entre sí ni tapen el
  // botón de cerrar sesión o los botones de Registrar.
  const showProg = !!draft && !scr && !showBar;
  const goBack = () => {
    if (!scr) { setTab("hoy"); return; }
    if (scr.t === "log") setScr({ t: "day", i: scr.i });
    else if (scr.t === "ex" && scr.from !== undefined) setScr({ t: "day", i: scr.from });
    else setScr(null);
  };
  const tabs = [["hoy", Home, "Hoy"], ["entreno", Dumbbell, "Entreno"], ["nutricion", Utensils, "Nutrición"], ["comunidad", Users, "Comunidad"]] as const;
  return (
    <div className="shell"><div className="dev"><div className="notch" />
      {rest && restLeft > 0 && <div className="resttop"><b>Descanso</b><span style={{ fontSize: 26, fontWeight: 800 }}>{fmt(restLeft)}</span><button onClick={() => setRest(null)}>Saltar</button></div>}
      {(scr || ["tu", "comunidad", "chat"].includes(tab)) && <button className="gback" onClick={goBack} aria-label="Regresar"><ChevronLeft size={20} />Atrás</button>}
      <div className="scr" style={showBar ? { paddingBottom: 200 } : showProg ? { paddingBottom: 220 } : undefined}>{body}</div>
      {celebration}
      <Splash />
      {showBar && <div className="stickbar"><button className="sb-c" onClick={discard}>Cancelar</button><button className="sb-f" onClick={finish}>Terminar rutina</button></div>}
      {showProg && draft && <button className="prog" onClick={() => setScr({ t: "day", i: draft.dayIdx })}><div style={{ textAlign: "left" }}><b>Entrenamiento en curso</b><div style={{ fontSize: 12 }}>{dayOf(draft.dayIdx).name}</div></div><span className="sp" /><b style={{ fontSize: 24 }}>{fmt(elapsed)}</b></button>}
      {feed !== null && <Feed onClose={() => setFeed(null)} items={routine.days[feed].exercises.flatMap(r => { const e = byId(r.exId); return e ? [{ ex: e, info: r.sets + " series x " + r.reps + " reps - RIR " + r.rir }] : []; })} />}
      <Luna app lift={!!draft && (!scr || scr.t === "day")} />
      <div className="tabs">{tabs.map(([k, I, l]) => <button key={k} className={tab === k && !scr ? "on" : ""} onClick={() => { setTab(k); setScr(null); }}><I size={21} />{t(l)}</button>)}</div>
    </div></div>
  );
}


