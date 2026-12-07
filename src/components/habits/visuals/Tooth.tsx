"use client";

import { motion } from "motion/react";
import { accentColor } from "../shared";
import { INK, Rise, Scene, clamp01, loop } from "./kit";
import type { VisualProps } from "./types";

/** Dente que vai brilhando; cada avanço solta uma faísca de limpeza. */
export function Tooth({ habit, frac, bursts, onBurstDone }: VisualProps) {
  const color = accentColor(habit.accent);
  const f = clamp01(frac);
  const sp: [number, number][] = [[34, 28], [66, 36], [58, 66], [30, 58]];
  return (
    <Scene color={color}>
      <motion.g animate={{ y: [0, -1.5, 0] }} transition={loop(3)}>
        <path d="M30 34 C30 22 44 22 48 28 C52 22 66 22 66 34 C66 46 62 52 61 64 C60 72 54 72 52 64 C51 58 49 56 48 56 C47 56 45 58 44 64 C42 72 36 72 35 64 C34 52 30 46 30 34 Z" fill="var(--bg)" stroke="var(--ink)" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M36 32 Q36 28 42 28" stroke={color} strokeWidth="2.2" strokeLinecap="round" fill="none" opacity={0.4 + f * 0.6} />
      </motion.g>
      {sp.map(([x, y], i) => (
        <motion.path key={i} d={`M${x} ${y - 5} L${x + 1.5} ${y - 1.5} L${x + 5} ${y} L${x + 1.5} ${y + 1.5} L${x} ${y + 5} L${x - 1.5} ${y + 1.5} L${x - 5} ${y} L${x - 1.5} ${y - 1.5} Z`} fill={color} initial={false} animate={f * 4 > i ? { scale: [0.4, 1.2, 0.8], opacity: [0.2, 1, 0.7] } : { scale: 0, opacity: 0 }} transition={f * 4 > i ? loop(2.2, i * 0.4) : { duration: 0.3 }} style={{ transformOrigin: `${x}px ${y}px` }} />
      ))}
      <Rise bursts={bursts} onBurstDone={onBurstDone} color={color} origin={[48, 44]} spread={36} height={30} count={4} />
    </Scene>
  );
}
