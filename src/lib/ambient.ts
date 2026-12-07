"use client";

/**
 * Som ambiente sintetizado com Web Audio: sem arquivos, sem licença, funciona offline.
 * Quatro camadas independentes (chuva, vento, ondas e piano generativo) numa mistura só.
 */

export type Layer = "rain" | "wind" | "waves" | "piano" | "fire" | "river" | "crickets" | "bowl" | "focus" | "birds" | "thunder";
export type Levels = Record<Layer, number>;

export const LAYERS: { key: Layer; label: string; group: "Natureza" | "Instrumentos" | "Foco" }[] = [
  { key: "rain", label: "Chuva", group: "Natureza" },
  { key: "wind", label: "Vento", group: "Natureza" },
  { key: "waves", label: "Ondas", group: "Natureza" },
  { key: "river", label: "Riacho", group: "Natureza" },
  { key: "fire", label: "Lareira", group: "Natureza" },
  { key: "crickets", label: "Noite de grilos", group: "Natureza" },
  { key: "birds", label: "Pássaros", group: "Natureza" },
  { key: "thunder", label: "Trovão distante", group: "Natureza" },
  { key: "piano", label: "Piano", group: "Instrumentos" },
  { key: "bowl", label: "Tigela tibetana", group: "Instrumentos" },
  { key: "focus", label: "Ruído marrom", group: "Foco" },
];

const zero: Levels = { rain: 0, wind: 0, waves: 0, piano: 0, fire: 0, river: 0, crickets: 0, bowl: 0, focus: 0, birds: 0, thunder: 0 };
const mix = (l: Partial<Levels>): Levels => ({ ...zero, ...l });

/** Garante todas as camadas (ajustes salvos antes das novas camadas só têm quatro). */
export const normalizeLevels = (l?: Partial<Levels> | null): Levels => ({ ...zero, ...(l ?? {}) });

export interface Preset {
  name: string;
  levels: Levels;
  /** o que está dentro, em palavras */
  desc: string;
  group: "Paisagens" | "Sons puros" | "Misturas";
}
const pure = (name: string, key: Layer, v: number): Preset => ({ name, levels: mix({ [key]: v }), desc: `Só ${name.toLowerCase()}, sem mais nada.`, group: "Sons puros" });
const scape = (name: string, levels: Partial<Levels>, desc: string): Preset => ({ name, levels: mix(levels), desc, group: "Paisagens" });

export const PRESETS: Preset[] = [
  scape("Floresta ao amanhecer", { birds: 0.55, river: 0.3, wind: 0.15 }, "Pássaros cantando + riacho ao longe + brisa nas folhas."),
  scape("Praia ao entardecer", { waves: 0.65, wind: 0.22 }, "Ondas quebrando + brisa do mar."),
  scape("Cabana na tempestade", { rain: 0.6, thunder: 0.5, fire: 0.4, wind: 0.12 }, "Chuva no telhado + trovões distantes + lareira acesa."),
  scape("Noite no campo", { crickets: 0.55, wind: 0.12, river: 0.18 }, "Grilos + brisa + um riacho distante."),
  scape("Cachoeira", { river: 0.85, rain: 0.18 }, "Água caindo forte, com névoa de fundo."),
  scape("Manhã na serra", { birds: 0.45, wind: 0.3, piano: 0.15 }, "Pássaros + vento de altitude + piano suave."),
  scape("Santuário", { bowl: 0.6, wind: 0.12, birds: 0.15 }, "Tigela tibetana + brisa + pássaros bem longe."),
  pure("Chuva", "rain", 0.6),
  pure("Riacho", "river", 0.7),
  pure("Ondas", "waves", 0.7),
  pure("Vento", "wind", 0.6),
  pure("Lareira", "fire", 0.7),
  pure("Grilos", "crickets", 0.6),
  pure("Pássaros", "birds", 0.6),
  pure("Trovão", "thunder", 0.6),
  pure("Piano", "piano", 0.7),
  pure("Tigela", "bowl", 0.7),
  pure("Ruído marrom", "focus", 0.6),
  { name: "Chuva e piano", levels: mix({ rain: 0.5, piano: 0.45 }), desc: "Chuva + piano.", group: "Misturas" },
  { name: "Tempestade", levels: mix({ rain: 0.8, wind: 0.55 }), desc: "Chuva forte + vento.", group: "Misturas" },
  { name: "Mar calmo", levels: mix({ wind: 0.2, waves: 0.7, piano: 0.25 }), desc: "Ondas + brisa leve + piano.", group: "Misturas" },
  { name: "Lareira e chuva", levels: mix({ fire: 0.65, rain: 0.35 }), desc: "Lareira + chuva.", group: "Misturas" },
  { name: "Riacho na mata", levels: mix({ river: 0.65, wind: 0.15, crickets: 0.2 }), desc: "Riacho + brisa leve + grilos.", group: "Misturas" },
  { name: "Noite de verão", levels: mix({ crickets: 0.55, wind: 0.15, piano: 0.2 }), desc: "Grilos + brisa leve + piano.", group: "Misturas" },
  { name: "Foco profundo", levels: mix({ focus: 0.6, rain: 0.15 }), desc: "Ruído marrom + chuva fraca.", group: "Misturas" },
  { name: "Tigela e silêncio", levels: mix({ bowl: 0.7, wind: 0.1 }), desc: "Tigela tibetana + brisa muito leve.", group: "Misturas" },
];

export const defaultLevels: Levels = PRESETS.find((p) => p.name === "Chuva e piano")!.levels;

type WebkitWindow = Window & { webkitAudioContext?: typeof AudioContext };

// quanto cada camada pesa na mistura final (equilíbrio de volume percebido)
const SCALE: Levels = { rain: 0.55, wind: 0.85, waves: 0.8, piano: 1.2, fire: 0.7, river: 0.75, crickets: 1.8, bowl: 0.9, focus: 0.5, birds: 1.1, thunder: 1.2 };
const PENTA = [220, 261.63, 293.66, 329.63, 392, 440, 523.25, 587.33]; // lá menor pentatônica

let ac: AudioContext | null = null;
let master: GainNode;
const layerGain = {} as Record<Layer, GainNode>;
let pianoBus: GainNode;
let levels: Levels = { ...defaultLevels };

let playing = false;
let sleepMin: number | null = null;
let token = 0;
let pumpTimer: ReturnType<typeof setInterval> | null = null;
let sleepAt: number | null = null; // instante (ms) em que desliga
let melody = 3;
let nextPianoAt = 0; // tempo do relógio de áudio da próxima nota
let nextBowlAt = 0;
let bellBus: GainNode;
let bowlBus: GainNode;
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((l) => l());
export const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
};
export const isPlaying = () => playing;
export const getSleep = () => sleepMin;

function noiseBuffer(c: AudioContext, kind: "pink" | "brown"): AudioBuffer {
  const len = c.sampleRate * 6;
  const buf = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    let b0 = 0, b1 = 0, b2 = 0, last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (kind === "pink") {
        b0 = 0.99765 * b0 + w * 0.099046;
        b1 = 0.963 * b1 + w * 0.2965164;
        b2 = 0.57 * b2 + w * 1.0526913;
        d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.2;
      } else {
        last = (last + 0.02 * w) / 1.02;
        d[i] = last * 3.5;
      }
    }
  }
  return buf;
}

function loopOf(c: AudioContext, buf: AudioBuffer): AudioBufferSourceNode {
  const s = c.createBufferSource();
  s.buffer = buf;
  s.loop = true;
  s.start();
  return s;
}

/** Oscilador lento que faz um parâmetro respirar (ondas do mar, rajadas de vento). */
function lfo(c: AudioContext, rate: number, depth: number, target: AudioParam) {
  const o = c.createOscillator();
  const g = c.createGain();
  o.frequency.value = rate;
  g.gain.value = depth;
  o.connect(g).connect(target);
  o.start();
}

const rnd = (a: number, b: number) => a + Math.random() * (b - a);

/** Buffer estéreo em loop: os eventos que passam do fim "dobram" para o começo, sem emenda audível. */
function stereoLoop(c: AudioContext, secs: number, paint: (L: Float32Array, R: Float32Array, sr: number) => void): AudioBuffer {
  const sr = c.sampleRate;
  const buf = c.createBuffer(2, Math.floor(sr * secs), sr);
  paint(buf.getChannelData(0), buf.getChannelData(1), sr);
  return buf;
}
/** Soma um valor numa posição do loop, com panorama (0 = esquerda, 1 = direita). */
const put = (L: Float32Array, R: Float32Array, i: number, v: number, pan: number) => {
  const k = i % L.length;
  L[k] += v * (1 - pan);
  R[k] += v * pan;
};

/** Gotas de chuva: estalinhos agudos de alturas diferentes e, de vez em quando, um pingo mais grave. */
function rainDrops(c: AudioContext): AudioBuffer {
  return stereoLoop(c, 14, (L, R, sr) => {
    for (let n = 0; n < 14 * 85; n++) {
      const at = Math.floor(Math.random() * L.length);
      const pan = Math.random();
      const f = rnd(1800, 6200);
      const len = Math.floor(sr * rnd(0.005, 0.02));
      const amp = 0.05 + Math.pow(Math.random(), 2.2) * 0.5;
      for (let i = 0; i < len; i++) {
        const env = Math.exp((-i / len) * 5);
        put(L, R, at + i, (Math.sin((2 * Math.PI * f * i) / sr) * 0.55 + (Math.random() * 2 - 1) * 0.45) * env * amp, pan);
      }
    }
    for (let n = 0; n < 14 * 3; n++) {
      const at = Math.floor(Math.random() * L.length);
      const pan = Math.random();
      const f0 = rnd(650, 1500);
      const len = Math.floor(sr * rnd(0.05, 0.11));
      const amp = rnd(0.1, 0.22);
      let ph = 0;
      for (let i = 0; i < len; i++) {
        const t = i / len;
        ph += (2 * Math.PI * f0 * (1 + 0.9 * t)) / sr; // o pingo sobe de tom ao "fechar"
        put(L, R, at + i, Math.sin(ph) * Math.exp(-t * 5) * Math.min(1, i / 40) * amp, pan);
      }
    }
  });
}

/** Ondas de verdade: cada uma sobe devagar, quebra e deixa espuma chiando antes da próxima. */
function seaWaves(c: AudioContext): AudioBuffer {
  return stereoLoop(c, 44, (L, R, sr) => {
    const n = L.length;
    for (const [D, ch] of [[L, 0], [R, 1]] as const) {
      const low = new Float32Array(n);
      const foam = new Float32Array(n);
      let t = rnd(0, 3);
      const period = () => rnd(7.5, 11.5);
      const starts: number[] = [];
      while (t < 44) {
        starts.push(t);
        t += period();
      }
      const shift = ch ? 0.7 : 0; // um canal chega um pouco depois: sensação de largura
      for (const t0 of starts) {
        const rise = rnd(2.6, 4), fall = rnd(4, 6.5), amp = rnd(0.65, 1);
        for (let i = 0, N = Math.floor(sr * (rise + fall + 3)); i < N; i++) {
          const x = i / sr;
          const e = x < rise ? Math.pow(Math.sin((x / rise) * (Math.PI / 2)), 2) : Math.exp(-(x - rise) / (fall / 3));
          const f = x < rise * 0.9 ? 0 : (1 - Math.exp(-(x - rise * 0.9) * 2.2)) * Math.exp(-(x - rise * 0.9) / (fall / 2.2));
          const k = (Math.floor((t0 + shift) * sr) + i) % n;
          low[k] += e * amp;
          foam[k] += f * amp;
        }
      }
      let b = 0, hp = 0, prev = 0;
      for (let i = 0; i < n; i++) {
        const w = Math.random() * 2 - 1;
        b = (b + 0.02 * w) / 1.02;
        hp = 0.82 * (hp + w - prev);
        prev = w;
        D[i] = b * 3.4 * (0.18 + low[i]) + hp * 0.16 * (0.04 + foam[i]);
      }
    }
  });
}

/** Água corrente: borbulhos que sobem de tom (agudos) e gorgolejos mais graves, sem varredura lenta. */
function brook(c: AudioContext): AudioBuffer {
  return stereoLoop(c, 10, (L, R, sr) => {
    const chirp = (n: number, fLo: number, fHi: number, dLo: number, dHi: number, amp: number) => {
      for (let k = 0; k < n; k++) {
        const at = Math.floor(Math.random() * L.length);
        const pan = Math.random();
        const f0 = rnd(fLo, fHi);
        const len = Math.floor(sr * rnd(dLo, dHi));
        const a = amp * rnd(0.3, 1);
        const rise = rnd(1.3, 2);
        let ph = 0;
        for (let i = 0; i < len; i++) {
          const t = i / len;
          ph += (2 * Math.PI * f0 * (1 + (rise - 1) * t)) / sr;
          put(L, R, at + i, Math.sin(ph) * Math.sin(Math.PI * t) * a, pan);
        }
      }
    };
    chirp(10 * 90, 900, 2600, 0.012, 0.035, 0.085);
    chirp(10 * 35, 380, 900, 0.035, 0.09, 0.1);
    chirp(10 * 8, 180, 380, 0.08, 0.16, 0.12);
  });
}

/** Lareira: estalinhos secos, estouros ressonantes e, raramente, um estalo grave de lenha. */
function crackle(c: AudioContext): AudioBuffer {
  return stereoLoop(c, 16, (L, R, sr) => {
    for (let k = 0; k < 16 * 28; k++) {
      const at = Math.floor(Math.random() * L.length);
      const pan = Math.random();
      const len = Math.floor(sr * rnd(0.0015, 0.006));
      const a = rnd(0.05, 0.28);
      for (let i = 0; i < len; i++) put(L, R, at + i, (Math.random() * 2 - 1) * a * (1 - i / len), pan);
    }
    for (let k = 0; k < 16 * 5; k++) {
      const at = Math.floor(Math.random() * L.length);
      const pan = Math.random();
      const f = rnd(900, 2800);
      const len = Math.floor(sr * rnd(0.012, 0.03));
      const a = rnd(0.12, 0.4);
      for (let i = 0; i < len; i++) {
        const e = Math.exp((-i / len) * 5);
        put(L, R, at + i, (Math.sin((2 * Math.PI * f * i) / sr) * 0.5 + (Math.random() * 2 - 1) * 0.5) * e * a, pan);
      }
    }
    for (let k = 0; k < 16 * 0.45; k++) {
      const at = Math.floor(Math.random() * L.length);
      const pan = rnd(0.25, 0.75);
      const len = Math.floor(sr * 0.09);
      const a = rnd(0.45, 0.8);
      for (let i = 0; i < len; i++) {
        const e = Math.exp((-i / len) * 6);
        put(L, R, at + i, ((Math.random() * 2 - 1) * 0.6 + Math.sin((2 * Math.PI * 130 * i) / sr)) * e * a, pan);
      }
    }
  });
}

/** Grilos: vários cantores espalhados no estéreo, cada um com seu ritmo e altura. */
function crickets(c: AudioContext): AudioBuffer {
  return stereoLoop(c, 14, (L, R, sr) => {
    const secs = 14;
    for (let voice = 0; voice < 6; voice++) {
      const f = 3900 + voice * 190 + Math.random() * 80;
      const pan = (voice + 0.5) / 6;
      let t = Math.random() * 2;
      const gap = rnd(0.9, 1.8);
      while (t < secs) {
        const pulses = 3 + Math.floor(Math.random() * 3);
        for (let p = 0; p < pulses; p++) {
          const st = Math.floor((t + p * 0.07) * sr);
          const len = Math.floor(sr * 0.042);
          for (let i = 0; i < len; i++) {
            const env = Math.sin((Math.PI * i) / len);
            put(L, R, st + i, Math.sin((2 * Math.PI * f * i) / sr) * env * 0.05, pan);
          }
        }
        t += gap + Math.random() * 0.9;
      }
    }
  });
}

/** Pássaros: três "espécies" com cantos diferentes (trinado, assobio descendente e pios curtos), em pontos do estéreo. */
function birdsong(c: AudioContext): AudioBuffer {
  return stereoLoop(c, 24, (L, R, sr) => {
    const secs = 24;
    const tone = (t: number, f0: number, f1: number, dur: number, amp: number, pan: number, vib = 0) => {
      const start = Math.floor(t * sr);
      const len = Math.floor(dur * sr);
      let ph = 0;
      for (let i = 0; i < len; i++) {
        const x = i / len;
        const f = f0 + (f1 - f0) * x + (vib ? Math.sin(2 * Math.PI * vib * (i / sr)) * 90 : 0);
        ph += (2 * Math.PI * f) / sr;
        const env = Math.pow(Math.sin(Math.PI * x), 0.8);
        put(L, R, start + i, (Math.sin(ph) + 0.22 * Math.sin(2 * ph)) * env * amp, pan);
      }
    };
    const phrase = (kind: number, t: number, pan: number, base: number) => {
      if (kind === 0) {
        // trinado rápido: série de notas curtas que sobem e descem
        const n = 6 + Math.floor(Math.random() * 6);
        for (let k = 0; k < n; k++) tone(t + k * 0.075, base + (k % 2) * 380, base + 300 + (k % 2) * 380, 0.055, 0.07, pan);
      } else if (kind === 1) {
        // assobio: duas notas longas, a segunda descendo
        tone(t, base * 0.8, base * 1.1, 0.28, 0.08, pan, 18);
        tone(t + 0.34, base * 1.1, base * 0.7, 0.4, 0.075, pan, 22);
      } else {
        // pios: três notas secas e iguais
        for (let k = 0; k < 3; k++) tone(t + k * 0.2, base * 1.2, base * 1.05, 0.09, 0.075, pan);
      }
    };
    for (let voice = 0; voice < 3; voice++) {
      const pan = [0.18, 0.55, 0.85][voice];
      const base = [3100, 2400, 3600][voice] + rnd(-120, 120);
      let t = rnd(0.5, 4);
      while (t < secs - 2) {
        phrase(voice, t, pan, base);
        t += rnd(3, 8) + (voice === 1 ? 2 : 0);
      }
    }
  });
}

/** Trovão distante: rolamento grave e longo, que sobe devagar e se apaga. */
function thunderRolls(c: AudioContext): AudioBuffer {
  return stereoLoop(c, 48, (L, R, sr) => {
    const n = L.length;
    for (const [D, ch] of [[L, 0], [R, 1]] as const) {
      const env = new Float32Array(n);
      for (const t0 of [rnd(2, 8), rnd(20, 28), rnd(36, 44)]) {
        const dur = rnd(5, 8);
        const peaks = [[0.12, 0.8], [0.3 + rnd(0, 0.15), 1], [0.6, 0.55]];
        for (let i = 0, N = Math.floor(dur * sr); i < N; i++) {
          const x = i / N;
          let e = 0;
          for (const [px, pa] of peaks) e += pa * Math.exp(-Math.pow((x - px) / 0.1, 2));
          env[(Math.floor((t0 + ch * 0.4) * sr) + i) % n] += e * Math.pow(1 - x, 1.2);
        }
      }
      let b = 0, b2 = 0;
      for (let i = 0; i < n; i++) {
        const w = Math.random() * 2 - 1;
        b = (b + 0.012 * w) / 1.012;
        b2 = b2 * 0.97 + b * 0.03; // segundo passo: só o que é bem grave
        D[i] = b2 * 8 * env[i];
      }
    }
  });
}

function build(): AudioContext | null {
  if (ac) return ac;
  if (typeof window === "undefined") return null;
  const Ctor = window.AudioContext ?? (window as WebkitWindow).webkitAudioContext;
  if (!Ctor) return null;
  const c = new Ctor();
  ac = c;
  master = c.createGain();
  master.gain.value = 0;
  master.connect(c.destination);
  for (const { key } of LAYERS) {
    layerGain[key] = c.createGain();
    layerGain[key].gain.value = 0;
    layerGain[key].connect(master);
  }
  const pink = noiseBuffer(c, "pink");
  const brown = noiseBuffer(c, "brown");

  // chuva: chiado base + gotas individuais (estéreo) + um leve ronco de fundo
  const rainHp = c.createBiquadFilter();
  rainHp.type = "highpass";
  rainHp.frequency.value = 600;
  const rainLp = c.createBiquadFilter();
  rainLp.type = "lowpass";
  rainLp.frequency.value = 6500;
  const rainBase = c.createGain();
  rainBase.gain.value = 0.7;
  lfo(c, 0.05, 0.08, rainBase.gain);
  loopOf(c, pink).connect(rainHp).connect(rainLp).connect(rainBase).connect(layerGain.rain);
  const rainRumble = c.createBiquadFilter();
  rainRumble.type = "lowpass";
  rainRumble.frequency.value = 260;
  const rumbleG = c.createGain();
  rumbleG.gain.value = 0.35;
  loopOf(c, brown).connect(rainRumble).connect(rumbleG).connect(layerGain.rain);
  const drops = c.createGain();
  drops.gain.value = 0.9;
  loopOf(c, rainDrops(c)).connect(drops).connect(layerGain.rain);

  // vento: três vozes com oscilações que nunca se alinham (assopro, uivo grave e folhagem)
  const windBp = c.createBiquadFilter();
  windBp.type = "bandpass";
  windBp.frequency.value = 430;
  windBp.Q.value = 1.1;
  lfo(c, 0.043, 170, windBp.frequency);
  lfo(c, 0.071, 110, windBp.frequency);
  const windSwell = c.createGain();
  windSwell.gain.value = 0.45;
  lfo(c, 0.057, 0.28, windSwell.gain);
  lfo(c, 0.131, 0.12, windSwell.gain);
  loopOf(c, pink).connect(windBp).connect(windSwell).connect(layerGain.wind);
  const howl = c.createBiquadFilter();
  howl.type = "bandpass";
  howl.frequency.value = 300;
  howl.Q.value = 7;
  lfo(c, 0.029, 70, howl.frequency);
  lfo(c, 0.083, 25, howl.frequency);
  const howlG = c.createGain();
  howlG.gain.value = 0.22;
  lfo(c, 0.047, 0.18, howlG.gain);
  loopOf(c, pink).connect(howl).connect(howlG).connect(layerGain.wind);
  const leaves = c.createBiquadFilter();
  leaves.type = "highpass";
  leaves.frequency.value = 3200;
  const leavesG = c.createGain();
  leavesG.gain.value = 0.03;
  lfo(c, 0.061, 0.06, leavesG.gain);
  loopOf(c, pink).connect(leaves).connect(leavesG).connect(layerGain.wind);

  // ondas: sequência pré-renderizada de ondas reais (subida, quebra, espuma, recuo)
  const waveLp = c.createBiquadFilter();
  waveLp.type = "lowpass";
  waveLp.frequency.value = 4200;
  loopOf(c, seaWaves(c)).connect(waveLp).connect(layerGain.waves);

  // lareira: ronco grave que respira + estalos em três tamanhos
  const fireLp = c.createBiquadFilter();
  fireLp.type = "lowpass";
  fireLp.frequency.value = 320;
  const fireSwell = c.createGain();
  fireSwell.gain.value = 0.42;
  lfo(c, 0.17, 0.1, fireSwell.gain);
  lfo(c, 0.41, 0.05, fireSwell.gain);
  loopOf(c, brown).connect(fireLp).connect(fireSwell).connect(layerGain.fire);
  const fireHiss = c.createBiquadFilter();
  fireHiss.type = "bandpass";
  fireHiss.frequency.value = 3400;
  fireHiss.Q.value = 0.6;
  const fireHissG = c.createGain();
  fireHissG.gain.value = 0.035;
  lfo(c, 0.23, 0.02, fireHissG.gain);
  loopOf(c, pink).connect(fireHiss).connect(fireHissG).connect(layerGain.fire);
  loopOf(c, crackle(c)).connect(layerGain.fire);

  // riacho: correnteza contínua (sem varredura lenta) + borbulhos e gorgolejos
  const flow = c.createBiquadFilter();
  flow.type = "bandpass";
  flow.frequency.value = 1300;
  flow.Q.value = 0.45;
  const flowG = c.createGain();
  flowG.gain.value = 0.34;
  lfo(c, 1.7, 0.07, flowG.gain);
  lfo(c, 2.9, 0.05, flowG.gain);
  lfo(c, 4.3, 0.04, flowG.gain);
  loopOf(c, pink).connect(flow).connect(flowG).connect(layerGain.river);
  const flowLo = c.createBiquadFilter();
  flowLo.type = "lowpass";
  flowLo.frequency.value = 420;
  const flowLoG = c.createGain();
  flowLoG.gain.value = 0.22;
  loopOf(c, brown).connect(flowLo).connect(flowLoG).connect(layerGain.river);
  loopOf(c, brook(c)).connect(layerGain.river);

  // grilos
  loopOf(c, crickets(c)).connect(layerGain.crickets);

  // pássaros e trovão distante
  loopOf(c, birdsong(c)).connect(layerGain.birds);
  const thunderLp = c.createBiquadFilter();
  thunderLp.type = "lowpass";
  thunderLp.frequency.value = 180;
  loopOf(c, thunderRolls(c)).connect(thunderLp).connect(layerGain.thunder);

  // foco: ruído marrom suave e constante
  const focusLp = c.createBiquadFilter();
  focusLp.type = "lowpass";
  focusLp.frequency.value = 650;
  loopOf(c, brown).connect(focusLp).connect(layerGain.focus);

  // tigela tibetana (camada) e sinos da sessão de meditação (volume próprio)
  bowlBus = layerGain.bowl;
  bellBus = c.createGain();
  bellBus.gain.value = 0.9;
  bellBus.connect(master);

  // piano: reverb gerado (cauda de ruído que decai) para as notas soarem em sala
  const irLen = Math.floor(c.sampleRate * 4.6);
  const ir = c.createBuffer(2, irLen, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch);
    for (let i = 0; i < irLen; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / irLen, 2.2);
  }
  const verb = c.createConvolver();
  verb.buffer = ir;
  const wet = c.createGain();
  wet.gain.value = 0.7;
  pianoBus = c.createGain();
  pianoBus.connect(layerGain.piano);
  pianoBus.connect(verb);
  verb.connect(wet).connect(layerGain.piano);
  return c;
}

let prevBowl = 0;
function applyLevels() {
  if (!ac) return;
  // a tigela toca de tempos em tempos; ao ligá-la, soa logo em vez de esperar a próxima rodada
  if (playing && levels.bowl > 0.02 && prevBowl <= 0.02 && bowlBus) {
    bowlAt(ac.currentTime + 0.5, 0.4, bowlBus, Math.random() < 0.5 ? 196 : 174.6);
    nextBowlAt = ac.currentTime + 16;
  }
  prevBowl = levels.bowl;
  for (const { key } of LAYERS) {
    layerGain[key].gain.setTargetAtTime(levels[key] * SCALE[key], ac.currentTime, 0.35);
  }
}

/** Nota de piano em tempo absoluto do relógio de áudio. */
function noteAt(freq: number, t: number, vel: number) {
  if (!ac) return;
  const c = ac;
  const out = c.createStereoPanner();
  out.pan.value = rnd(-0.35, 0.35);
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.setValueAtTime(1500 + vel * 9000, t); // mais forte = mais brilho
  lp.frequency.exponentialRampToValueAtTime(700, t + 1.6); // o brilho some rápido, como num piano
  const env = c.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(vel, t + 0.01);
  env.gain.exponentialRampToValueAtTime(vel * 0.35, t + 0.7);
  env.gain.exponentialRampToValueAtTime(0.0001, t + 5);
  [[1, 1], [2, 0.38], [3, 0.16], [4, 0.07], [5, 0.03]].forEach(([mult, amp]) => {
    for (const det of [-3, 3]) {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = "sine";
      o.frequency.value = freq * mult * (1 + (mult - 1) * 0.0004); // leve inarmonicidade das cordas
      o.detune.value = det;
      g.gain.value = amp * 0.5;
      o.connect(g).connect(lp);
      o.start(t);
      o.stop(t + 5.1);
    }
  });
  // martelo: um toque curtíssimo de ruído no ataque
  const tick = c.createBufferSource();
  const tb = c.createBuffer(1, Math.floor(c.sampleRate * 0.025), c.sampleRate);
  const td = tb.getChannelData(0);
  for (let i = 0; i < td.length; i++) td[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / td.length, 3);
  tick.buffer = tb;
  const tf = c.createBiquadFilter();
  tf.type = "bandpass";
  tf.frequency.value = Math.min(5000, freq * 6);
  const tg = c.createGain();
  tg.gain.value = vel * 0.5;
  tick.connect(tf).connect(tg).connect(out);
  tick.start(t);
  lp.connect(env).connect(out);
  out.connect(pianoBus);
}

/** Tigela tibetana: parciais inarmônicos com cauda longa. */
function bowlAt(t: number, vel: number, bus: AudioNode, base = 196) {
  if (!ac) return;
  const env = ac.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(vel, t + 0.03);
  env.gain.exponentialRampToValueAtTime(0.0001, t + 11);
  [[1, 1], [1.003, 0.7], [2.756, 0.45], [2.76, 0.3], [5.404, 0.2], [8.93, 0.08]].forEach(([mult, amp], i) => {
    const o = ac!.createOscillator();
    const g = ac!.createGain();
    o.type = "sine";
    o.frequency.value = base * mult;
    o.detune.value = i * 2.5; // batimento leve, como o metal de verdade
    g.gain.value = amp;
    o.connect(g).connect(env);
    o.start(t);
    o.stop(t + 11.2);
  });
  env.connect(bus);
}

/**
 * Agenda notas e tigelas com ~50 s de antecedência no relógio de áudio. O relógio de áudio
 * continua em segundo plano e com a tela bloqueada, ao contrário de setTimeout.
 */
function pump() {
  if (!ac || !playing) return;
  const horizon = ac.currentTime + 50;
  if (nextPianoAt < ac.currentTime) nextPianoAt = ac.currentTime + 0.3;
  while (nextPianoAt < horizon) {
    melody = Math.max(0, Math.min(PENTA.length - 1, melody + Math.round((Math.random() - 0.5) * 4)));
    noteAt(PENTA[melody], nextPianoAt, 0.16 + Math.random() * 0.1);
    if (Math.random() < 0.3) noteAt(PENTA[Math.max(0, melody - 2)], nextPianoAt + 0.22, 0.1);
    nextPianoAt += 1.8 + Math.random() * 3.8;
  }
  if (nextBowlAt < ac.currentTime) nextBowlAt = ac.currentTime + 2;
  while (nextBowlAt < horizon) {
    bowlAt(nextBowlAt, 0.32 + Math.random() * 0.12, bowlBus, Math.random() < 0.5 ? 196 : 174.6);
    nextBowlAt += 16 + Math.random() * 14;
  }
}

/** Agenda um toque de sino da meditação daqui a `seconds` (preciso mesmo com a tela apagada). */
export function ringBell(seconds: number, strong = 1) {
  const c = build();
  if (!c) return;
  bowlAt(c.currentTime + Math.max(0.05, seconds), 0.55 * strong, bellBus, 220);
}

/** Garante que o contexto esteja ativo (retoma se o sistema o tiver pausado). */
function ensureRunning() {
  if (!ac || !playing) return;
  if (ac.state !== "running") void ac.resume().catch(() => {});
  if (keepAlive && keepAlive.paused) void keepAlive.play().catch(() => {});
  pump();
  if (sleepAt !== null && Date.now() >= sleepAt) stop(8);
}

let hooked = false;
function hook() {
  if (hooked || typeof document === "undefined") return;
  hooked = true;
  document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && ensureRunning());
  window.addEventListener("pageshow", ensureRunning);
  window.addEventListener("focus", ensureRunning);
  try {
    const ms = navigator.mediaSession;
    if (ms) {
      ms.metadata = new MediaMetadata({ title: "Som ambiente", artist: "Enso" });
      ms.setActionHandler("play", () => start());
      ms.setActionHandler("pause", () => stop());
    }
  } catch {
    /* sem Media Session */
  }
}

function clearSchedulers() {
  if (pumpTimer) clearInterval(pumpTimer);
  pumpTimer = null;
}

// iOS: o Web Audio some com o botão de silencioso e só toca como "mídia" se houver um <audio>
// tocando. Um WAV mudo em loop + audioSession "playback" resolvem os dois casos.
let keepAlive: HTMLAudioElement | null = null;
function silentWav(): string {
  const n = 8000; // 1 s a 8 kHz, 8 bits
  const b = new Uint8Array(44 + n);
  const dv = new DataView(b.buffer);
  const w = (o: number, t: string) => [...t].forEach((ch, i) => (b[o + i] = ch.charCodeAt(0)));
  w(0, "RIFF"); dv.setUint32(4, 36 + n, true); w(8, "WAVEfmt ");
  dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
  dv.setUint32(24, 8000, true); dv.setUint32(28, 8000, true); dv.setUint16(32, 1, true); dv.setUint16(34, 8, true);
  w(36, "data"); dv.setUint32(40, n, true);
  b.fill(128, 44);
  let bin = "";
  b.forEach((v) => (bin += String.fromCharCode(v)));
  return "data:audio/wav;base64," + btoa(bin);
}
function unlockPlayback() {
  try {
    const nav = navigator as Navigator & { audioSession?: { type: string } };
    if (nav.audioSession) nav.audioSession.type = "playback";
    if (!keepAlive) {
      keepAlive = new Audio(silentWav());
      keepAlive.loop = true;
      keepAlive.setAttribute("playsinline", "");
    }
    void keepAlive.play().catch(() => {});
  } catch {
    /* sem suporte: segue só com Web Audio */
  }
}

export function start() {
  unlockPlayback();
  const c = build();
  if (!c) return;
  hook();
  if (playing) {
    ensureRunning();
    return;
  }
  token++;
  playing = true;
  void c.resume();
  applyLevels();
  master.gain.cancelScheduledValues(c.currentTime);
  master.gain.setTargetAtTime(1, c.currentTime, 0.9); // entra devagar
  clearSchedulers();
  nextPianoAt = 0;
  nextBowlAt = 0;
  pump();
  pumpTimer = setInterval(ensureRunning, 4000); // vigia: retoma se o sistema pausar
  try {
    if (navigator.mediaSession) navigator.mediaSession.playbackState = "playing";
  } catch {
    /* ok */
  }
  emit();
}

export function stop(fadeSeconds = 0.5) {
  if (!ac || !playing) return;
  const mine = ++token;
  playing = false;
  sleepMin = null;
  sleepAt = null;
  master.gain.setTargetAtTime(0, ac.currentTime, fadeSeconds / 3);
  emit();
  setTimeout(() => {
    if (mine !== token || !ac) return; // recomeçou nesse meio-tempo
    clearSchedulers();
    keepAlive?.pause();
    void ac.suspend();
    try {
      if (navigator.mediaSession) navigator.mediaSession.playbackState = "paused";
    } catch {
      /* ok */
    }
  }, fadeSeconds * 1000 + 600);
}

export function setLevel(layer: Layer, value: number) {
  levels = { ...levels, [layer]: value };
  applyLevels();
}

export const getLevels = (): Levels => ({ ...levels });

export function setLevels(next: Levels) {
  levels = { ...next };
  applyLevels();
}

/** Desliga sozinho depois de N minutos, com um fade longo. null cancela. Usa o relógio do sistema. */
export function setSleep(minutes: number | null) {
  sleepMin = minutes;
  sleepAt = minutes !== null && playing ? Date.now() + minutes * 60_000 : null;
  if (ac && playing && sleepAt !== null) {
    // o fade também fica agendado no relógio de áudio, então vale com a tela bloqueada
    const t = ac.currentTime + minutes! * 60;
    master.gain.cancelScheduledValues(ac.currentTime);
    master.gain.setValueAtTime(1, Math.max(ac.currentTime, t - 8));
    master.gain.linearRampToValueAtTime(0, t);
  } else if (ac && playing) {
    master.gain.cancelScheduledValues(ac.currentTime);
    master.gain.setTargetAtTime(1, ac.currentTime, 0.3);
  }
  emit();
}

export const getSleepAt = () => sleepAt;
