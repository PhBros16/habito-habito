"use client";

import { motion } from "motion/react";
import { accentColor } from "../shared";
import { INK, Rise, Scene, SPR, clamp01, loop } from "./kit";
import type { VisualProps } from "./types";

const spokes = [0, 60, 120];
const Wheel = ({ cx, T }: { cx: number; T: number }) => (
  <g>
    <circle cx={cx} cy="0" r="9" fill="none" stroke="var(--ink)" strokeWidth="2" />
    <motion.g style={{ transformOrigin: `${cx}px 0px` }} animate={{ rotate: 360 }} transition={{ duration: T, repeat: Infinity, ease: "linear" }}>
      {spokes.map((a) => (
        <line key={a} x1={cx - 8} y1="0" x2={cx + 8} y2="0" stroke="var(--ink)" strokeWidth="0.9" opacity="0.6" transform={`rotate(${a} ${cx} 0)`} />
      ))}
      <circle cx={cx + 6} cy="0" r="1.2" fill="var(--bg)" stroke="var(--ink)" strokeWidth="0.8" />
    </motion.g>
  </g>
);

/** Ciclista pedalando por colinas em paralaxe; as rodas têm raios, então o giro é legível. */
export function Bike({ habit, value, frac, bursts, onBurstDone }: VisualProps) {
  const color = accentColor(habit.accent);
  const active = value > 0;
  const T = active ? 0.7 : 1.6;
  const x = 8 + clamp01(frac) * 40;
  return (
    <Scene color={color}>
      <circle cx="74" cy="24" r="8" fill={color} opacity="0.35" />
      <motion.g animate={{ x: [0, -48] }} transition={loop(active ? 8 : 18, 0, "linear")}>
        {[0, 48, 96].map((o) => (
          <path key={o} d={`M${o} 68 Q${o + 12} 40 ${o + 24} 56 T${o + 48} 68 V84 H${o} Z`} fill={color} opacity="0.24" />
        ))}
      </motion.g>
      <rect x="0" y="72" width="96" height="12" fill={color} opacity="0.5" />
      <motion.g animate={{ x: [0, -24] }} transition={loop(active ? 0.8 : 2, 0, "linear")}>
        {[0, 24, 48, 72, 96].map((o) => (
          <rect key={o} x={o + 4} y="78" width="10" height="2" rx="1" fill="var(--bg)" opacity="0.7" />
        ))}
      </motion.g>
      <motion.g initial={false} animate={{ x }} transition={SPR}>
        <g transform="translate(0 63)">
          <ellipse cx="14" cy="9" rx="20" ry="2" fill="var(--ink)" opacity="0.12" />
          <Wheel cx={0} T={T} />
          <Wheel cx={26} T={T} />
          <path d="M0 0 L9 -12 L20 -12 L26 0 M9 -12 L13 0 L20 -12 M20 -12 L19 -17 M16 -17 L22 -17" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M6 -13 h7" stroke="var(--ink)" strokeWidth="2.2" strokeLinecap="round" />
          <motion.g animate={{ y: [0, -0.8, 0] }} transition={loop(T / 2)}>
            <line x1="10" y1="-14" x2="17" y2="-27" stroke="var(--ink)" strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="19" cy="-32" r="4.2" fill="var(--ink)" />
            <line x1="16" y1="-25" x2="21" y2="-17" stroke="var(--ink)" strokeWidth="2.4" strokeLinecap="round" />
            <motion.g style={{ transformOrigin: "10px -14px" }} animate={{ rotate: [-18, 22, -18] }} transition={loop(T)}>
              <line x1="10" y1="-14" x2="13" y2="-2" stroke="var(--ink)" strokeWidth="2.8" strokeLinecap="round" />
            </motion.g>
          </motion.g>
        </g>
      </motion.g>
      <Rise bursts={bursts} onBurstDone={onBurstDone} color={color} origin={[x, 72]} spread={14} height={16} count={4} d="M0 -2 A2 2 0 1 1 0 2 A2 2 0 1 1 0 -2" />
    </Scene>
  );
}
