"use client";

import { motion } from "motion/react";
import { accentColor } from "../shared";
import { Rise, Scene, SPR, clamp01, loop } from "./kit";
import type { VisualProps } from "./types";

const LEAF = "M0 -3.4 C3 -2 3 2 0 3.4 C-3 2 -3 -2 0 -3.4 Z";

/** Árvore que cresce com a meta: tronco sobe, a copa se enche e folhas caem a cada toque. */
export function Tree({ habit, frac, bursts, onBurstDone }: VisualProps) {
  const color = accentColor(habit.accent);
  const f = clamp01(frac);
  const h = 10 + f * 26; // altura do tronco
  const k = 0.42 + f * 0.58; // escala da copa
  const top = 78 - h;
  return (
    <Scene color={color} bg={0.12}>
      <circle cx="74" cy="26" r="7" fill={color} opacity="0.3" />
      <path d="M0 76 Q24 68 48 75 T96 73 V84 H0 Z" fill={color} opacity="0.4" />
      <motion.g initial={false} animate={{ scaleY: 1 }} style={{ transformOrigin: "48px 78px" }}>
        <motion.path
          initial={false}
          animate={{ d: `M45 78 Q46.5 ${78 - h * 0.5} 46.8 ${top} L49.2 ${top} Q49.5 ${78 - h * 0.5} 51 78 Z` }}
          transition={SPR}
          fill="var(--ink)"
          opacity="0.82"
        />
        <motion.g initial={false} animate={{ y: top - 40, scale: k }} transition={SPR} style={{ transformOrigin: "48px 40px" }}>
          <motion.g animate={{ rotate: [-1.6, 1.6, -1.6] }} transition={loop(4.2)} style={{ transformOrigin: "48px 40px" }}>
            <circle cx="36" cy="40" r="13" fill={color} opacity="0.62" />
            <circle cx="60" cy="40" r="13" fill={color} opacity="0.62" />
            <circle cx="48" cy="28" r="15" fill={color} opacity="0.8" />
            <circle cx="48" cy="44" r="14" fill={color} opacity="0.9" />
            {f >= 0.85 && [[40, 34], [56, 31], [50, 46], [62, 44]].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="2" fill="var(--bg)" opacity="0.85" />
            ))}
          </motion.g>
        </motion.g>
      </motion.g>
      <path d="M38 78 q5 -3 10 0 q5 -3 10 0" stroke={color} strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.7" />
      <Rise bursts={bursts} onBurstDone={onBurstDone} color={color} origin={[48, top - 6]} spread={34} height={34} count={4} d={LEAF} />
    </Scene>
  );
}
