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

function Forgetting() {
  const x = (d: number) => 46 + (d / 14) * 262;
  const y = (v: number) => 20 + (1 - v) * 90;
  // sem revisão: queda rápida. Com revisões nos dias 1, 3 e 7: a queda fica mais lenta a cada vez.
  const seg = (from: number, to: number, start: number, k: number) =>
    Array.from({ length: 17 }, (_, i) => {
      const d = from + ((to - from) * i) / 16;
      return `${i ? "L" : "M"}${x(d).toFixed(1)} ${y(start * Math.exp(-k * (d - from))).toFixed(1)}`;
    }).join(" ");
  const ks = [0.55, 0.3, 0.17, 0.1];
  const at = [0, 1, 3, 7];
  let v = 1;
  const paths: string[] = [];
  at.forEach((a, i) => {
    const to = i < at.length - 1 ? at[i + 1] : 14;
    paths.push(seg(a, to, v, ks[i]));
    v = v * Math.exp(-ks[i] * (to - a));
    v = Math.min(1, v + 0.55);
  });
  return (
    <Frame label="Ilustração: sem revisar o esquecimento é rápido; cada revisão deixa a curva mais lenta" caption="Ilustração da ideia de Ebbinghaus: a linha pontilhada é sem revisão; a cheia, com revisões nos dias 1, 3 e 7.">
      {[0, 0.5, 1].map((t) => <line key={t} x1="42" x2="308" y1={y(t)} y2={y(t)} stroke="var(--line)" strokeWidth="0.6" />)}
      <path d={seg(0, 14, 1, 0.55)} fill="none" stroke="var(--muted)" strokeWidth="1.6" strokeDasharray="3 3" />
      {paths.map((d, i) => <path key={i} d={d} fill="none" stroke="var(--sage)" strokeWidth="2.2" strokeLinecap="round" />)}
      {[1, 3, 7].map((d) => <circle key={d} cx={x(d)} cy={y(1)} r="3.2" fill="var(--sage)" />)}
      <text x="2" y={y(1) + 3} {...T}>lembro</text>
      <text x="2" y={y(0) + 3} {...T}>perdi</text>
      {[0, 1, 3, 7, 14].map((d) => <text key={d} x={x(d)} y="136" {...T} textAnchor="middle">{d === 0 ? "hoje" : `dia ${d}`}</text>)}
    </Frame>
  );
}

function Spacing() {
  const days = Array.from({ length: 10 }, (_, i) => i);
  const x = (i: number) => 22 + i * 28;
  const row = (y0: number, marks: number[], label: string) => (
    <g>
      <text x="2" y={y0 - 14} {...T}>{label}</text>
      {days.map((i) => <rect key={i} x={x(i)} y={y0 - 8} width="22" height="22" rx="6" fill={marks.includes(i) ? "var(--sage)" : "var(--line)"} opacity={marks.includes(i) ? 1 : 0.45} />)}
    </g>
  );
  return (
    <Frame h={130} label="Ilustração: estudar tudo num dia contra distribuir em dias diferentes" caption="Mesmo tempo total de estudo: amontoado de uma vez ou espalhado em quatro dias." >
      {row(42, [8, 9], "Amontoar (véspera da prova)")}
      {row(98, [0, 2, 5, 8], "Espaçar (dias diferentes)")}
    </Frame>
  );
}

function Interleaving() {
  const mk = (seq: string, y0: number, label: string) => (
    <g>
      <text x="2" y={y0 - 12} {...T}>{label}</text>
      {[...seq].map((c, i) => (
        <g key={i}>
          <rect x={14 + i * 25} y={y0 - 6} width="21" height="21" rx="6" fill={c === "A" ? "var(--sage)" : c === "B" ? "var(--muted)" : "var(--ink)"} opacity={c === "A" ? 1 : c === "B" ? 0.55 : 0.8} />
          <text x={24.5 + i * 25} y={y0 + 8} {...T} fill="var(--bg)" textAnchor="middle" style={{ fill: "var(--bg)", fontSize: 9 }}>{c}</text>
        </g>
      ))}
    </g>
  );
  return (
    <Frame h={130} label="Ilustração: praticar em blocos contra intercalar tipos de exercício" caption="A, B e C são tipos de problema. Intercalar parece mais difícil na hora e costuma render mais depois.">
      {mk("AAABBBCCC", 42, "Em blocos")}
      {mk("ABCBCACAB", 98, "Intercalado")}
    </Frame>
  );
}

function MemoryTypes() {
  const box = (x: number, y: number, w: number, t: string, sub: string, strong = false) => (
    <g>
      <rect x={x} y={y} width={w} height="34" rx="9" fill={strong ? "var(--sage)" : "var(--line)"} opacity={strong ? 0.35 : 0.5} />
      <text x={x + w / 2} y={y + 15} {...T} textAnchor="middle" style={{ fill: "var(--ink)", fontSize: 10 }}>{t}</text>
      <text x={x + w / 2} y={y + 27} {...T} textAnchor="middle">{sub}</text>
    </g>
  );
  return (
    <Frame h={150} label="Mapa simples dos tipos de memória de longo prazo" caption="Um mapa didático: a divisão é útil para estudar, mas o cérebro não guarda cada tipo numa gaveta separada.">
      {box(100, 8, 120, "Longo prazo", "o que fica", true)}
      <path d="M160 42 V56 M80 56 H240 M80 56 V66 M240 56 V66" stroke="var(--muted)" strokeWidth="1" fill="none" />
      {box(18, 66, 124, "Explícita", "dá para contar")}
      {box(178, 66, 124, "Implícita", "só se mostra no fazer")}
      <path d="M80 100 V112 M40 112 H120 M40 112 V120 M120 112 V120 M240 100 V120" stroke="var(--muted)" strokeWidth="1" fill="none" />
      <text x="40" y="136" {...T} textAnchor="middle">fatos</text>
      <text x="120" y="136" {...T} textAnchor="middle">episódios</text>
      <text x="240" y="136" {...T} textAnchor="middle">habilidades, hábitos</text>
    </Frame>
  );
}

function Prediction() {
  const node = (x: number, y: number, t: string) => (
    <g>
      <rect x={x} y={y} width="104" height="32" rx="10" fill="var(--sage)" opacity="0.28" />
      <text x={x + 52} y={y + 20} {...T} textAnchor="middle" style={{ fill: "var(--ink)", fontSize: 10 }}>{t}</text>
    </g>
  );
  return (
    <Frame h={150} label="Ciclo: prever, perceber, comparar e ajustar" caption="Quando o que acontece difere do que se esperava, o erro de previsão serve de sinal para ajustar a próxima previsão.">
      {node(18, 20, "1. Prevê")}
      {node(198, 20, "2. Percebe")}
      {node(198, 98, "3. Compara")}
      {node(18, 98, "4. Ajusta")}
      <g stroke="var(--muted)" strokeWidth="1.2" fill="none" strokeLinecap="round">
        <path d="M124 36 H194" /><path d="M250 54 V94" /><path d="M194 114 H124" /><path d="M70 94 V54" />
      </g>
      <g fill="var(--muted)"><path d="M194 36 l-6 -3.5 v7z" /><path d="M250 94 l-3.5 -6 h7z" /><path d="M124 114 l6 -3.5 v7z" /><path d="M70 54 l-3.5 6 h7z" /></g>
    </Frame>
  );
}

function FocusBlocks() {
  const row = (y0: number, segs: [number, number, boolean][], label: string) => (
    <g>
      <text x="2" y={y0 - 12} {...T}>{label}</text>
      {segs.map(([a, b, f], i) => <rect key={i} x={14 + a * 3} y={y0 - 6} width={(b - a) * 3 - 2} height="22" rx="6" fill={f ? "var(--sage)" : "var(--muted)"} opacity={f ? 1 : 0.4} />)}
    </g>
  );
  return (
    <Frame h={130} label="Ilustração: uma hora com trocas de tarefa contra uma hora com um bloco protegido" caption="Cada troca tem um custo de retomada. Menos trocas deixam mais minutos de foco de verdade (ilustração).">
      {row(42, [[0, 8, true], [8, 12, false], [12, 18, true], [18, 24, false], [24, 30, true], [30, 36, false], [36, 41, true], [41, 47, false], [47, 53, true], [53, 60, false]].map(([a, b, f]) => [a as number, b as number, f as boolean]) as [number, number, boolean][], "Picotado: mensagens e abas")}
      {row(98, [[0, 50, true], [50, 54, false], [54, 60, true]], "Com um bloco protegido")}
    </Frame>
  );
}

function HabitCurve() {
  const x = (d: number) => 40 + (d / 120) * 266;
  const y = (v: number) => 20 + (1 - v) * 90;
  const f = (d: number) => 1 - Math.exp(-d / 32);
  const d1 = Array.from({ length: 49 }, (_, i) => `${i ? "L" : "M"}${x(i * 2.5).toFixed(1)} ${y(f(i * 2.5)).toFixed(1)}`).join(" ");
  return (
    <Frame label="Ilustração: o automatismo cresce rápido no início e depois estabiliza" caption="Baseado em Lally e colegas (2009): o tempo para estabilizar variou de 18 a 254 dias (mediana de 66). Faltar um dia não quebrou o processo.">
      {[0, 0.5, 1].map((t) => <line key={t} x1="38" x2="308" y1={y(t)} y2={y(t)} stroke="var(--line)" strokeWidth="0.6" />)}
      <path d={d1} fill="none" stroke="var(--sage)" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx={x(45)} cy={y(f(45) - 0.06)} r="3.6" fill="var(--muted)" />
      <text x={x(45) + 6} y={y(f(45) - 0.06) + 14} {...T}>um dia perdido</text>
      <text x="2" y={y(1) + 3} {...T}>automático</text>
      <text x="2" y={y(0) + 3} {...T}>esforço</text>
      {[0, 30, 66, 120].map((d) => <text key={d} x={x(d)} y="136" {...T} textAnchor="middle">{d === 0 ? "dia 0" : d === 66 ? "~66" : `${d}`}</text>)}
    </Frame>
  );
}

function UrgeWave() {
  const x = (m: number) => 22 + (m / 20) * 286;
  const y = (v: number) => 20 + (1 - v) * 90;
  const f = (m: number) => Math.exp(-Math.pow((m - 7) / 4.6, 2) * (m < 7 ? 1 : 0.5));
  const d = Array.from({ length: 41 }, (_, i) => `${i ? "L" : "M"}${x(i * 0.5).toFixed(1)} ${y(f(i * 0.5)).toFixed(1)}`).join(" ");
  return (
    <Frame label="Ilustração: a vontade sobe, chega a um pico e passa se não for alimentada" caption="Ilustração da técnica de “surfar a onda” (Bowen e Marlatt, 2009). O tempo varia de pessoa e situação; aqui são só alguns minutos.">
      <path d={d} fill="none" stroke="var(--sage)" strokeWidth="2.4" strokeLinecap="round" />
      <text x={x(7)} y={y(1) - 6} {...T} textAnchor="middle">pico</text>
      <text x={x(1)} y="132" {...T} textAnchor="middle">sobe</text>
      <text x={x(16)} y="132" {...T} textAnchor="middle">passa</text>
      <text x="2" y={y(0.5)} {...T}>vontade</text>
    </Frame>
  );
}

export function GuideFigure({ k }: { k: FigureKey }) {
  switch (k) {
    case "sleep-cycles": return <SleepCycles />;
    case "caffeine": return <Caffeine />;
    case "light-clock": return <LightClock />;
    case "forgetting": return <Forgetting />;
    case "spacing": return <Spacing />;
    case "interleaving": return <Interleaving />;
    case "memory-types": return <MemoryTypes />;
    case "prediction": return <Prediction />;
    case "focus-blocks": return <FocusBlocks />;
    case "habit-curve": return <HabitCurve />;
    case "urge-wave": return <UrgeWave />;
  }
}
