"use client";

import { motion } from "motion/react";
import { accentColor } from "../shared";
import { INK, Rise, Scene, SPR, clamp01, loop } from "./kit";
import type { VisualProps } from "./types";
import { useId } from "react";

/** Xícara que enche, solta vapor e recebe uma gota a cada avanço (café, chá, infusões). */
export function Cup({ habit, frac, bursts, onBurstDone }: VisualProps) {
  const id = useId();
  const color = accentColor(habit.accent);
  const f = clamp01(frac);
  const top = 70 - f * 26;
  return (
    <Scene color={color}>
      <clipPath id={id}>
        <path d="M28 40 H68 L64 70 Q63 76 57 76 H39 Q33 76 32 70 Z" />
      </clipPath>
      <ellipse cx="48" cy="78" rx="30" ry="3.4" fill={color} opacity="0.5" />
      {[0, 1, 2].map((i) => (
        <motion.path
          key={i}
          d={`M${40 + i * 8} 36 q-4 -6 0 -11 t0 -11`}
          fill="none"
          stroke="var(--ink)"
          strokeWidth="1.8"
          strokeLinecap="round"
          initial={false}
          animate={{ y: [0, -8], opacity: [0, 0.3 + f * 0.3, 0] }}
          transition={loop(3 + i * 0.6, i * 0.8, "linear")}
        />
      ))}
      <path d="M66 46 q14 0 14 10 q0 10 -15 10" fill="none" stroke="var(--ink)" strokeWidth="3.4" strokeLinecap="round" opacity="0.85" />
      <path d="M28 40 H68 L64 70 Q63 76 57 76 H39 Q33 76 32 70 Z" fill="var(--bg)" />
      <g clipPath={`url(#${id})`}>
        <motion.g initial={false} animate={{ y: top }} transition={{ type: "spring", stiffness: 60, damping: 16 }}>
          <motion.path d="M20 0 q7 -3 14 0 t14 0 t14 0 t14 0 V50 H20 Z" fill={color} animate={{ x: [0, -14] }} transition={loop(2.4, 0, "linear")} />
        </motion.g>
      </g>
      <path d="M28 40 H68 L64 70 Q63 76 57 76 H39 Q33 76 32 70 Z" fill="none" stroke="var(--ink)" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M26 40 H70" stroke="var(--ink)" strokeWidth="2.6" strokeLinecap="round" />
      {bursts.map((b) => (
        <motion.circle
          key={b.id}
          cx={44 + b.r[0] * 8}
          r="2.4"
          fill={color}
          initial={{ cy: 12, opacity: 0 }}
          animate={b.dir > 0 ? { cy: [12, top + 2], opacity: [0, 1, 0] } : { opacity: 0 }}
          transition={{ duration: 0.8, delay: b.delay, ease: "easeIn" }}
          onAnimationComplete={() => onBurstDone(b.id)}
        />
      ))}
    </Scene>
  );
}
