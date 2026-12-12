"use client";

import { useRef } from "react";
import { motion } from "motion/react";
import { accentColor } from "../shared";
import { FAR, INK, Rise, Scene, SPR, clamp01, ik2, loop, pts, useTick } from "./kit";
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
  const legA = useRef<SVGPolylineElement>(null);
  const legB = useRef<SVGPolylineElement>(null);
  const head = useRef<SVGGElement>(null);
  const foam = useRef<SVGGElement>(null);
  useTick((t) => {
    const R = 13;
    const set = (el: SVGPolylineElement | null, u: number, op: number) => {
      if (!el) return;
      const hand: [number, number] = [SH[0] - R * Math.cos(u), SH[1] - R * Math.sin(u) * 1.05];
      const over = Math.sin(u) > 0;
      const e = ik2(SH[0], SH[1], hand[0], hand[1], 8.2, 8.2, over ? 1 : -1);
      el.setAttribute("points", pts(SH, e, hand));
      el.setAttribute("stroke-opacity", String(op));
    };
    set(arm.current, t * w, 1);
    set(armB.current, t * w + Math.PI, 1);
    const k = Math.sin(t * w * 3.2);
    const leg = (el: SVGPolylineElement | null, k: number) =>
      el?.setAttribute("points", pts(HIP, [HIP[0] - 8, HIP[1] + 1.2 * k], [HIP[0] - 16, HIP[1] + 2.6 * k]));
    leg(legA.current, k);
    leg(legB.current, -k);
    // respira uma vez por braçada: a cabeça gira para cima enquanto o braço de trás está fora da água
    const u = t * w;
    const br = Math.max(0, Math.sin(u + 0.9)) ** 2;
    head.current?.setAttribute("transform", `translate(${(7 - 0.6 * br).toFixed(2)} ${(-0.4 - 1.1 * br).toFixed(2)}) rotate(${(-28 * br).toFixed(1)})`);
    const f = foam.current;
    if (f) for (let i = 0; i < f.children.length; i++) {
      const ph = (t * w * 1.6 + i * 2.1) % (Math.PI * 2);
      const c = f.children[i];
      c.setAttribute("cx", (HIP[0] - 15 - 3 * Math.sin(ph / 2) - i * 2).toFixed(2));
      c.setAttribute("cy", (HIP[1] - 1.6 - 2.6 * Math.sin(ph / 2)).toFixed(2));
      c.setAttribute("opacity", (0.65 * Math.sin(ph / 2)).toFixed(2));
    }
  });
  return (
    <Scene color={color}>
      <rect x="0" y="52" width="96" height="32" fill={color} opacity="0.18" />
      {[0, 12, 24, 36, 48, 60, 72, 84].map((o) => (
        <rect key={o} x={o + 2} y="45" width="8" height="3.2" rx="1.6" fill={color} opacity="0.8" />
      ))}
      <line x1="0" y1="46.6" x2="96" y2="46.6" stroke={INK(14)} strokeWidth="0.8" />
      <motion.g initial={false} animate={{ x }} transition={SPR}>
        <g transform="translate(0 51.5) scale(1.15)">
          <motion.g animate={{ y: [0, -0.9, 0] }} transition={loop(1.7)}>
            <polyline ref={legB} fill="none" stroke={FAR} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
            <polyline ref={armB} fill="none" stroke={FAR} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <line x1={HIP[0]} y1={HIP[1]} x2={SH[0] + 1} y2={SH[1]} stroke="var(--ink)" strokeWidth="6.6" strokeLinecap="round" />
            <line x1={SH[0] + 1} y1={SH[1]} x2="4" y2="-0.4" stroke="var(--ink)" strokeWidth="3.2" strokeLinecap="round" />
            <polyline ref={legA} fill="none" stroke="var(--ink)" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
            <g ref={head} transform="translate(7 -0.4)">
              <circle r="4.2" fill="var(--ink)" />
              <path d="M-4.2 -0.4 A4.2 4.2 0 0 1 4 -1.6 L1.6 0.2 Z" fill={color} />
              <circle cx="2.2" cy="0.3" r="1.1" fill="var(--bg)" />
            </g>
            <g ref={foam} fill="var(--bg)">
              <circle r="1.5" /><circle r="1.1" /><circle r="0.8" />
            </g>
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
