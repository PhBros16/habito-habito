"use client";

import { motion } from "motion/react";
import { accentColor } from "../shared";
import { INK, Rise, Scene, SPR, clamp01, loop } from "./kit";
import type { VisualProps } from "./types";

/** Sol que nasce atrás das colinas: sobe, abre raios e dissolve nuvens conforme a meta. */
export function Sun({ habit, value, frac, bursts, onBurstDone }: VisualProps) {
  const color = accentColor(habit.accent);
  const f = clamp01(frac);
  const y = 74 - f * 38;
  return (
    <Scene color={color} bg={0.12}>
      <motion.g initial={false} animate={{ y }} transition={SPR}>
        <motion.circle cx="48" cy="0" r="22" fill={color} initial={false} animate={{ opacity: 0.12 + f * 0.25, scale: [1, 1.08, 1] }} transition={{ opacity: { duration: 0.8 }, scale: loop(4) }} style={{ transformOrigin: "48px 0px" }} />
        <motion.g style={{ transformOrigin: "48px 0px" }} animate={{ rotate: 360 }} transition={{ duration: 40, repeat: Infinity, ease: "linear" }}>
          {Array.from({ length: 12 }, (_, i) => (
            <motion.line key={i} x1="48" y1="-16" x2="48" y2={-16 - (i % 2 ? 4 : 7) - f * 3} stroke={color} strokeWidth="2.2" strokeLinecap="round" transform={`rotate(${i * 30} 48 0)`} />
          ))}
        </motion.g>
        <circle cx="48" cy="0" r="11" fill={color} />
      </motion.g>
      <motion.g animate={{ x: [-6, 6, -6] }} transition={loop(9)}>
        <g opacity={1 - f * 0.7}>
          <ellipse cx="22" cy="30" rx="11" ry="4" fill="var(--bg)" opacity="0.85" />
          <ellipse cx="28" cy="27" rx="7" ry="4" fill="var(--bg)" opacity="0.85" />
          <ellipse cx="76" cy="44" rx="9" ry="3.4" fill="var(--bg)" opacity="0.7" />
        </g>
      </motion.g>
      <path d="M0 72 Q20 60 40 70 T96 66 V84 H0 Z" fill={color} opacity="0.5" />
      <path d="M0 78 Q24 70 48 77 T96 75 V84 H0 Z" fill={color} opacity="0.75" />
      <Rise bursts={bursts} onBurstDone={onBurstDone} color={color} origin={[48, y]} spread={40} height={30} count={5} />
    </Scene>
  );
}
