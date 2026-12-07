"use client";

import { motion } from "motion/react";
import { accentColor } from "../shared";
import { INK, Rise, Scene, clamp01, loop } from "./kit";
import type { VisualProps } from "./types";

/** Orbe que inspira e expira em ritmo calmo; cada avanço acende um anel ao redor. */
export function Breath({ habit, frac, bursts, onBurstDone }: VisualProps) {
  const color = accentColor(habit.accent);
  const n = Math.round(clamp01(frac) * 5);
  return (
    <Scene color={color}>
      {[0, 1, 2, 3, 4].map((i) => (
        <motion.circle key={i} cx="48" cy="45" r={20 + i * 5} fill="none" stroke={color} strokeWidth="1.6" initial={false} animate={{ opacity: i < n ? 0.65 : 0.1 }} transition={{ duration: 0.6 }} />
      ))}
      <motion.circle cx="48" cy="45" r="16" fill={color} animate={{ scale: [0.7, 1.15, 0.7], opacity: [0.55, 0.9, 0.55] }} transition={loop(8)} style={{ transformOrigin: "48px 45px" }} />
      <motion.circle cx="48" cy="45" r="7" fill="var(--bg)" opacity="0.6" animate={{ scale: [0.7, 1.15, 0.7] }} transition={loop(8)} style={{ transformOrigin: "48px 45px" }} />
      <Rise bursts={bursts} onBurstDone={onBurstDone} color={color} origin={[48, 45]} spread={44} height={34} count={4} />
    </Scene>
  );
}
