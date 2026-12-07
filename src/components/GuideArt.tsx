"use client";

import { useId, type ReactNode } from "react";
import { motion } from "motion/react";
import { accentColor } from "./habits/shared";
import { loop } from "./habits/visuals/kit";
import type { GuideCategory } from "@/lib/guides";

const CAT_ACCENT: Record<GuideCategory, "sage" | "water" | "sand" | "lilac" | "rose" | "teal"> = {
  "Corpo e energia": "sage",
  "Atenção e mente": "water",
  "Hábitos e motivação": "sand",
  Aprendizado: "lilac",
  Emoções: "rose",
  "Decisões e mentalidade": "teal",
};

const INK = "var(--ink)";
const S = (w = 2) => ({ stroke: INK, strokeWidth: w, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none" });
const float = (d = 3, a = 2, delay = 0) => ({ animate: { y: [0, -a, 0] }, transition: loop(d, delay) });

type Art = (p: { c: string }) => ReactNode;

const ART: Record<string, Art> = {
  sono: ({ c }) => (
    <>
      <circle cx="104" cy="36" r="17" fill={c} />
      <circle cx="112" cy="30" r="15" fill="var(--bg)" />
      {[[40, 20], [64, 46], [128, 20], [30, 56], [142, 54]].map(([x, y], i) => (
        <motion.circle key={i} cx={x} cy={y} r="1.8" fill={INK} animate={{ opacity: [0.2, 0.8, 0.2] }} transition={loop(2.4, i * 0.5)} />
      ))}
      {[0, 1, 2].map((i) => (
        <motion.text key={i} x={56 + i * 10} y={50 - i * 9} fontSize={9 + i * 3} fill={INK} opacity="0.6" fontFamily="serif" animate={{ y: [0, -4, 0], opacity: [0.2, 0.7, 0.2] }} transition={loop(3, i * 0.6)}>z</motion.text>
      ))}
      <path d="M0 70 Q40 60 80 68 T160 64 V80 H0 Z" fill={c} opacity="0.5" />
    </>
  ),
  "luz-e-movimento": ({ c }) => (
    <>
      <motion.g style={{ transformOrigin: "120px 28px" }} animate={{ rotate: 360 }} transition={{ duration: 40, repeat: Infinity, ease: "linear" }}>
        {Array.from({ length: 10 }, (_, i) => <line key={i} x1="120" y1="12" x2="120" y2="7" {...S(2)} stroke={c} transform={`rotate(${i * 36} 120 28)`} />)}
      </motion.g>
      <circle cx="120" cy="28" r="10" fill={c} />
      <path d="M0 62 Q40 50 80 60 T160 56 V80 H0 Z" fill={c} opacity="0.45" />
      <motion.g animate={{ x: [-10, 90] }} transition={loop(7, 0, "linear")}>
        <circle cx="30" cy="42" r="4" fill={INK} />
        <line x1="30" y1="46" x2="30" y2="58" {...S(3)} />
        <motion.line x1="30" y1="58" x2="26" y2="68" {...S(3)} animate={{ x2: [26, 34, 26] }} transition={loop(0.8)} />
        <motion.line x1="30" y1="58" x2="34" y2="68" {...S(3)} animate={{ x2: [34, 26, 34] }} transition={loop(0.8)} />
      </motion.g>
    </>
  ),
  dopamina: ({ c }) => (
    <>
      {[[40, 50], [80, 30], [120, 50], [80, 62]].map(([x, y], i) => (
        <g key={i}>
          <line x1={x} y1={y} x2="80" y2="46" {...S(1.4)} opacity="0.4" />
          <motion.circle cx={x} cy={y} r="5" fill={c} animate={{ scale: [1, 1.3, 1] }} transition={loop(2, i * 0.4)} style={{ transformOrigin: `${x}px ${y}px` }} />
        </g>
      ))}
      <motion.circle cx="80" cy="46" r="9" fill={INK} animate={{ scale: [1, 1.15, 1] }} transition={loop(1.6)} style={{ transformOrigin: "80px 46px" }} />
      <motion.circle cx="80" cy="46" r="9" fill="none" stroke={c} strokeWidth="2" animate={{ scale: [1, 2.6], opacity: [0.8, 0] }} transition={loop(1.6, 0, "linear")} style={{ transformOrigin: "80px 46px" }} />
    </>
  ),
  "recompensar-processo": ({ c }) => (
    <>
      {[0, 1, 2, 3].map((i) => <rect key={i} x={28 + i * 26} y={62 - i * 11} width="22" height={18 + i * 11} rx="4" fill={c} opacity={0.35 + i * 0.18} />)}
      <motion.path d="M124 20 l3.4 7 7.6 1 -5.6 5.3 1.4 7.6 -6.8 -3.8 -6.8 3.8 1.4 -7.6 -5.6 -5.3 7.6 -1 Z" fill={c} {...float(2.4, 3)} />
    </>
  ),
  "excelencia-e-trivial": ({ c }) => (
    <>
      {Array.from({ length: 12 }, (_, i) => (
        <motion.rect key={i} x={14 + i * 11.5} width="7" rx="3.5" fill={i % 4 === 3 ? c : INK} opacity={i % 4 === 3 ? 1 : 0.55} initial={false} animate={{ y: 66 - (12 + i * 3.2), height: 12 + i * 3.2 }} transition={{ duration: 0.8, delay: i * 0.05 }} />
      ))}
    </>
  ),
  meditacao: ({ c }) => (
    <>
      {[0, 1, 2].map((i) => <motion.circle key={i} cx="80" cy="42" r={20 + i * 10} fill="none" stroke={c} strokeWidth="1.4" opacity={0.6 - i * 0.15} animate={{ scale: [1, 1.07, 1] }} transition={loop(5, i * 0.7)} style={{ transformOrigin: "80px 42px" }} />)}
      <ellipse cx="80" cy="66" rx="24" ry="4" fill={c} opacity="0.5" />
      <path d="M62 66 Q80 58 98 66 Q80 72 62 66 Z" fill={INK} />
      <path d="M72 66 Q70 48 80 43 Q90 48 88 66 Z" fill={INK} />
      <circle cx="80" cy="36" r="6" fill={INK} />
    </>
  ),
  memoria: ({ c }) => (
    <>
      {[[34, 30], [64, 50], [96, 28], [126, 52]].map(([x, y], i) => (
        <motion.g key={i} {...float(3.2, 3, i * 0.5)}>
          <rect x={x - 12} y={y - 10} width="24" height="20" rx="5" fill={i % 2 ? c : "var(--bg)"} stroke={INK} strokeWidth="1.6" />
          <line x1={x - 6} y1={y - 3} x2={x + 6} y2={y - 3} {...S(1.6)} opacity="0.6" />
          <line x1={x - 6} y1={y + 3} x2={x + 2} y2={y + 3} {...S(1.6)} opacity="0.6" />
        </motion.g>
      ))}
    </>
  ),
  "cerebro-plastico": ({ c }) => {
    const n: [number, number][] = [[30, 50], [60, 26], [84, 56], [112, 30], [134, 54]];
    return (
      <>
        {n.slice(0, -1).map(([x, y], i) => <line key={i} x1={x} y1={y} x2={n[i + 1][0]} y2={n[i + 1][1]} {...S(1.4)} opacity="0.35" />)}
        <motion.path d="M30 50 Q58 70 84 56" {...S(2)} stroke={c} initial={{ pathLength: 0 }} animate={{ pathLength: [0, 1, 1, 0] }} transition={loop(4)} />
        <motion.path d="M60 26 Q90 8 112 30" {...S(2)} stroke={c} initial={{ pathLength: 0 }} animate={{ pathLength: [0, 1, 1, 0] }} transition={loop(4, 1)} />
        {n.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5.5" fill={i % 2 ? c : INK} />)}
      </>
    );
  },
  procrastinacao: ({ c }) => (
    <>
      <circle cx="60" cy="42" r="24" fill="var(--bg)" stroke={INK} strokeWidth="2" />
      <motion.line x1="60" y1="42" x2="60" y2="26" {...S(2.4)} animate={{ rotate: 360 }} transition={loop(8, 0, "linear")} style={{ transformOrigin: "60px 42px" }} />
      <line x1="60" y1="42" x2="70" y2="46" {...S(2.4)} />
      <rect x="100" y="28" width="30" height="30" rx="8" fill="none" stroke={INK} strokeWidth="2" />
      <motion.path d="M107 43 l6 6 11 -12" {...S(3)} stroke={c} initial={{ pathLength: 0 }} animate={{ pathLength: [0, 1, 1, 0] }} transition={loop(4)} />
    </>
  ),
  ambiente: ({ c }) => (
    <>
      <rect x="22" y="58" width="116" height="6" rx="3" fill={INK} opacity="0.75" />
      <rect x="30" y="64" width="4" height="14" fill={INK} opacity="0.5" />
      <rect x="126" y="64" width="4" height="14" fill={INK} opacity="0.5" />
      <rect x="40" y="46" width="30" height="12" rx="2" fill={c} />
      <motion.g style={{ transformOrigin: "108px 58px" }} animate={{ rotate: [0, 3, -2, 0] }} transition={loop(4)}>
        <path d="M108 58 Q96 46 100 32 Q112 40 108 58 Z" fill={c} />
        <path d="M108 58 Q120 44 116 30 Q104 40 108 58 Z" fill={c} opacity="0.7" />
        <rect x="102" y="56" width="12" height="3" rx="1" fill={INK} />
      </motion.g>
      <line x1="80" y1="50" x2="88" y2="58" {...S(2)} opacity="0.3" />
    </>
  ),
  "redes-sociais": ({ c }) => (
    <>
      <rect x="62" y="12" width="36" height="62" rx="8" fill="var(--bg)" stroke={INK} strokeWidth="2" />
      {[0, 1, 2].map((i) => <rect key={i} x="68" y={22 + i * 14} width="24" height="9" rx="4" fill={c} opacity={0.8 - i * 0.2} />)}
      {[[34, 22], [124, 36], [30, 56]].map(([x, y], i) => (
        <motion.circle key={i} cx={x} cy={y} r="5" fill={c} animate={{ x: [0, (80 - x) * 0.25, 0], opacity: [1, 0.3, 1] }} transition={loop(3, i * 0.6)} />
      ))}
    </>
  ),
  "emocoes-e-amigdala": ({ c }) => (
    <>
      {[0, 1, 2].map((i) => <motion.circle key={i} cx="80" cy="42" r="14" fill="none" stroke={c} strokeWidth="2" initial={{ scale: 1, opacity: 0 }} animate={{ scale: [1, 3], opacity: [0.7, 0] }} transition={loop(3, i, "linear")} style={{ transformOrigin: "80px 42px" }} />)}
      <motion.path d="M80 54 C62 42 66 28 80 36 C94 28 98 42 80 54 Z" fill={c} animate={{ scale: [1, 1.12, 1] }} transition={loop(1.6)} style={{ transformOrigin: "80px 44px" }} />
    </>
  ),
  "lentes-e-reavaliacao": ({ c }) => (
    <>
      <circle cx="62" cy="40" r="22" fill={c} opacity="0.25" />
      <circle cx="98" cy="40" r="22" fill={c} opacity="0.5" />
      <motion.g animate={{ x: [0, 14, 0] }} transition={loop(5)}>
        <circle cx="62" cy="40" r="14" fill="var(--bg)" fillOpacity="0.5" stroke={INK} strokeWidth="2.2" />
        <line x1="72" y1="50" x2="82" y2="62" {...S(3)} />
      </motion.g>
    </>
  ),
  impulsos: ({ c }) => (
    <>
      <motion.path d="M0 58 Q20 58 34 40 T66 20 T100 44 T130 62 T160 62 V80 H0 Z" fill={c} opacity="0.45" animate={{ x: [-6, 6, -6] }} transition={loop(6)} />
      <path d="M0 66 Q40 56 80 66 T160 66 V80 H0 Z" fill={c} opacity="0.6" />
      <motion.g animate={{ x: [10, 110], y: [0, -14, 0] }} transition={loop(6)}>
        <circle cx="26" cy="36" r="4" fill={INK} />
        <line x1="26" y1="40" x2="26" y2="50" {...S(3)} />
        <line x1="14" y1="52" x2="40" y2="52" {...S(3)} />
      </motion.g>
    </>
  ),
  "decidir-e-desistir": ({ c }) => (
    <>
      <path d="M20 60 H64 Q80 60 92 40 T136 22" {...S(2.4)} stroke={c} />
      <path d="M64 60 Q90 60 104 66 T140 66" {...S(2.4)} opacity="0.4" strokeDasharray="3 5" />
      <motion.circle r="4.5" fill={INK} animate={{ cx: [20, 64, 92, 136], cy: [60, 60, 40, 22] }} transition={loop(5)} />
      <path d="M136 14 v14 M136 14 l10 4 -10 4" {...S(2)} />
    </>
  ),
  "genes-e-hab": ({ c }) => (
    <>
      {Array.from({ length: 11 }, (_, i) => {
        const x = 20 + i * 12;
        return (
          <motion.g key={i} animate={{ opacity: [0.4, 1, 0.4] }} transition={loop(2.4, i * 0.2)}>
            <line x1={x} y1={42 - 18 * Math.sin(i * 0.7)} x2={x} y2={42 + 18 * Math.sin(i * 0.7)} {...S(1.4)} opacity="0.4" />
            <circle cx={x} cy={42 - 18 * Math.sin(i * 0.7)} r="3.2" fill={c} />
            <circle cx={x} cy={42 + 18 * Math.sin(i * 0.7)} r="3.2" fill={INK} />
          </motion.g>
        );
      })}
    </>
  ),
  "piloto-automatico": ({ c }) => (
    <>
      <path d="M0 66 H160" {...S(2)} opacity="0.4" />
      <motion.g animate={{ x: [0, -20] }} transition={loop(0.9, 0, "linear")}>
        {Array.from({ length: 10 }, (_, i) => <rect key={i} x={i * 20} y="64" width="10" height="3" rx="1.5" fill={INK} opacity="0.4" />)}
      </motion.g>
      <rect x="52" y="40" width="56" height="20" rx="8" fill={c} />
      <rect x="70" y="30" width="26" height="14" rx="6" fill={c} opacity="0.7" />
      <circle cx="66" cy="62" r="6" fill={INK} /><circle cx="94" cy="62" r="6" fill={INK} />
      <path d="M130 22 l8 6 -8 6" {...S(2.2)} />
    </>
  ),
  "foco-e-trocas": ({ c }) => (
    <>
      {[[26, 22], [90, 22], [58, 48]].map(([x, y], i) => (
        <rect key={i} x={x} y={y} width="44" height="26" rx="6" fill={i === 2 ? c : "var(--bg)"} stroke={INK} strokeWidth="1.8" opacity={i === 2 ? 1 : 0.7} />
      ))}
      <motion.path d="M72 34 H88 M84 30 l4 4 -4 4" {...S(2)} animate={{ opacity: [0, 1, 0] }} transition={loop(2)} />
      <motion.path d="M96 48 L84 56 M88 56 h-6 v-6" {...S(2)} animate={{ opacity: [1, 0, 1] }} transition={loop(2)} />
    </>
  ),
  "voce-daqui-a-dez-anos": ({ c }) => (
    <>
      <path d="M0 62 Q50 56 80 52 T160 46 V80 H0 Z" fill={c} opacity="0.4" />
      <path d="M30 78 Q70 60 128 42" {...S(2)} strokeDasharray="1 5" />
      <line x1="128" y1="42" x2="128" y2="20" {...S(2)} />
      <motion.path d="M128 20 L146 26 L128 32 Z" fill={c} animate={{ skewY: [0, 6, -4, 0] }} transition={loop(2)} style={{ transformOrigin: "128px 26px" }} />
      <motion.circle r="4" fill={INK} animate={{ cx: [30, 128], cy: [78, 42] }} transition={loop(6)} />
    </>
  ),
  "habitos-na-pratica": ({ c }) => (
    <>
      <circle cx="80" cy="42" r="24" fill="none" stroke={INK} strokeWidth="1.6" opacity="0.3" strokeDasharray="2 5" />
      {[0, 1, 2].map((i) => {
        const a = (i * 120 - 90) * (Math.PI / 180);
        return <circle key={i} cx={80 + 24 * Math.cos(a)} cy={42 + 24 * Math.sin(a)} r="8" fill={i === 2 ? c : "var(--bg)"} stroke={INK} strokeWidth="1.8" />;
      })}
      <motion.g style={{ transformOrigin: "80px 42px" }} animate={{ rotate: 360 }} transition={loop(6, 0, "linear")}>
        <circle cx="80" cy="14" r="3.4" fill={c} stroke={INK} strokeWidth="1.2" />
      </motion.g>
    </>
  ),
  "aprender-fazendo": ({ c }) => (
    <>
      <rect x="34" y="16" width="56" height="52" rx="5" fill="var(--bg)" stroke={INK} strokeWidth="1.8" />
      {[0, 1, 2, 3].map((i) => <motion.path key={i} d={`M42 ${28 + i * 10} h38`} {...S(2)} stroke={i === 0 ? c : INK} opacity="0.6" initial={{ pathLength: 0 }} animate={{ pathLength: [0, 1, 1] }} transition={loop(4, i * 0.6)} />)}
      <motion.g animate={{ x: [0, 4, 0], rotate: [38, 32, 38] }} transition={loop(1.4)} style={{ transformOrigin: "110px 30px" }}>
        <rect x="106" y="20" width="6" height="30" rx="2" fill={c} />
        <path d="M106 50 h6 l-3 8 Z" fill={INK} />
      </motion.g>
    </>
  ),
  "cerebro-preve": ({ c }) => (
    <>
      <path d="M20 42 Q80 4 140 42 Q80 80 20 42 Z" fill="var(--bg)" stroke={INK} strokeWidth="2" />
      <motion.g animate={{ x: [-8, 8, -8] }} transition={loop(5)}>
        <circle cx="80" cy="42" r="14" fill={c} />
        <circle cx="80" cy="42" r="6" fill={INK} />
      </motion.g>
      <motion.path d="M146 28 q8 6 0 14" {...S(2)} animate={{ opacity: [0, 1, 0] }} transition={loop(2.4)} />
    </>
  ),
  "pensar-melhor": ({ c }) => (
    <>
      <motion.g {...float(3, 3)}>
        <path d="M80 12 C64 12 58 28 68 38 C72 42 72 46 72 50 H88 C88 46 88 42 92 38 C102 28 96 12 80 12 Z" fill={c} />
        <rect x="73" y="52" width="14" height="5" rx="2" fill={INK} />
      </motion.g>
      {[[40, 24, 3], [122, 24, 3], [30, 52, 2], [132, 52, 2]].map(([x, y, r], i) => (
        <motion.circle key={i} cx={x} cy={y} r={r} fill={INK} opacity="0.5" animate={{ opacity: [0.15, 0.7, 0.15] }} transition={loop(2.6, i * 0.5)} />
      ))}
    </>
  ),
  marshmallow: ({ c }) => (
    <>
      <ellipse cx="80" cy="64" rx="34" ry="5" fill={c} opacity="0.5" />
      <motion.g {...float(2.4, 2)}>
        <rect x="64" y="34" width="32" height="26" rx="10" fill="var(--bg)" stroke={INK} strokeWidth="2" />
        <circle cx="74" cy="46" r="1.8" fill={INK} /><circle cx="86" cy="46" r="1.8" fill={INK} />
        <path d="M76 52 q4 3 8 0" {...S(1.6)} />
      </motion.g>
      <circle cx="122" cy="40" r="14" fill="none" stroke={INK} strokeWidth="2" />
      <motion.line x1="122" y1="40" x2="122" y2="30" {...S(2)} animate={{ rotate: 360 }} transition={loop(6, 0, "linear")} style={{ transformOrigin: "122px 40px" }} />
    </>
  ),
  autodistanciamento: ({ c }) => (
    <>
      {[0, 1, 2].map((i) => <motion.circle key={i} cx="80" cy="42" r={12 + i * 12} fill="none" stroke={c} strokeWidth="1.6" opacity={0.7 - i * 0.2} animate={{ scale: [0.8, 1.05, 0.8] }} transition={loop(6, i * 0.5)} style={{ transformOrigin: "80px 42px" }} />)}
      <circle cx="80" cy="42" r="4" fill={INK} />
      <line x1="80" y1="46" x2="80" y2="56" {...S(2.6)} />
    </>
  ),
  gratidao: ({ c }) => (
    <>
      <motion.path d="M80 62 C48 42 56 18 80 32 C104 18 112 42 80 62 Z" fill={c} animate={{ scale: [1, 1.06, 1] }} transition={loop(2.4)} style={{ transformOrigin: "80px 44px" }} />
      {[[34, 24], [128, 30], [46, 60], [118, 62]].map(([x, y], i) => (
        <motion.path key={i} d={`M${x} ${y - 5} L${x + 1.5} ${y - 1.5} L${x + 5} ${y} L${x + 1.5} ${y + 1.5} L${x} ${y + 5} L${x - 1.5} ${y + 1.5} L${x - 5} ${y} L${x - 1.5} ${y - 1.5} Z`} fill={INK} opacity="0.55" animate={{ scale: [0.5, 1.1, 0.5], opacity: [0.2, 0.7, 0.2] }} transition={loop(2.8, i * 0.6)} style={{ transformOrigin: `${x}px ${y}px` }} />
      ))}
    </>
  ),
};

ART["gostar-de-estudar"] = ({ c }) => (
  <>
    <path d="M40 62 V24 Q60 18 80 28 Q100 18 120 24 V62 Q100 56 80 66 Q60 56 40 62 Z" fill="var(--bg)" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
    <line x1="80" y1="28" x2="80" y2="66" {...S(1.6)} />
    <motion.path d="M80 18 C70 10 66 2 74 2 C78 2 80 6 80 6 C80 6 82 2 86 2 C94 2 90 10 80 18 Z" fill={c} animate={{ scale: [1, 1.2, 1], y: [0, -3, 0] }} transition={loop(2)} style={{ transformOrigin: "80px 10px" }} />
  </>
);
const ALIAS: Record<string, string> = {
  "o-que-e-memoria": "memoria",
  "melhorar-a-memoria": "memoria",
  "neurociencia-do-aprendizado": "aprender-fazendo",
  neuroplasticidade: "cerebro-plastico",
  "cerebro-preve-o-mundo": "cerebro-preve",
};

/** Gravura animada do guia, no estilo dos visuais de hábito. Sem arte própria, usa um padrão da categoria. */
export function GuideArt({ id, category, height = 80 }: { id: string; category: GuideCategory; height?: number }) {
  const clip = useId();
  const color = accentColor(CAT_ACCENT[category]);
  const Draw = ART[ALIAS[id] ?? id];
  return (
    <div className="flex items-center justify-center overflow-hidden rounded-[18px]" style={{ height, background: `color-mix(in srgb, ${color} 12%, transparent)` }} aria-hidden>
      <svg viewBox="0 0 160 80" height="100%" preserveAspectRatio="xMidYMid meet" className="block max-w-full">
        <defs>
          <clipPath id={clip}>
            <rect width="160" height="80" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clip})`}>{Draw ? <Draw c={color} /> : <circle cx="80" cy="40" r="20" fill={color} opacity="0.5" />}</g>
      </svg>
    </div>
  );
}
