"use client";

import { motion } from "motion/react";
import { accentColor } from "../shared";
import { INK, Rise, Scene, SPR, clamp01, loop } from "./kit";
import type { VisualProps } from "./types";

const TOES: [number, number, number][] = [[28, 44, -24], [40, 32, -8], [56, 32, 8], [68, 44, 24]];

/** Pata que acende dedo a dedo; o último a acender é a almofada. Cuidados com pet, passeios. */
export function Paw({ habit, frac, bursts, onBurstDone }: VisualProps) {
  const color = accentColor(habit.accent);
  const n = Math.round(clamp01(frac) * 5);
  const lit = (i: number) => i < n;
  const fill = (i: number) => (lit(i) ? color : INK(10));
  return (
    <Scene color={color}>
      <motion.g animate={{ y: [0, -1.5, 0] }} transition={loop(3)}>
        {TOES.map(([x, y, r], i) => (
          <motion.ellipse key={i} cx={x} cy={y} rx="6" ry="8" transform={`rotate(${r} ${x} ${y})`} initial={false} animate={{ fill: fill(i), scale: lit(i) ? [1, 1.18, 1] : 1 }} transition={{ duration: 0.5 }} style={{ transformOrigin: `${x}px ${y}px` }} />
        ))}
        <motion.path d="M48 50 C36 50 28 62 32 70 C35 76 42 73 48 73 C54 73 61 76 64 70 C68 62 60 50 48 50 Z" initial={false} animate={{ fill: fill(4) }} transition={{ duration: 0.6 }} />
      </motion.g>
      <Rise bursts={bursts} onBurstDone={onBurstDone} color={color} origin={[48, 52]} spread={40} height={34} count={4} d="M0 3 C-5 -1 -4 -5 0 -3 C4 -5 5 -1 0 3 Z" size={1} />
    </Scene>
  );
}
