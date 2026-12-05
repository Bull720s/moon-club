import { IMG, type Ex } from "./store";
export default function ExImg({ ex }: { ex?: Ex }) {
  if (!ex) return <div className="exi" />;
  return <div className="exi">{ex.imgs.map(i => <img key={i} src={IMG + i} alt={ex.n} loading="lazy" />)}</div>;
}
