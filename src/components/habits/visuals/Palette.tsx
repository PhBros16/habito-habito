"use client";

import { motion } from "motion/react";
import { accentColor } from "../shared";
import { INK, Rise, Scene, SPR, clamp01, loop } from "./kit";
import type { VisualProps } from "./types";

const STROKES: { d: string; c: string | null; w: number }[] = [
  { d: "M18 30 Q32 18 46 30 T74 28", c: null, w: 5 },
  { d: "M18 44 Q34 36 50 46 T78 42", c: "water", w: 5 },
  { d: "M20 58 Q36 50 52 60 T76 56", c: "sun", w: 5 },
  { d: "M22 70 Q36 64 50 72 T72 68", c: "rose", w: 4 },
];

/** Tela em branco que ganha pinceladas coloridas; o pincel acompanha o progresso. */
export function Palette({ habit, frac, bursts, onBurstDone }: VisualProps) {
  const color = accentColor(habit.accent);
  const f = clamp01(frac) * STROKES.length;
  const k = Math.min(STROKES.length - 1, Math.floor(f));
  const tip: [number, number][] = [[46, 30], [50, 46], [52, 60], [50, 72]];
  return (
    <Scene color={color}>
      <rect x="12" y="14" width="72" height="64" rx="5" fill="var(--bg)" stroke={INK(14)} />
      {STROKES.map((s, i) => (
        <motion.path key={i} d={s.d} fill="none" stroke={s.c ? accentColor(s.c as never) : color} strokeWidth={s.w} strokeLinecap="round" initial={false} animate={{ pathLength: clamp01(f - i), opacity: f - i > 0 ? 0.85 : 0 }} transition={{ duration: 0.8, ease: "easeOut" }} />
      ))}
      <motion.g initial={false} animate={{ x: tip[k][0], y: tip[k][1] }} transition={SPR}>
        <motion.g animate={{ rotate: [0, -6, 4, 0] }} transition={loop(1.2)} style={{ transformOrigin: "0px 0px" }}>
          <g transform="rotate(35)">
            <path d="M-2 0 Q0 -4 2 0 L2 5 L-2 5 Z" fill={color} />
            <rect x="-1.6" y="5" width="3.2" height="14" rx="1.4" fill="var(--ink)" opacity="0.8" />
          </g>
        </motion.g>
      </motion.g>
      <Rise bursts={bursts} onBurstDone={onBurstDone} color={color} origin={[tip[k][0], tip[k][1]]} spread={18} height={22} count={3} d="M0 -2.4 A2.4 2.4 0 1 1 0 2.4 A2.4 2.4 0 1 1 0 -2.4" />
    </Scene>
  );
}
