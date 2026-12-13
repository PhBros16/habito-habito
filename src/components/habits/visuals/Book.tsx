"use client";

import { motion } from "motion/react";
import { accentColor } from "../shared";
import { Rise, Scene, SPR, clamp01, loop } from "./kit";
import type { VisualProps } from "./types";

const SP = 48; // lombada
const TOP = 34;
const H = 38;
const W = 33;
const LINES = [0, 1, 2, 3, 4, 5];

/** Uma página aberta (lado: -1 esquerda, 1 direita) com linhas de texto; `lit` pinta as linhas já lidas. */
function Page({ side, lit, color }: { side: -1 | 1; lit: boolean; color: string }) {
  const x = side < 0 ? SP - W : SP;
  return (
    <g>
      <rect x={x} y={TOP} width={W} height={H} rx="3" fill="var(--surface)" stroke="var(--line)" strokeWidth="0.8" />
      {LINES.map((i) => (
        <rect key={i} x={x + 4.5} y={TOP + 6 + i * 5.2} width={i === 5 ? 13 : W - 9} height="1.7" rx="0.85" fill={lit ? color : "var(--line)"} opacity={lit ? 0.75 : 0.9} />
      ))}
    </g>
  );
}

/** Livro aberto: a pilha lida cresce à esquerda, a restante afina à direita e cada toque vira uma página. */
export function Book({ habit, frac, bursts, onBurstDone }: VisualProps) {
  const color = accentColor(habit.accent);
  const f = clamp01(frac);
  const left = 1.2 + f * 4.6;
  const right = 1.2 + (1 - f) * 4.6;
  return (
    <Scene color={color} bg={0.12}>
      {/* luz de leitura */}
      <motion.circle cx="76" cy="28" r="16" fill={color} opacity="0.16" animate={{ opacity: [0.12, 0.22, 0.12] }} transition={loop(4)} />
      <circle cx="76" cy="28" r="4" fill={color} opacity="0.55" />
      <rect x="0" y="76" width="96" height="8" fill={color} opacity="0.28" />
      <motion.g animate={{ y: [0, -0.8, 0] }} transition={loop(3.6)}>
        {/* capa e espessura das pilhas */}
        <rect x={SP - W - 3} y={TOP + 2} width={W * 2 + 6} height={H + 3} rx="5" fill={color} opacity="0.5" />
        <motion.rect initial={false} animate={{ height: left }} transition={SPR} x={SP - W + 1} y={TOP + H} width={W - 1} fill={color} opacity="0.55" />
        <motion.rect initial={false} animate={{ height: right }} transition={SPR} x={SP} y={TOP + H} width={W - 1} fill={color} opacity="0.3" />
        <Page side={-1} lit color={color} />
        <Page side={1} lit={false} color={color} />
        <line x1={SP} y1={TOP} x2={SP} y2={TOP + H} stroke="var(--line)" strokeWidth="1" />
        {/* fita marcadora */}
        <path d={`M${SP + 8} ${TOP - 4} h4 v${H * 0.72} l-2 -2.4 l-2 2.4 Z`} fill={color} />
        {/* páginas virando */}
        {bursts.map((b) => (
          <motion.g
            key={b.id}
            style={{ transformOrigin: `${SP}px ${TOP + H / 2}px` }}
            initial={{ scaleX: b.dir > 0 ? 1 : -1 }}
            animate={{ scaleX: b.dir > 0 ? -1 : 1 }}
            transition={{ duration: 0.55, delay: b.delay, ease: [0.45, 0, 0.2, 1] }}
            onAnimationComplete={() => onBurstDone(b.id)}
          >
            <Page side={1} lit={false} color={color} />
          </motion.g>
        ))}
      </motion.g>
      <Rise bursts={bursts} onBurstDone={onBurstDone} color={color} origin={[SP, TOP - 2]} spread={26} height={22} count={3} />
    </Scene>
  );
}
