"use client";

import { motion } from "motion/react";
import { accentColor } from "../shared";
import { Scene, SPR, clamp01, loop } from "./kit";
import type { VisualProps } from "./types";

const STARS = [[12, 20], [28, 46], [20, 70], [78, 40], [66, 64], [86, 74], [40, 14], [58, 30]];

/** Foguete que sobe em direção a um planeta; as estrelas descem e a chama vibra. */
export function Rocket({ habit, value, frac, bursts, onBurstDone }: VisualProps) {
  const color = accentColor(habit.accent);
  const f = clamp01(frac);
  const y = 66 - f * 30;
  return (
    <Scene color={color} bg={0.14}>
      <motion.g animate={{ y: [0, 78] }} transition={loop(value > 0 ? 2.4 : 6, 0, "linear")}>
        {[0, -78].map((o) => (
          <g key={o} transform={`translate(0 ${o})`}>
            {STARS.map(([x, sy], i) => (
              <circle key={i} cx={x} cy={sy} r={i % 3 === 0 ? 1.4 : 0.9} fill="var(--ink)" opacity={0.3} />
            ))}
          </g>
        ))}
      </motion.g>
      <circle cx="74" cy="24" r="9" fill={color} opacity="0.45" />
      <ellipse cx="74" cy="24" rx="15" ry="3.2" fill="none" stroke={color} strokeWidth="1.4" opacity="0.7" transform="rotate(-18 74 24)" />
      <motion.g initial={false} animate={{ y, x: 40 + f * 6 }} transition={SPR}>
        <motion.g animate={{ x: [0, 0.8, -0.8, 0], rotate: [0, 1.5, -1.5, 0] }} transition={loop(0.35)} style={{ transformOrigin: "0px 0px" }}>
          <g transform="scale(1.25)">
          <motion.path d="M-3.4 10 Q0 28 3.4 10 Z" fill={color} animate={{ scaleY: [1, 1.5, 0.9, 1.3, 1], opacity: [0.9, 0.6, 0.9] }} transition={loop(0.28)} style={{ transformOrigin: "0px 10px" }} />
          <path d="M-6 4 L-12 14 L-6 11 Z M6 4 L12 14 L6 11 Z" fill={color} />
          <path d="M0 -17 Q8 -7 6.4 11 L-6.4 11 Q-8 -7 0 -17 Z" fill="var(--bg)" stroke="var(--ink)" strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="0" cy="-3" r="3" fill={color} stroke="var(--ink)" strokeWidth="1.2" />
          </g>
        </motion.g>
      </motion.g>
      {value > 0 &&
        [0, 1, 2].map((i) => (
          <motion.circle key={`s${i}`} cx={40 + f * 6} r="2.6" fill="var(--ink)" initial={false} animate={{ cy: [y + 16, y + 44], opacity: [0.22, 0], scale: [0.5, 2.2] }} transition={loop(1.5, i * 0.5, "linear")} />
        ))}
      {bursts.map((b) => (
        <g key={b.id}>
          {[0, 1, 2].map((i) => (
            <motion.circle
              key={i}
              cx={40 + f * 6 + (b.r[i] - 0.5) * 10}
              r="2.4"
              fill="var(--ink)"
              initial={{ cy: y + 12, opacity: 0, scale: 0.4 }}
              animate={b.dir > 0 ? { cy: y + 36, opacity: [0, 0.35, 0], scale: [0.4, 1.8, 2.4] } : { opacity: 0 }}
              transition={{ duration: 1, delay: b.delay + i * 0.1, ease: "easeOut" }}
              onAnimationComplete={i === 2 ? () => onBurstDone(b.id) : undefined}
            />
          ))}
        </g>
      ))}
    </Scene>
  );
}
