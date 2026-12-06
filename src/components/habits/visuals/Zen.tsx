"use client";

import { motion } from "motion/react";
import { accentColor } from "../shared";
import { INK, Rise, Scene, clamp01, loop } from "./kit";
import type { VisualProps } from "./types";

/** Figura sentada em meditação. A aura respira devagar e ganha camadas conforme a meta avança. */
export function Zen({ habit, frac, bursts, onBurstDone }: VisualProps) {
  const color = accentColor(habit.accent);
  const f = clamp01(frac);
  const ink = "var(--ink)";
  return (
    <Scene color={color}>
      <motion.circle cx="48" cy="48" r="24" fill={color} initial={false} animate={{ opacity: 0.1 + f * 0.22, scale: [1, 1.09, 1] }} transition={{ opacity: { duration: 0.8 }, scale: loop(5.5) }} style={{ transformOrigin: "48px 48px" }} />
      {[0, 1, 2].map((i) => (
        <motion.circle
          key={i}
          cx="48"
          cy="48"
          r={30 + i * 9}
          fill="none"
          stroke={color}
          strokeWidth="1.2"
          initial={false}
          animate={{ opacity: f * 3 > i ? 0.55 - i * 0.12 : 0.08, scale: [1, 1.05, 1] }}
          transition={{ opacity: { duration: 0.8 }, scale: loop(5.5, 0.7 * (i + 1)) }}
          style={{ transformOrigin: "48px 48px" }}
        />
      ))}
      <ellipse cx="48" cy="72" rx="26" ry="4.5" fill={color} opacity="0.5" />
      <motion.g animate={{ y: [0, -1.2, 0] }} transition={loop(5.5)}>
        <path d="M27 70 Q48 60 69 70 Q48 77 27 70 Z" fill={ink} opacity="0.88" />
        <motion.g style={{ transformOrigin: "48px 70px" }} animate={{ scaleY: [1, 1.035, 1], scaleX: [1, 1.02, 1] }} transition={loop(5.5)}>
          <path d="M39 70 Q36 50 48 45 Q60 50 57 70 Z" fill={ink} opacity="0.92" />
          <path d="M41 50 Q31 60 36 69" stroke={ink} strokeWidth="3.4" strokeLinecap="round" fill="none" opacity="0.8" />
          <path d="M55 50 Q65 60 60 69" stroke={ink} strokeWidth="3.4" strokeLinecap="round" fill="none" opacity="0.8" />
        </motion.g>
        <circle cx="48" cy="38" r="6.2" fill={ink} />
        <path d="M45 36.5 Q46.5 35.6 48 36.5" stroke="var(--bg)" strokeWidth="0.9" fill="none" strokeLinecap="round" opacity="0.6" />
      </motion.g>
      <line x1="14" y1="76" x2="82" y2="76" stroke={INK(6)} strokeWidth="1" />
      <Rise bursts={bursts} onBurstDone={onBurstDone} color={color} origin={[48, 56]} spread={44} height={40} count={5} />
    </Scene>
  );
}
