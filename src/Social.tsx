import { useEffect, useRef, useState } from "react";
import { Heart, Send, MessageCircle, Paperclip, Image as ImgIcon } from "lucide-react";
import { useStore, set, uid, me, type Msg } from "./store";
import { putBlob, getBlobUrl } from "./blobs";
import { useT } from "./i18n";
import Player from "./Player";

const ago = (iso: string) => { const m = Math.round((Date.now() - +new Date(iso)) / 60000); if (m < 60) return `hace ${Math.max(1, m)} min`; const h = Math.round(m / 60); return h < 24 ? `hace ${h} h` : `hace ${Math.round(h / 24)} d`; };

export function Community() {
  const s = useStore(); const t = useT();
  const [tab, setTab] = useState<"todo" | "entrenador" | "comunidad">("todo");
  const [txt, setTxt] = useState(""); const [img, setImg] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null); const [cm, setCm] = useState("");
  const f = useRef<HTMLInputElement>(null);
  const u = me(s); const name = u?.name || "Cliente"; const isCoach = u?.role === "coach";
  const list = s.posts.filter(p => tab === "todo" || (p.kind || "comunidad") === tab);
  const pick = (file?: File) => { if (!file) return; const r = new FileReader(); r.onload = () => setImg(String(r.result)); r.readAsDataURL(file); };
  const post = () => { if (!txt.trim() && !img) return; set(st => ({ posts: [{ id: uid(), who: name, kind: isCoach ? "entrenador" : "comunidad", text: txt, likes: 0, ts: new Date().toISOString(), img: img || undefined, comments: [] }, ...st.posts] })); setTxt(""); setImg(null); };
  const comment = (id: string) => { if (!cm.trim()) return; set(st => ({ posts: st.posts.map(p => (p.id === id ? { ...p, comments: [...(p.comments || []), { who: name, text: cm }] } : p)) })); setCm(""); };
  return <div><h2 className="big">{t("Comunidad")}</h2>
    <div className="chips" style={{ margin: "12px 0" }}>{([["todo", "Todo"], ["entrenador", "Entrenador"], ["comunidad", "Comunidad"]] as const).map(([k, l]) => <button key={k} className={"chip" + (tab === k ? " on" : "")} onClick={() => setTab(k)}>{t(l)}</button>)}</div>
    <div className="card" style={{ borderRadius: 24, marginBottom: 14 }}>
      <textarea className="input lg" rows={2} placeholder="Comparte algo con la comunidad" value={txt} onChange={e => setTxt(e.target.value)} />
      {img && <img src={img} style={{ width: "100%", borderRadius: 18, marginTop: 8 }} />}
      <div className="row" style={{ marginTop: 8 }}><input ref={f} type="file" accept="image/*" hidden onChange={e => pick(e.target.files?.[0])} /><button className="btn ghost sm" onClick={() => f.current?.click()}><ImgIcon size={16} />Foto</button><div className="sp" /><button className="btn sm" onClick={post}>{t("Publicar")}</button></div></div>
    {list.map(p => <div key={p.id} className="card" style={{ marginBottom: 14, padding: 0, overflow: "hidden", borderRadius: 26 }}>
      <div style={{ padding: "16px 18px 6px" }} className="row"><div className="ico" style={{ borderRadius: "50%" }}>{p.who[0]}</div><div className="sp"><b>{p.who}</b>{p.kind === "entrenador" && <span className="tag" style={{ marginLeft: 6 }}>Coach</span>}<div className="muted" style={{ fontSize: 12 }}>{ago(p.ts)}</div></div></div>
      <p style={{ fontSize: 15, padding: "4px 18px 10px", lineHeight: 1.5 }}>{p.text}</p>
      {p.stats && <div className="wpost"><div className="wps"><div><small>Tiempo</small><b>{p.stats.time}</b></div><div><small>Volumen</small><b>{p.stats.vol.toLocaleString()} kg</b></div><div><small>Series</small><b>{p.stats.sets}</b></div>{p.stats.prs > 0 && <div><small>Récords</small><b>{p.stats.prs}</b></div>}</div>{p.stats.items.map((x, i) => <div key={i} className="wpi">{x}</div>)}</div>}
      {p.img && <img src={p.img} style={{ width: "100%", maxHeight: 280, objectFit: "cover" }} />}
      <div className="row" style={{ padding: 14, gap: 18 }}>
        <button className="row muted" onClick={() => set(st => ({ posts: st.posts.map(x => (x.id === p.id ? { ...x, likes: Math.max(0, x.likes + (x.liked ? -1 : 1)), liked: !x.liked } : x)) }))} style={p.liked ? { color: "#ef4b6c" } : undefined}><Heart size={20} fill={p.liked ? "#ef4b6c" : "none"} />{p.likes}</button>
        <button className="row muted" onClick={() => setOpen(open === p.id ? null : p.id)}><MessageCircle size={20} />{(p.comments || []).length}</button></div>
      {open === p.id && <div style={{ padding: "0 18px 16px" }}>{(p.comments || []).map((c, i) => <div key={i} style={{ fontSize: 14, padding: "4px 0" }}><b>{c.who}</b> {c.text}</div>)}
        <div className="row" style={{ marginTop: 8 }}><input className="input" placeholder={t("Comentar")} value={cm} onChange={e => setCm(e.target.value)} onKeyDown={e => e.key === "Enter" && comment(p.id)} /><button className="btn sm" onClick={() => comment(p.id)}><Send size={16} /></button></div></div>}
    </div>)}
  </div>;
}

function Media({ k, type }: { k: string; type: "image" | "video" }) {
  const [u, setU] = useState<string | null>(null);
  useEffect(() => { let x: string | null = null; getBlobUrl(k).then(v => { x = v; setU(v); }); return () => { if (x) URL.revokeObjectURL(x); }; }, [k]);
  if (!u) return <span className="muted">cargando…</span>;
  return type === "image" ? <img src={u} style={{ width: "100%", borderRadius: 14 }} /> : <Player src={u} autoPlay={false} fill />;
}

export function Chat() {
  const s = useStore(); const t = useT();
  const [txt, setTxt] = useState("");
  const end = useRef<HTMLDivElement>(null); const f = useRef<HTMLInputElement>(null);
  const isCoach = me(s)?.role === "coach";
  useEffect(() => end.current?.scrollIntoView(), [s.msgs.length]);
  const push = (m: Omit<Msg, "from" | "ts">) => set(st => ({ msgs: [...st.msgs, { from: isCoach ? "coach" : "me", ts: new Date().toISOString(), ...m }] }));
  const send = () => { if (!txt.trim()) return; push({ text: txt }); setTxt(""); };
  const attach = async (file?: File) => { if (!file) return; const key = "chat:" + uid(); await putBlob(key, file); push({ text: "", media: { key, type: file.type.startsWith("video") ? "video" : "image" } }); };
  return <div><h2 className="big">Chat · {s.brand.coach}</h2>
    <div style={{ display: "flex", flexDirection: "column", gap: 10, minHeight: 360, marginTop: 14 }}>{s.msgs.map((m, i) => { const mine = isCoach ? m.from === "coach" : m.from === "me"; return <div key={i} style={{ alignSelf: mine ? "flex-end" : "flex-start", background: mine ? "var(--lime)" : "var(--card)", color: mine ? "#161d2b" : undefined, border: "1px solid var(--line)", padding: "12px 16px", borderRadius: 20, maxWidth: "82%", fontSize: 15, width: m.media ? "82%" : undefined }}>{m.media && <Media k={m.media.key} type={m.media.type} />}{m.text}</div>; })}<div ref={end} /></div>
    <div className="row" style={{ marginTop: 10 }}><input ref={f} type="file" accept="image/*,video/*" hidden onChange={e => attach(e.target.files?.[0])} /><button className="btn ghost" onClick={() => f.current?.click()} aria-label="adjuntar"><Paperclip size={20} /></button><input className="input lg" value={txt} onChange={e => setTxt(e.target.value)} onKeyDown={e => e.key === "Enter" && send()} placeholder={t("Escribe un mensaje")} /><button className="btn" onClick={send}><Send size={20} /></button></div>
  </div>;
}
