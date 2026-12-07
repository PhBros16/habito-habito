"use client";

import { motion } from "motion/react";
import { accentColor } from "../shared";
import { INK, Rise, Scene, clamp01, loop } from "./kit";
import type { VisualProps } from "./types";

/** Celular com notificações que vão sumindo: tempo longe das telas, menos redes sociais. */
export function Phone({ habit, frac, bursts, onBurstDone }: VisualProps) {
  const color = accentColor(habit.accent);
  const f = clamp01(frac);
  const left = 4 - Math.round(f * 4);
  return (
    <Scene color={color}>
      <rect x="32" y="14" width="32" height="64" rx="8" fill="var(--bg)" stroke="var(--ink)" strokeWidth="2.2" />
      <rect x="42" y="18" width="12" height="2.4" rx="1.2" fill="var(--ink)" opacity="0.5" />
      {[0, 1, 2, 3].map((i) => (
        <motion.rect key={i} x="37" y={28 + i * 11} width="22" height="8" rx="3.5" fill={color} initial={false} animate={{ opacity: i < left ? 0.85 : 0, x: i < left ? 0 : 14 }} transition={{ duration: 0.5 }} />
      ))}
      <motion.path d="M42 60 L48 66 L56 54" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" initial={false} animate={{ pathLength: left === 0 ? 1 : 0, opacity: left === 0 ? 1 : 0 }} transition={{ duration: 0.6 }} />
      {[[24, 30], [74, 40], [22, 58]].map(([x, y], i) => (
        <motion.circle key={i} cx={x} cy={y} r="3" fill={color} animate={{ opacity: f > 0.5 ? 0 : [0.9, 0.2, 0.9], x: f > 0.5 ? (x < 48 ? -10 : 10) : 0 }} transition={f > 0.5 ? { duration: 0.5 } : loop(2.4, i * 0.5)} />
      ))}
      <Rise bursts={bursts} onBurstDone={onBurstDone} color={color} origin={[48, 46]} spread={30} height={28} count={3} />
    </Scene>
  );
}
