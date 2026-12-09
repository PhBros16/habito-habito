"use client";

import { useRef } from "react";
import { motion } from "motion/react";
import { accentColor } from "../shared";
import { Rise, Scene, SPR, clamp01, ik2, loop, pts, useTick } from "./kit";
import type { VisualProps } from "./types";

const Wheel = ({ cx, T }: { cx: number; T: number }) => (
  <g>
    <circle cx={cx} cy="0" r="9" fill="var(--bg)" fillOpacity="0.5" stroke="var(--ink)" strokeWidth="2" />
    <motion.g style={{ transformOrigin: `${cx}px 0px` }} animate={{ rotate: 360 }} transition={{ duration: T, repeat: Infinity, ease: "linear" }}>
      {[0, 45, 90, 135].map((a) => (
        <line key={a} x1={cx - 8} y1="0" x2={cx + 8} y2="0" stroke="var(--ink)" strokeWidth="0.8" opacity="0.55" transform={`rotate(${a} ${cx} 0)`} />
      ))}
    </motion.g>
    <circle cx={cx} cy="0" r="1.6" fill="var(--ink)" />
  </g>
);

const H: [number, number] = [9, -13.5]; // quadril
const C: [number, number] = [12, -1]; // pedivela
const S: [number, number] = [16.5, -26]; // ombro
const HAND: [number, number] = [21, -17.5];

/** Ciclista de verdade: as pernas seguem os pedais (cinemática de dois ossos) e as rodas têm raios. */
export function Bike({ habit, value, frac, bursts, onBurstDone }: VisualProps) {
  const color = accentColor(habit.accent);
  const active = value > 0;
  const speed = active ? 6.5 : 3; // rad/s
  const x = 8 + clamp01(frac) * 40;
  const legA = useRef<SVGPolylineElement>(null);
  const legB = useRef<SVGPolylineElement>(null);
  const crank = useRef<SVGLineElement>(null);
  const armEl = useRef<SVGPolylineElement>(null);
  useTick((t) => {
    const a = t * speed;
    const pa: [number, number] = [C[0] + 4.6 * Math.cos(a), C[1] + 4.6 * Math.sin(a)];
    const pb: [number, number] = [C[0] - 4.6 * Math.cos(a), C[1] - 4.6 * Math.sin(a)];
    const ka = ik2(H[0], H[1], pa[0], pa[1], 8.6, 8.6, -1);
    const kb = ik2(H[0], H[1], pb[0], pb[1], 8.6, 8.6, -1);
    legA.current?.setAttribute("points", pts(H, ka, [pa[0] + 1.6, pa[1] + 0.6]));
    legB.current?.setAttribute("points", pts(H, kb, [pb[0] + 1.6, pb[1] + 0.6]));
    crank.current?.setAttribute("x1", String(pa[0])), crank.current?.setAttribute("y1", String(pa[1]));
    crank.current?.setAttribute("x2", String(pb[0])), crank.current?.setAttribute("y2", String(pb[1]));
    const e = ik2(S[0], S[1], HAND[0], HAND[1], 7.2, 7.2, 1);
    armEl.current?.setAttribute("points", pts(S, e, HAND));
  });
  const T = active ? 0.7 : 1.5;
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
          <path d="M0 0 L9 -13 L20 -13 L26 0 M9 -13 L12 -1 L20 -13 M20 -13 L19.5 -18 M16.5 -18.5 L22.5 -18.5" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M5.5 -14 h7" stroke="var(--ink)" strokeWidth="2.4" strokeLinecap="round" />
          <polyline ref={legB} fill="none" stroke="var(--ink)" strokeOpacity="0.5" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <line ref={crank} stroke="var(--ink)" strokeWidth="1.6" strokeLinecap="round" />
          <line x1={H[0]} y1={H[1]} x2={S[0]} y2={S[1]} stroke={color} strokeWidth="5.4" strokeLinecap="round" />
          <line x1={S[0]} y1={S[1]} x2={S[0] + 1.6} y2={S[1] - 3} stroke="var(--ink)" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx={S[0] + 3} cy={S[1] - 7.6} r="4.3" fill="var(--ink)" />
          <polyline ref={legA} fill="none" stroke="var(--ink)" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
          <polyline ref={armEl} fill="none" stroke={color} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </motion.g>
      <Rise bursts={bursts} onBurstDone={onBurstDone} color={color} origin={[x, 72]} spread={14} height={16} count={4} d="M0 -2 A2 2 0 1 1 0 2 A2 2 0 1 1 0 -2" />
    </Scene>
  );
}
