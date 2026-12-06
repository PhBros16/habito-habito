"use client";

import { motion } from "motion/react";
import { accentColor } from "../shared";
import { INK, Rise, Scene, SPR, clamp01, loop } from "./kit";
import type { VisualProps } from "./types";

const wave = (o: number, a: number) => `M${o} 56 q6 -${a} 12 0 t12 0 t12 0 t12 0 t12 0 V86 H${o} Z`;

/** Nadador numa raia: braçada em ciclo, ondas deslizando, bolhas a cada avanço. */
export function Swimmer({ habit, value, frac, bursts, onBurstDone }: VisualProps) {
  const color = accentColor(habit.accent);
  const x = 12 + clamp01(frac) * 52;
  const T = value > 0 ? 1.1 : 2;
  return (
    <Scene color={color}>
      <rect x="0" y="52" width="96" height="32" fill={color} opacity="0.18" />
      <g opacity="0.8">
        {[0, 12, 24, 36, 48, 60, 72, 84].map((o) => (
          <rect key={o} x={o + 2} y="45" width="8" height="3.2" rx="1.6" fill={color} />
        ))}
      </g>
      <line x1="0" y1="46.6" x2="96" y2="46.6" stroke={INK(14)} strokeWidth="0.8" />
      <motion.g initial={false} animate={{ x }} transition={SPR}>
        <motion.g animate={{ y: [0, -1.2, 0] }} transition={loop(T)}>
          <line x1="-12" y1="57" x2="0" y2="56" stroke="var(--ink)" strokeWidth="4.4" strokeLinecap="round" />
          <circle cx="4" cy="55" r="4.4" fill="var(--ink)" />
          <circle cx="5.6" cy="54" r="1.5" fill="var(--bg)" opacity="0.55" />
          <motion.g style={{ transformOrigin: "-3px 55px" }} animate={{ rotate: [-160, 20] }} transition={{ duration: T, repeat: Infinity, ease: "linear" }}>
            <line x1="-3" y1="55" x2="-3" y2="43" stroke="var(--ink)" strokeWidth="3" strokeLinecap="round" />
          </motion.g>
        </motion.g>
      </motion.g>
      <motion.g animate={{ x: [0, -24] }} transition={loop(value > 0 ? 1.6 : 3.4, 0, "linear")}>
        <path d={wave(0, 4)} fill={color} opacity="0.35" />
        <path d={wave(48, 4)} fill={color} opacity="0.35" />
        <path d={wave(96, 4)} fill={color} opacity="0.35" />
      </motion.g>
      <motion.g animate={{ x: [-24, 0] }} transition={loop(value > 0 ? 2.2 : 4.2, 0, "linear")}>
        <path d={`${wave(-24, 3).replace("V86", "V86")}`} fill={color} opacity="0.3" transform="translate(0 7)" />
        <path d={wave(24, 3)} fill={color} opacity="0.3" transform="translate(0 7)" />
        <path d={wave(72, 3)} fill={color} opacity="0.3" transform="translate(0 7)" />
      </motion.g>
      <Rise bursts={bursts} onBurstDone={onBurstDone} color={color} origin={[x, 74]} spread={20} height={26} count={4} d="M0 -2.2 A2.2 2.2 0 1 1 0 2.2 A2.2 2.2 0 1 1 0 -2.2" />
    </Scene>
  );
}
