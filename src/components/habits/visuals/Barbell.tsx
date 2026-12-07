"use client";

import { motion, useAnimationControls } from "motion/react";
import { useEffect } from "react";
import { accentColor } from "../shared";
import { Rise, Scene, clamp01, loop } from "./kit";
import type { VisualProps } from "./types";

// espessura e altura de cada anilha, de dentro para fora
const PLATES: [number, number][] = [[4.6, 34], [4, 28], [3.4, 22], [2.8, 16]];

/** Barra com anilhas que vão sendo colocadas; cada toque levanta a barra com um impulso. */
export function Barbell({ habit, frac, bursts, onBurstDone }: VisualProps) {
  const color = accentColor(habit.accent);
  const n = Math.round(clamp01(frac) * PLATES.length);
  const lift = useAnimationControls();
  const last = bursts.length ? bursts[bursts.length - 1].id : 0;
  useEffect(() => {
    if (last) lift.start({ y: [0, -9, 0], transition: { duration: 0.7, times: [0, 0.45, 1], ease: "easeInOut" } });
  }, [last, lift]);

  const side = (dir: 1 | -1) => {
    let x = 0;
    return PLATES.map(([w, h], i) => {
      const x0 = x;
      x += w + 1;
      const on = i < n;
      return (
        <motion.rect
          key={i}
          x={dir === 1 ? 69.5 + x0 : 26.5 - x0 - w}
          y={45 - h / 2}
          width={w}
          height={h}
          rx="2.4"
          fill={on ? color : "var(--ink)"}
          initial={false}
          animate={{ opacity: on ? 1 : 0.08, scaleY: on ? 1 : 0.6 }}
          transition={{ type: "spring", stiffness: 220, damping: 15 }}
          style={{ transformOrigin: `50% 45px`, transformBox: "fill-box" }}
        />
      );
    });
  };

  return (
    <Scene color={color}>
      <ellipse cx="48" cy="74" rx="34" ry="3.4" fill="var(--ink)" opacity="0.12" />
      <rect x="22" y="73" width="52" height="3" rx="1.5" fill="var(--ink)" opacity="0.25" />
      <motion.g animate={lift}>
        <motion.g animate={{ y: [0, -0.8, 0] }} transition={loop(3)}>
          <rect x="5" y="43.5" width="86" height="3" rx="1.5" fill="var(--ink)" opacity="0.8" />
          <rect x="27" y="41" width="3" height="8" rx="1.2" fill="var(--ink)" />
          <rect x="66" y="41" width="3" height="8" rx="1.2" fill="var(--ink)" />
          {side(-1)}
          {side(1)}
          <rect x="4" y="42" width="3" height="6" rx="1.2" fill="var(--ink)" opacity="0.7" />
          <rect x="89" y="42" width="3" height="6" rx="1.2" fill="var(--ink)" opacity="0.7" />
        </motion.g>
      </motion.g>
      <Rise bursts={bursts} onBurstDone={onBurstDone} color={color} origin={[48, 40]} spread={40} height={26} count={4} d="M0 -3 C2 -1 3 1 0 3 C-3 1 -2 -1 0 -3 Z" size={0.9} />
    </Scene>
  );
}
