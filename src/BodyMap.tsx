/** Mapa corporal (frente y espalda) con los músculos del día resaltados en blanco. */
const base = { fill: "rgba(255,255,255,.07)", stroke: "rgba(255,255,255,.28)", strokeWidth: 0.7 } as const;

function Figure({ on, back }: { on: Set<string>; back?: boolean }) {
  const h = (k: string) => (on.has(k) ? { fill: "rgba(255,255,255,.96)" } : { fill: "rgba(255,255,255,.0)" });
  return (
    <g>
      <circle cx="20" cy="7" r="5.2" {...base} />
      <path d="M10 15.5 Q20 12.5 30 15.5 L32 41 Q20 45 8 41 Z" {...base} />
      <path d="M8.5 17 L3 41 L7 42 L11 23 Z" {...base} /><path d="M31.5 17 L37 41 L33 42 L29 23 Z" {...base} />
      <path d="M11 42 L19.2 42 L18 91 L12.4 91 Z" {...base} /><path d="M20.8 42 L29 42 L27.6 91 L21.8 91 Z" {...base} />
      {!back ? <>
        <ellipse cx="15" cy="22.5" rx="5.2" ry="4.2" {...h("chest")} /><ellipse cx="25" cy="22.5" rx="5.2" ry="4.2" {...h("chest")} />
        <circle cx="8.2" cy="19.6" r="3" {...h("shoulders")} /><circle cx="31.8" cy="19.6" r="3" {...h("shoulders")} />
        <ellipse cx="6" cy="29" rx="2.1" ry="5" transform="rotate(10 6 29)" {...h("biceps")} /><ellipse cx="34" cy="29" rx="2.1" ry="5" transform="rotate(-10 34 29)" {...h("biceps")} />
        <rect x="16" y="29" width="8" height="12" rx="3" {...h("abs")} />
        <ellipse cx="15.3" cy="58" rx="4" ry="12.5" {...h("quads")} /><ellipse cx="24.7" cy="58" rx="4" ry="12.5" {...h("quads")} />
        <ellipse cx="15.2" cy="80" rx="2.8" ry="7" {...h("calves")} /><ellipse cx="24.8" cy="80" rx="2.8" ry="7" {...h("calves")} />
      </> : <>
        <path d="M15.5 15.5 L24.5 15.5 L22 22 L18 22 Z" {...h("traps")} />
        <path d="M11 22 L18.4 24 L18.4 37 L12 35 Z" {...h("lats")} /><path d="M29 22 L21.6 24 L21.6 37 L28 35 Z" {...h("lats")} />
        <circle cx="8.2" cy="19.6" r="3" {...h("shoulders")} /><circle cx="31.8" cy="19.6" r="3" {...h("shoulders")} />
        <ellipse cx="5.8" cy="29" rx="2.1" ry="5" transform="rotate(10 6 29)" {...h("triceps")} /><ellipse cx="34.2" cy="29" rx="2.1" ry="5" transform="rotate(-10 34 29)" {...h("triceps")} />
        <rect x="16.4" y="36" width="7.2" height="6" rx="2.5" {...h("lowback")} />
        <ellipse cx="15.2" cy="47" rx="4.2" ry="4.6" {...h("glutes")} /><ellipse cx="24.8" cy="47" rx="4.2" ry="4.6" {...h("glutes")} />
        <ellipse cx="15.2" cy="63" rx="3.8" ry="9.5" {...h("hams")} /><ellipse cx="24.8" cy="63" rx="3.8" ry="9.5" {...h("hams")} />
        <ellipse cx="15.2" cy="81" rx="2.8" ry="6.5" {...h("calves")} /><ellipse cx="24.8" cy="81" rx="2.8" ry="6.5" {...h("calves")} />
      </>}
    </g>
  );
}

export default function BodyMap({ active, className }: { active: string[]; className?: string }) {
  const on = new Set(active);
  return (
    <svg className={className} viewBox="0 0 92 96" role="img" aria-label="Músculos del día">
      <g transform="translate(0 2) scale(.98 .98)"><Figure on={on} /></g>
      <g transform="translate(51 2) scale(.98 .98)"><Figure on={on} back /></g>
    </svg>
  );
}
