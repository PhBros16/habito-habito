"use client";

import { useRef } from "react";
import { accentColor } from "../shared";
import { Rise, Scene, clamp01, ik2, pts, useTick } from "./kit";
import type { VisualProps } from "./types";

// espessura e altura de cada anilha, da mais interna para a mais externa
const PLATES: [number, number][] = [[4.4, 28], [4, 23], [3.6, 18], [3.2, 14]];
const HIP: [number, number] = [48, 60];
const SHO: [number, number] = [48, 43];
const FLOOR = 78;

/** Atleta fazendo desenvolvimento: a barra sobe e desce, e cada avanço coloca mais uma anilha. */
export function Barbell({ habit, value, frac, bursts, onBurstDone }: VisualProps) {
  const color = accentColor(habit.accent);
  const n = Math.round(clamp01(frac) * PLATES.length);
  const bar = useRef<SVGGElement>(null);
  const armL = useRef<SVGPolylineElement>(null);
  const armR = useRef<SVGPolylineElement>(null);
  const legL = useRef<SVGPolylineElement>(null);
  const legR = useRef<SVGPolylineElement>(null);
  const period = value > 0 ? 2.8 : 4.2;
  useTick((t) => {
    // sobe rápido, desce devagar
    const p = (t / period) % 1;
    const e = p < 0.4 ? Math.sin((p / 0.4) * (Math.PI / 2)) : Math.cos(((p - 0.4) / 0.6) * (Math.PI / 2));
    const y = 42 - 15 * e;
    bar.current?.setAttribute("transform", `translate(0 ${y.toFixed(2)})`);
    const hl: [number, number] = [34, y];
    const hr: [number, number] = [62, y];
    const sl: [number, number] = [SHO[0] - 5.4, SHO[1]];
    const sr: [number, number] = [SHO[0] + 5.4, SHO[1]];
    armL.current?.setAttribute("points", pts(sl, ik2(sl[0], sl[1], hl[0], hl[1], 11, 11, -1), hl));
    armR.current?.setAttribute("points", pts(sr, ik2(sr[0], sr[1], hr[0], hr[1], 11, 11, 1), hr));
    const fl: [number, number] = [41, FLOOR];
    const fr: [number, number] = [55, FLOOR];
    const sink = 1.2 * (1 - e);
    legL.current?.setAttribute("points", pts([HIP[0] - 2.5, HIP[1] + sink], ik2(HIP[0] - 2.5, HIP[1] + sink, fl[0], fl[1], 10, 10, 1), [fl[0] - 0.5, fl[1]]));
    legR.current?.setAttribute("points", pts([HIP[0] + 2.5, HIP[1] + sink], ik2(HIP[0] + 2.5, HIP[1] + sink, fr[0], fr[1], 10, 10, -1), [fr[0] + 0.5, fr[1]]));
  });
  const plates = (dir: 1 | -1) => {
    let off = 0;
    return PLATES.map(([w, h], i) => {
      const x = dir === 1 ? 64 + off : 32 - off - w;
      off += w + 0.9;
      const on = i < n;
      return (
        <g key={i} opacity={on ? 1 : 0.1}>
          <rect x={x} y={-h / 2} width={w} height={h} rx="1.8" fill={on ? color : "var(--ink)"} />
          {on && <circle cx={x + w / 2} cy="0" r="1" fill="var(--bg)" opacity="0.7" />}
        </g>
      );
    });
  };
  return (
    <Scene color={color}>
      <ellipse cx="48" cy={FLOOR + 1.5} rx="26" ry="2.6" fill="var(--ink)" opacity="0.14" />
      <polyline ref={legL} fill="none" stroke="var(--ink)" strokeWidth="4.8" strokeLinecap="round" strokeLinejoin="round" />
      <polyline ref={legR} fill="none" stroke="var(--ink)" strokeWidth="4.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M40.6 44.5 Q48 40.4 55.4 44.5 L53.4 60 Q48 62.6 42.6 60 Z" fill={color} stroke={color} strokeWidth="3" strokeLinejoin="round" />
      <line x1="48" y1="42" x2="48" y2="37.5" stroke="var(--ink)" strokeWidth="3.4" strokeLinecap="round" />
      <circle cx="48" cy="33.4" r="5" fill="var(--ink)" />
      <polyline ref={armL} fill="none" stroke={color} strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
      <polyline ref={armR} fill="none" stroke={color} strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
      <g ref={bar}>
        <line x1="12" y1="0" x2="84" y2="0" stroke="var(--ink)" strokeWidth="2.4" strokeLinecap="round" opacity="0.85" />
        <rect x="30.4" y="-3" width="1.6" height="6" rx="0.8" fill="var(--ink)" />
        <rect x="64" y="-3" width="1.6" height="6" rx="0.8" fill="var(--ink)" />
        {plates(-1)}
        {plates(1)}
        <circle cx="34" cy="0" r="2.3" fill="var(--ink)" />
        <circle cx="62" cy="0" r="2.3" fill="var(--ink)" />
      </g>
      <Rise bursts={bursts} onBurstDone={onBurstDone} color={color} origin={[48, 30]} spread={44} height={24} count={4} d="M0 -3 C2 -1 3 1 0 3 C-3 1 -2 -1 0 -3 Z" size={0.9} />
    </Scene>
  );
}
