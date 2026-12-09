"use client";

import { useRef } from "react";
import { motion } from "motion/react";
import { accentColor } from "../shared";
import { INK, Rise, Scene, SPR, clamp01, ik2, loop, pts, useTick } from "./kit";
import type { VisualProps } from "./types";

/** Uma faixa de ondas com período 24: deslocar 24 unidades fecha o ciclo sem emenda. */
const wave = (a: number) => `M-24 56 ${"q6 -" + a + " 12 0 t12 0 ".repeat(10)} V86 H-24 Z`;

const SH: [number, number] = [0, 0]; // ombro
const HIP: [number, number] = [-13, 0.6];

/** Nadador de crawl: o braço sai da água por cima da cabeça, as pernas batem e as ondas deslizam. */
export function Swimmer({ habit, value, frac, bursts, onBurstDone }: VisualProps) {
  const color = accentColor(habit.accent);
  const x = 16 + clamp01(frac) * 50;
  const w = value > 0 ? 3.6 : 1.8; // rad/s
  const arm = useRef<SVGPolylineElement>(null);
  const armB = useRef<SVGPolylineElement>(null);
  const legA = useRef<SVGLineElement>(null);
  const legB = useRef<SVGLineElement>(null);
  useTick((t) => {
    const R = 11.5;
    const set = (el: SVGPolylineElement | null, u: number, op: number) => {
      if (!el) return;
      const hand: [number, number] = [SH[0] - R * Math.cos(u), SH[1] - R * Math.sin(u) * 1.05];
      const over = Math.sin(u) > 0;
      const e = ik2(SH[0], SH[1], hand[0], hand[1], 7.6, 7.6, over ? 1 : -1);
      el.setAttribute("points", pts(SH, e, hand));
      el.setAttribute("stroke-opacity", String(op));
    };
    set(arm.current, t * w, 1);
    set(armB.current, t * w + Math.PI, 0.55);
    const k = Math.sin(t * w * 3.2);
    legA.current?.setAttribute("y2", String(HIP[1] + 2.4 * k));
    legB.current?.setAttribute("y2", String(HIP[1] - 2.4 * k));
  });
  return (
    <Scene color={color}>
      <rect x="0" y="52" width="96" height="32" fill={color} opacity="0.18" />
      {[0, 12, 24, 36, 48, 60, 72, 84].map((o) => (
        <rect key={o} x={o + 2} y="45" width="8" height="3.2" rx="1.6" fill={color} opacity="0.8" />
      ))}
      <line x1="0" y1="46.6" x2="96" y2="46.6" stroke={INK(14)} strokeWidth="0.8" />
      <motion.g initial={false} animate={{ x }} transition={SPR}>
        <g transform="translate(0 56)">
          <motion.g animate={{ y: [0, -0.9, 0] }} transition={loop(1.7)}>
            <line ref={legB} x1={HIP[0]} y1={HIP[1]} x2="-26" y2={HIP[1]} stroke="var(--ink)" strokeOpacity="0.5" strokeWidth="3" strokeLinecap="round" />
            <polyline ref={armB} fill="none" stroke="var(--ink)" strokeOpacity="0.55" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <line x1={HIP[0]} y1={HIP[1]} x2={SH[0]} y2={SH[1]} stroke="var(--ink)" strokeWidth="5.4" strokeLinecap="round" />
            <line ref={legA} x1={HIP[0]} y1={HIP[1]} x2="-26" y2={HIP[1]} stroke="var(--ink)" strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="5.6" cy="-0.6" r="4.4" fill="var(--ink)" />
            <path d="M1.2 -1.2 A4.4 4.4 0 0 1 9 -3 L7.4 -0.4 Z" fill={color} />
            <polyline ref={arm} fill="none" stroke="var(--ink)" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          </motion.g>
        </g>
      </motion.g>
      <motion.g animate={{ x: [0, -24] }} transition={loop(value > 0 ? 1.6 : 3.4, 0, "linear")}>
        <path d={wave(4)} fill={color} opacity="0.34" />
      </motion.g>
      <motion.g animate={{ x: [-24, 0] }} transition={loop(value > 0 ? 2.2 : 4.2, 0, "linear")}>
        <path d={wave(3)} fill={color} opacity="0.28" transform="translate(0 7)" />
      </motion.g>
      <Rise bursts={bursts} onBurstDone={onBurstDone} color={color} origin={[x, 74]} spread={20} height={26} count={4} d="M0 -2.2 A2.2 2.2 0 1 1 0 2.2 A2.2 2.2 0 1 1 0 -2.2" />
    </Scene>
  );
}
