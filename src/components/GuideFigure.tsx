import type { FigureKey } from "@/lib/guides";

const W = 320;

function Frame({ label, caption, children, h = 150 }: { label: string; caption: string; children: React.ReactNode; h?: number }) {
  return (
    <figure className="flex flex-col gap-2">
      <svg viewBox={`0 0 ${W} ${h}`} role="img" aria-label={label} className="w-full rounded-2xl" style={{ background: "color-mix(in srgb, var(--sage) 10%, transparent)" }}>
        {children}
      </svg>
      <figcaption className="text-[12px] text-muted">{caption}</figcaption>
    </figure>
  );
}

const T = { fill: "var(--muted)", fontSize: 9 } as const;

function SleepCycles() {
  // Hipnograma ilustrativo: 0 = acordado, 1 = leve, 2 = profundo, REM = faixa destacada.
  const pts: [number, number][] = [
    [0, 0], [10, 1], [25, 2], [45, 3], [70, 1], [85, 1.5],
    [100, 1], [120, 2.7], [140, 2], [160, 1], [175, 1.4],
    [190, 1], [210, 2], [225, 1.2], [240, 1.1],
    [255, 1], [275, 1.8], [290, 1], [305, 1.2], [320, 0],
  ];
  const x = (m: number) => 18 + (m / 320) * 290;
  const y = (v: number) => 24 + v * 26;
  const d = pts.map(([m, v], i) => `${i ? "L" : "M"}${x(m).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
  return (
    <Frame label="Ilustração de uma noite de sono em ciclos de cerca de 90 minutos" caption="Ilustração, não medição: o sono profundo domina o começo da noite e o REM cresce perto da manhã.">
      <text x="4" y="30" {...T}>REM</text>
      {[0, 1, 2, 3].map((i) => <line key={i} x1="18" x2="308" y1={y(i)} y2={y(i)} stroke="var(--line)" strokeWidth="0.6" />)}
      {[[170, 190], [250, 290]].map(([a, b], i) => <rect key={i} x={x(a)} y="16" width={x(b) - x(a)} height="12" rx="6" fill="var(--sage)" opacity="0.35" />)}
      <path d={d} fill="none" stroke="var(--sage)" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
      <text x="4" y="50" {...T}>leve</text>
      <text x="4" y="102" {...T}>fundo</text>
      {[0, 90, 180, 270].map((m) => <text key={m} x={x(m)} y="140" {...T} textAnchor="middle">{m / 60}h</text>)}
    </Frame>
  );
}

function Caffeine() {
  const hl = 5;
  const x = (h: number) => 38 + (h / 14) * 268;
  const y = (v: number) => 20 + (1 - v) * 90;
  const d = Array.from({ length: 29 }, (_, i) => {
    const h = i / 2;
    return `${i ? "L" : "M"}${x(h).toFixed(1)} ${y(Math.pow(0.5, h / hl)).toFixed(1)}`;
  }).join(" ");
  return (
    <Frame label="Ilustração: a cafeína cai pela metade a cada cerca de cinco horas" caption="Ilustração com meia-vida de 5 h. Depois de 5 h resta metade; depois de 10 h, um quarto.">
      {[0, 0.5, 1].map((v) => <line key={v} x1="34" x2="307" y1={y(v)} y2={y(v)} stroke="var(--line)" strokeWidth="0.6" />)}
      <path d={d} fill="none" stroke="var(--sage)" strokeWidth="2.2" strokeLinecap="round" />
      {[0, 5, 10].map((h) => <circle key={h} cx={x(h)} cy={y(Math.pow(0.5, h / hl))} r="3.4" fill="var(--sage)" />)}
      <text x="2" y={y(1) + 3} {...T}>100%</text>
      <text x="2" y={y(0.5) + 3} {...T}>50%</text>
      {[0, 5, 10].map((h) => <text key={h} x={x(h)} y="136" {...T} textAnchor="middle">{h === 0 ? "café" : `+${h}h`}</text>)}
    </Frame>
  );
}

function LightClock() {
  const hours = [6, 9, 12, 15, 18, 21, 24];
  const x = (h: number) => 20 + ((h - 6) / 18) * 285;
  // curva de intensidade de luz ao longo do dia (ilustrativa)
  const d = Array.from({ length: 37 }, (_, i) => {
    const h = 6 + i * 0.5;
    const v = Math.max(0, Math.sin(((h - 6) / 13) * Math.PI));
    return `${i ? "L" : "M"}${x(h).toFixed(1)} ${(105 - v * 70).toFixed(1)}`;
  }).join(" ");
  return (
    <Frame label="Ilustração: luz forte de manhã adianta o relógio, luz forte à noite o atrasa" caption="Ilustração: a manhã é a melhor hora para pegar luz; à noite, quanto mais baixa a luz, melhor.">
      <rect x={x(6)} y="18" width={x(10) - x(6)} height="92" rx="8" fill="var(--sage)" opacity="0.22" />
      <rect x={x(20)} y="18" width={x(24) - x(20)} height="92" rx="8" fill="var(--muted)" opacity="0.14" />
      <path d={d} fill="none" stroke="var(--sage)" strokeWidth="2.2" strokeLinecap="round" />
      <text x={x(8)} y="30" {...T} textAnchor="middle">pegue luz</text>
      <text x={x(22)} y="30" {...T} textAnchor="middle">luz baixa</text>
      {hours.map((h) => <text key={h} x={x(h)} y="132" {...T} textAnchor="middle">{h === 24 ? "0h" : `${h}h`}</text>)}
    </Frame>
  );
}

export function GuideFigure({ k }: { k: FigureKey }) {
  return k === "sleep-cycles" ? <SleepCycles /> : k === "caffeine" ? <Caffeine /> : <LightClock />;
}
