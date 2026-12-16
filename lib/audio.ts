// Motor de áudio do site: efeitos sonoros e músicas sintetizadas ao vivo
// com Web Audio (nenhum arquivo de áudio, nenhum direito autoral).
// Para tocar MP3s seus, coloque em /public/music e adicione na playlist
// com `src`, ex.: { title: "Minha faixa", artist: "Eu", src: "/music/faixa.mp3" }.
import { useSyncExternalStore } from "react";

type Song = {
  bpm: number;
  bars: number;
  swing?: number;
  play: (bar: number, step: number, t: number, sd: number) => void;
};

export type Track = { title: string; artist: string; src?: string; song?: Song };

/* ───────────── estado (store externo para o React) ───────────── */

type State = { sound: boolean; playing: boolean; index: number; volume: number; repeat: boolean; radio: boolean };
let state: State = { sound: false, playing: false, index: 0, volume: 0.7, repeat: false, radio: false };
const listeners = new Set<() => void>();
const set = (patch: Partial<State>) => {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const snapshot = () => state;
export const useAudio = () => useSyncExternalStore(subscribe, snapshot, snapshot);
export const audioState = snapshot;

/* ───────────── grafo de áudio ───────────── */

let ctx: AudioContext | undefined;
let master: GainNode;
let musicIn: GainNode;
let output: GainNode;
let lowpass: BiquadFilterNode;
let highpass: BiquadFilterNode;
let wetInput: GainNode;
let sfxIn: GainNode;
let reverbIn: GainNode;
let analyser: AnalyserNode;
let noise: AudioBuffer;
let pulse: PeriodicWave;

function audio() {
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new AC();
    const c = ctx;
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 3;
    master = c.createGain();
    master.connect(comp).connect(c.destination);

    analyser = c.createAnalyser();
    analyser.fftSize = 128;
    analyser.smoothingTimeConstant = 0.72;
    analyser.connect(master);

    output = c.createGain();
    output.gain.value = state.volume;
    lowpass = c.createBiquadFilter();
    lowpass.frequency.value = state.radio ? 3300 : 20000;
    highpass = c.createBiquadFilter();
    highpass.type = "highpass";
    highpass.frequency.value = state.radio ? 420 : 10;
    output.connect(highpass).connect(lowpass).connect(analyser);
    sfxIn = c.createGain();
    sfxIn.gain.value = 0.55;
    sfxIn.connect(master);

    // reverb de "sala grande" gerado na hora: ruído com decaimento exponencial
    const len = c.sampleRate * 2.6;
    const ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    }
    const reverb = c.createConvolver();
    reverb.buffer = ir;
    reverbIn = c.createGain();
    reverbIn.connect(reverb).connect(output);

    noise = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const n = noise.getChannelData(0);
    for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;

    // onda de pulso 25% (o timbre clássico de chiptune)
    const real = new Float32Array(32);
    for (let i = 1; i < 32; i++) real[i] = (2 / (i * Math.PI)) * Math.sin(i * Math.PI * 0.25);
    pulse = c.createPeriodicWave(real, new Float32Array(32));
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

function send(node: AudioNode, to: AudioNode, wet: number) {
  node.connect(to);
  if (wet > 0) {
    const g = ctx!.createGain();
    g.gain.value = wet;
    node.connect(g).connect(to === musicIn ? wetInput : reverbIn);
  }
}

type ToneOpts = {
  freq: number;
  t: number;
  dur: number;
  type?: OscillatorType | "pulse";
  gain?: number;
  attack?: number;
  release?: number;
  detune?: number;
  cutoff?: number;
  cutoffEnd?: number;
  q?: number;
  wet?: number;
  slide?: number;
  to?: AudioNode;
};

function tone(o: ToneOpts) {
  const c = ctx!;
  const { t, attack = 0.005, release = 0.08, gain = 0.2 } = o;
  const hold = Math.max(attack, o.dur);
  const osc = c.createOscillator();
  if (o.type === "pulse") osc.setPeriodicWave(pulse);
  else osc.type = o.type ?? "sine";
  osc.frequency.setValueAtTime(o.slide ?? o.freq, t);
  if (o.slide) osc.frequency.exponentialRampToValueAtTime(o.freq, t + 0.07);
  osc.detune.value = o.detune ?? 0;
  const g = c.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + attack);
  g.gain.setValueAtTime(gain, t + hold);
  g.gain.exponentialRampToValueAtTime(0.0001, t + hold + release);
  let head: AudioNode = osc;
  if (o.cutoff) {
    const f = c.createBiquadFilter();
    f.frequency.setValueAtTime(o.cutoff, t);
    f.Q.value = o.q ?? 1;
    if (o.cutoffEnd) f.frequency.exponentialRampToValueAtTime(o.cutoffEnd, t + hold + release * 0.6);
    osc.connect(f);
    head = f;
  }
  head.connect(g);
  send(g, o.to ?? musicIn, o.wet ?? 0);
  osc.start(t);
  osc.stop(t + hold + release + 0.05);
}

// sino / piano elétrico por síntese FM
function fm(freq: number, t: number, o: { ratio: number; index: number; dur: number; gain: number; wet?: number; to?: AudioNode }) {
  const c = ctx!;
  const car = c.createOscillator();
  const mod = c.createOscillator();
  const modGain = c.createGain();
  const g = c.createGain();
  car.frequency.value = freq;
  mod.frequency.value = freq * o.ratio;
  modGain.gain.setValueAtTime(freq * o.index, t);
  modGain.gain.exponentialRampToValueAtTime(freq * 0.05, t + o.dur * 0.5);
  mod.connect(modGain).connect(car.frequency);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(o.gain, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
  car.connect(g);
  send(g, o.to ?? musicIn, o.wet ?? 0.3);
  car.start(t);
  mod.start(t);
  car.stop(t + o.dur + 0.05);
  mod.stop(t + o.dur + 0.05);
}

function hiss(t: number, o: { dur: number; gain: number; type: BiquadFilterType; freq: number; q?: number; wet?: number; freqEnd?: number; swell?: boolean; to?: AudioNode }) {
  const c = ctx!;
  const src = c.createBufferSource();
  src.buffer = noise;
  src.loop = o.dur > 0.9;
  const f = c.createBiquadFilter();
  f.type = o.type;
  f.frequency.setValueAtTime(o.freq, t);
  if (o.freqEnd) f.frequency.exponentialRampToValueAtTime(o.freqEnd, t + o.dur);
  f.Q.value = o.q ?? 0.8;
  const g = c.createGain();
  if (o.swell) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(o.gain, t + o.dur);
    g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur + 0.05);
  } else {
    g.gain.setValueAtTime(o.gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
  }
  src.connect(f).connect(g);
  send(g, o.to ?? musicIn, o.wet ?? 0);
  src.start(t, Math.random() * 0.5);
  src.stop(t + o.dur + 0.1);
}

const kick = (t: number, gain = 0.9, chip = false) => {
  const c = ctx!;
  const osc = c.createOscillator();
  osc.type = chip ? "triangle" : "sine";
  osc.frequency.setValueAtTime(chip ? 220 : 150, t);
  osc.frequency.exponentialRampToValueAtTime(42, t + (chip ? 0.08 : 0.13));
  const g = c.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + (chip ? 0.18 : 0.42));
  osc.connect(g).connect(musicIn);
  osc.start(t);
  osc.stop(t + 0.5);
};
const hat = (t: number, gain = 0.07, open = false) =>
  hiss(t, { dur: open ? 0.2 : 0.035, gain, type: "highpass", freq: 7500 });
const snare = (t: number, gain = 0.35, wet = 0.25) => {
  hiss(t, { dur: 0.17, gain, type: "bandpass", freq: 1900, q: 0.7, wet });
  tone({ freq: 185, t, dur: 0.01, release: 0.09, gain: gain * 0.6, type: "triangle" });
};
const clap = (t: number, gain = 0.32) => {
  for (const d of [0, 0.011, 0.023]) hiss(t + d, { dur: 0.05, gain, type: "bandpass", freq: 1250, q: 1.2 });
  hiss(t + 0.03, { dur: 0.22, gain: gain * 0.7, type: "bandpass", freq: 1250, q: 1, wet: 0.35 });
};

// pseudo-aleatório determinístico (a música é sempre a mesma)
const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/* ───────────── as músicas ───────────── */

// 1. ambient aero: pads, sinos e gotas d'água
const aero: Song = (() => {
  const chords = [
    [53, 57, 60, 64, 67],
    [52, 55, 59, 62, 66],
    [50, 53, 57, 60, 64],
    [48, 52, 55, 59, 62],
  ];
  const roots = [41, 40, 38, 36];
  const arp = [0, 2, 4, 1, 3, 4, 2, 1];
  return {
    bpm: 92,
    bars: 48,
    play(bar, step, t, sd) {
      const ci = Math.floor(bar / 2) % 4;
      const ch = chords[ci];
      const brk = bar >= 32 && bar < 40;
      const drums = bar >= 8 && !brk && bar < 46;
      if (bar % 2 === 0 && step === 0)
        for (const m of ch)
          for (const dt of [-9, 9])
            tone({ freq: mtof(m), t, dur: sd * 32, type: "sawtooth", detune: dt, gain: 0.022, attack: 0.9, release: 1.6, cutoff: 950, wet: 0.6 });
      if (bar >= 4 && step % 2 === 0 && (!brk || step % 4 === 0))
        fm(mtof(ch[arp[(step / 2) % 8]] + 12), t, { ratio: 3.5, index: 1.6, dur: 1.4, gain: 0.05, wet: 0.55 });
      if (bar >= 8 && !brk) {
        if (step === 0) tone({ freq: mtof(roots[ci]), t, dur: sd * 6, gain: 0.24, release: 0.2 });
        if (step === 10) tone({ freq: mtof(roots[ci]), t, dur: sd * 2, gain: 0.2, release: 0.15 });
      }
      if (drums) {
        if (step === 0 || step === 10) kick(t, 0.6);
        if (step === 4 || step === 12) snare(t, 0.16, 0.45);
        if (step % 2 === 0) hat(t, step % 4 === 2 ? 0.05 : 0.025);
      }
      if (hash(bar * 16 + step) < 0.05)
        tone({ freq: 1500 + hash(bar + step) * 1200, slide: 600, t, dur: 0.01, release: 0.14, gain: 0.06, wet: 0.75 });
    },
  };
})();

// 2. eurodance: bumbo reto, baixo no contratempo e o refrão no lead
const euro: Song = (() => {
  const chords = [
    [57, 60, 64],
    [53, 57, 60],
    [55, 60, 64],
    [55, 59, 62],
  ];
  const roots = [45, 41, 48, 43];
  const hook = [
    [76, 0, 76, 79, 0, 76, 74, 72],
    [72, 0, 72, 74, 0, 72, 69, 0],
    [67, 0, 72, 76, 0, 74, 72, 74],
    [74, 0, 71, 67, 71, 74, 79, 0],
  ];
  const pat = [0, 1, 2, 1, 2, 0, 1, 2, 0, 1, 2, 1, 2, 0, 2, 1];
  return {
    bpm: 140,
    bars: 72,
    play(bar, step, t, sd) {
      const ci = bar % 4;
      const ch = chords[ci];
      const brk = bar >= 32 && bar < 40;
      const lead = bar >= 16 && bar < 64;
      const drums = bar >= 8 && !brk;
      if (step === 0)
        for (const m of ch)
          for (const dt of [-12, 12])
            tone({ freq: mtof(m), t, dur: sd * 15, type: "sawtooth", detune: dt, gain: 0.018, attack: 0.25, release: 0.5, cutoff: brk ? 2200 : 1400, wet: 0.35 });
      const open = bar < 8 ? 500 + bar * 450 : 3600;
      const n = mtof(ch[pat[step]] + 12);
      for (const dt of [-8, 8])
        tone({ freq: n, t, dur: sd * 0.4, type: "sawtooth", detune: dt, gain: brk ? 0.02 : 0.032, release: 0.13, cutoff: open, cutoffEnd: 500, wet: 0.3 });
      if (drums) {
        if (step % 4 === 0) kick(t, 0.85);
        if (step % 4 === 2) {
          tone({ freq: mtof(roots[ci] + 12), t, dur: sd * 1.4, type: "sawtooth", gain: 0.14, release: 0.06, cutoff: 700, q: 4 });
          hat(t, 0.09, true);
        } else hat(t, 0.025);
        if (step === 4 || step === 12) clap(t, 0.3);
      }
      if (lead && step % 2 === 0) {
        const m = hook[ci][step / 2];
        if (m)
          for (const dt of [-10, 10])
            tone({ freq: mtof(m), t, dur: sd * 1.6, type: "square", detune: dt, gain: brk ? 0.03 : 0.036, release: 0.12, cutoff: 3200, wet: 0.4 });
      }
      if (bar === 38 && step === 0) hiss(t, { dur: sd * 32, gain: 0.12, type: "highpass", freq: 300, freqEnd: 9000, swell: true, wet: 0.3 });
    },
  };
})();

// 3. chiptune: pulso 25%, baixo triangular e bateria de ruído
const chip: Song = (() => {
  const A = [
    [60, 64, 67],
    [57, 60, 64],
    [53, 57, 60],
    [55, 59, 62],
  ];
  const B = [
    [53, 57, 60],
    [55, 59, 62],
    [52, 55, 59],
    [57, 60, 64],
  ];
  const leadA = [
    [79, 0, 76, 79, 84, 0, 83, 79],
    [81, 0, 76, 81, 84, 0, 83, 81],
    [77, 79, 81, 0, 84, 0, 81, 79],
    [79, 0, 74, 0, 71, 74, 79, 83],
  ];
  const leadB = [
    [72, 77, 81, 77, 84, 81, 77, 81],
    [74, 79, 83, 79, 86, 83, 79, 83],
    [76, 79, 83, 79, 88, 83, 79, 76],
    [81, 0, 81, 83, 84, 0, 88, 0],
  ];
  return {
    bpm: 150,
    bars: 64,
    play(bar, step, t, sd) {
      const isB = (bar >= 16 && bar < 24) || (bar >= 40 && bar < 48);
      const ci = bar % 4;
      const ch = (isB ? B : A)[ci];
      const solo = bar >= 32 && bar < 40;
      tone({ freq: mtof(ch[step % 3] + (solo ? 24 : 12)), t, dur: sd * 0.7, type: "pulse", gain: 0.05, release: 0.02 });
      if (bar >= 4) {
        if (step % 2 === 0) tone({ freq: mtof(ch[0] - 24 + (step % 4 === 2 ? 12 : 0)), t, dur: sd * 1.6, type: "triangle", gain: 0.26, release: 0.03 });
        if (step === 0 || step === 8 || step === 10) kick(t, 0.7, true);
        if (step === 4 || step === 12) hiss(t, { dur: 0.09, gain: 0.22, type: "bandpass", freq: 2600, q: 0.6 });
        if (step % 4 === 2) hat(t, 0.05);
      }
      if (bar >= 8 && !solo && step % 2 === 0) {
        const m = (isB ? leadB : leadA)[ci][step / 2];
        const up = bar >= 56 ? 12 : 0;
        if (m) tone({ freq: mtof(m + up), t, dur: sd * 1.7, type: "square", gain: 0.045, release: 0.05, wet: 0.12 });
      }
    },
  };
})();

// 4. R&B de madrugada: piano elétrico, swing e chiado de fita
const rnb: Song = (() => {
  const chords = [
    [53, 57, 60, 64],
    [53, 59, 64, 69],
    [52, 55, 59, 62],
    [55, 61, 65, 69],
  ];
  const roots = [38, 43, 36, 45];
  const mel: Record<number, number>[] = [
    { 2: 81, 8: 77, 12: 76 },
    { 2: 74, 6: 76, 12: 71 },
    { 0: 79, 8: 76 },
    { 2: 73, 6: 76, 10: 77, 14: 76 },
  ];
  return {
    bpm: 84,
    bars: 40,
    swing: 0.2,
    play(bar, step, t, sd) {
      const ci = bar % 4;
      const brk = bar >= 24 && bar < 28;
      const full = bar >= 4 && !brk;
      if (step === 0 || step === 6 || step === 10)
        for (const m of chords[ci]) fm(mtof(m), t, { ratio: 1, index: 1.1, dur: step === 0 ? 1.6 : 0.7, gain: 0.045, wet: 0.35 });
      if (step === 0 && bar % 4 === 0) hiss(t, { dur: sd * 64, gain: 0.012, type: "highpass", freq: 3500 });
      if (full) {
        const r = mtof(roots[ci]);
        if (step === 0) tone({ freq: r, t, dur: sd * 3, gain: 0.3, release: 0.1, cutoff: 600 });
        if (step === 6) tone({ freq: r, t, dur: sd, gain: 0.24, release: 0.08 });
        if (step === 10) tone({ freq: r * 1.5, t, dur: sd * 2, gain: 0.2, release: 0.1 });
        if (step === 14) tone({ freq: mtof(roots[(ci + 1) % 4] - 1), t, dur: sd, gain: 0.18, release: 0.06 });
        if (step === 0 || step === 7 || step === 10) kick(t, 0.75);
        if (step === 4 || step === 12) snare(t, 0.3, 0.4);
        hat(t, step % 2 ? 0.025 : 0.055, step === 14 && bar % 2 === 1);
      }
      if (bar >= 8 && !brk && mel[ci][step]) fm(mtof(mel[ci][step]), t, { ratio: 3.5, index: 1.2, dur: 1.2, gain: 0.05, wet: 0.5 });
    },
  };
})();

// 5. electro de rave: baixo ácido ressonante, stabs e uma virada de caixa
const electro: Song = (() => {
  const chords = [
    [65, 68, 72],
    [65, 68, 73],
    [63, 68, 72],
    [63, 67, 70],
  ];
  const roots = [41, 37, 44, 39];
  const stabs = [0, 3, 6, 10, 12];
  return {
    bpm: 128,
    bars: 64,
    play(bar, step, t, sd) {
      const ci = Math.floor(bar / 2) % 4;
      const brk = bar >= 32 && bar < 40;
      const stabsOn = (bar >= 16 && bar < 32) || (bar >= 40 && bar < 56);
      if (!brk) {
        if (step % 4 === 0) kick(t, 0.95);
        if (bar >= 8 && (step === 4 || step === 12)) clap(t, 0.32);
        if (step % 4 === 2) hat(t, 0.1, true);
        else if (bar >= 16) hat(t, 0.03);
        if (step % 4 !== 0) {
          const open = bar < 16 ? 350 + (bar % 8) * 260 : 2600;
          tone({ freq: mtof(roots[ci] + (step % 4 === 2 ? 12 : 0)), t, dur: sd * 0.7, type: "sawtooth", gain: 0.11, release: 0.05, cutoff: open, cutoffEnd: 160, q: 9 });
          tone({ freq: mtof(roots[ci]), t, dur: sd * 0.7, type: "square", gain: 0.05, release: 0.05, cutoff: 500 });
        }
      } else {
        if (step === 0 && bar % 2 === 0)
          for (const m of chords[ci])
            for (const dt of [-12, 12])
              tone({ freq: mtof(m), t, dur: sd * 30, type: "sawtooth", detune: dt, gain: 0.02, attack: 0.6, release: 0.8, cutoff: 600 + (bar - 32) * 300, wet: 0.5 });
        // virada de caixa: semínimas, colcheias e semicolcheias
        const every = bar < 36 ? 0 : bar < 38 ? 4 : bar < 39 ? 2 : 1;
        if (every && step % every === 0) snare(t, 0.1 + (bar - 36) * 0.05 + step * 0.006, 0.2);
        if (bar === 36 && step === 0) hiss(t, { dur: sd * 64, gain: 0.14, type: "highpass", freq: 300, freqEnd: 10000, swell: true, wet: 0.3 });
      }
      if (bar === 40 && step === 0) hiss(t, { dur: 1.8, gain: 0.2, type: "highpass", freq: 5000, wet: 0.45 });
      if (stabsOn && stabs.includes(step))
        for (const m of chords[ci])
          for (const dt of [-14, 0, 14])
            tone({ freq: mtof(m), t, dur: sd * 1.2, type: "sawtooth", detune: dt, gain: 0.022, release: 0.12, cutoff: 5000, cutoffEnd: 900, wet: 0.3 });
    },
  };
})();

// 6. bossa de lounge de shopping: violão/rhodes no ritmo, clave e flauta
const bossa: Song = (() => {
  const chords = [
    [52, 55, 59, 62],
    [52, 55, 59, 62],
    [53, 57, 60, 64],
    [53, 59, 64, 69],
    [50, 55, 59, 64],
    [55, 61, 65, 69],
    [53, 57, 60, 64],
    [53, 56, 59, 62],
  ];
  const roots = [36, 36, 38, 43, 40, 45, 38, 43];
  const comp = [
    [0, 3, 6, 10, 12],
    [2, 6, 9, 12],
  ];
  const clave = [
    [0, 6, 12],
    [4, 8],
  ];
  // passo: [nota, duração em passos]
  const mel: Record<number, [number, number]>[] = [
    { 0: [79, 6], 6: [76, 2], 8: [74, 4], 12: [76, 4] },
    { 0: [71, 12] },
    { 0: [77, 6], 6: [76, 2], 8: [74, 4], 12: [72, 4] },
    { 0: [76, 12] },
    { 0: [74, 4], 4: [71, 4], 8: [74, 4], 12: [79, 4] },
    { 0: [77, 8], 8: [73, 8] },
    { 0: [76, 6], 6: [77, 2], 8: [81, 8] },
    { 0: [80, 6], 6: [79, 2], 8: [77, 4], 12: [74, 4] },
  ];
  return {
    bpm: 132,
    bars: 56,
    play(bar, step, t, sd) {
      const ci = bar % 8;
      const lead = (bar >= 8 && bar < 24) || (bar >= 32 && bar < 48);
      const solo = bar >= 24 && bar < 32;
      if (comp[bar % 2].includes(step))
        for (const m of chords[ci]) fm(mtof(m), t, { ratio: 1, index: 0.7, dur: 0.55, gain: 0.034, wet: 0.3 });
      if (step === 0) tone({ freq: mtof(roots[ci]), t, dur: sd * 7, type: "triangle", gain: 0.28, release: 0.1, cutoff: 700 });
      if (step === 8) tone({ freq: mtof(roots[ci] + 7), t, dur: sd * 6, type: "triangle", gain: 0.24, release: 0.1, cutoff: 700 });
      if (bar >= 4 && bar < 52) {
        if (clave[bar % 2].includes(step)) {
          hiss(t, { dur: 0.03, gain: 0.22, type: "bandpass", freq: 1700, q: 6 });
          tone({ freq: 820, t, dur: 0.005, release: 0.03, gain: 0.06, type: "triangle" });
        }
        if (step % 2 === 0) hiss(t, { dur: step % 4 === 2 ? 0.09 : 0.05, gain: step % 4 === 2 ? 0.04 : 0.022, type: "bandpass", freq: 5200, q: 0.6 });
        if (step === 0 || step === 8) kick(t, 0.38);
      }
      const note = mel[ci][step];
      if (lead && note) tone({ freq: mtof(note[0]), t, dur: sd * note[1], type: "triangle", gain: 0.07, attack: 0.04, release: 0.25, cutoff: 2600, wet: 0.45 });
      if (solo && step % 2 === 0) fm(mtof(chords[ci][(step / 2) % 4] + 12), t, { ratio: 3.5, index: 1.1, dur: 0.9, gain: 0.045, wet: 0.5 });
    },
  };
})();

// 7. toque polifônico: FM de celular flip, com a subida de tom no final
const ring: Song = (() => {
  const chords = [
    [60, 64, 67],
    [55, 59, 62],
    [57, 60, 64],
    [53, 57, 60],
  ];
  const tune = [
    [76, 0, 79, 76, 84, 0, 83, 79],
    [74, 0, 79, 74, 83, 0, 81, 79],
    [72, 0, 76, 81, 84, 83, 81, 76],
    [77, 0, 81, 84, 86, 0, 84, 0],
  ];
  return {
    bpm: 125,
    bars: 48,
    play(bar, step, t, sd) {
      const ci = bar % 4;
      const up = bar >= 32 ? 2 : 0;
      const ch = chords[ci];
      if (step % 2 === 0) {
        if (bar >= 4) fm(mtof(ch[(step / 2) % 3] + up), t, { ratio: 2, index: 0.6, dur: 0.18, gain: 0.03, wet: 0.1 });
        const m = tune[ci][step / 2];
        if (m) {
          fm(mtof(m + up), t, { ratio: 1, index: 1.4, dur: sd * 1.8, gain: 0.075, wet: 0.15 });
          if (bar >= 16) fm(mtof(m + up - 12), t, { ratio: 1, index: 1, dur: sd * 1.8, gain: 0.04, wet: 0.15 });
        }
      }
      if (bar >= 8) {
        if (step % 4 === 0) tone({ freq: mtof(ch[0] - 24 + up), t, dur: sd * 2.5, type: "square", gain: 0.07, release: 0.04, cutoff: 900 });
        if (step === 0 || step === 8) kick(t, 0.6, true);
        if (step === 4 || step === 12) hiss(t, { dur: 0.08, gain: 0.16, type: "bandpass", freq: 3000, q: 0.7 });
        if (step % 2 === 0) hat(t, 0.035);
      }
    },
  };
})();

// Synthpop noturno com arpejo e eco em colcheia pontuada.
const neon: Song = (() => {
  const chords = [
    [50, 57, 60, 65, 69],
    [46, 53, 57, 62, 65],
    [41, 48, 55, 57, 64],
    [48, 55, 58, 62, 67],
  ];
  const melody = [
    [81, 77, 76, 74, 72],
    [74, 77, 81, 84, 81],
    [79, 77, 76, 72, 69],
    [72, 74, 76, 79, 76],
  ];
  return {
    bpm: 112,
    bars: 48,
    play(bar, step, t, sd) {
      const i = bar % 4,
        chord = chords[i];
      const beat = bar < 20 || (bar >= 24 && bar < 44);
      if (step === 0) {
        for (const n of chord.slice(1))
          for (const detune of [-9, 9])
            tone({
              freq: mtof(n),
              t,
              dur: 13 * sd,
              type: "sawtooth",
              gain: 0.021,
              detune,
              attack: 0.14,
              release: 0.62,
              cutoff: 950,
              cutoffEnd: 420,
              wet: 0.45,
            });
      }
      if ([0, 3, 6, 8, 10, 14].includes(step))
        tone({ freq: mtof(chord[0] - (step === 10 ? 0 : 12)), t, dur: sd * 1.55, type: "triangle", gain: 0.23, release: 0.12 });
      if (step % 2 === 0) {
        const n = chord[[1, 3, 4, 2, 3, 1, 4, 3][step / 2]] + 12;
        fm(mtof(n), t, { ratio: 2, index: 0.55, dur: 0.65, gain: step % 4 ? 0.044 : 0.029, wet: 0.45 });
        if (beat) hat(t, 0.035, step === 14);
      }
      if (beat && [0, 6, 8].includes(step)) kick(t, 0.61);
      if (beat && (step === 4 || step === 12)) snare(t, 0.21, 0.33);
      const pos = [0, 3, 7, 10, 14].indexOf(step);
      if (pos >= 0 && bar % 8 < 6 && bar < 44) {
        const n = mtof(melody[i][pos]);
        tone({ freq: n, t, dur: sd * 1.5, type: "pulse", gain: 0.046, cutoff: 2250, cutoffEnd: 900, release: 0.21, wet: 0.37 });
        tone({ freq: n, t: t + sd * 3, dur: sd, type: "triangle", gain: 0.034, release: 0.16 });
      }
    },
  };
})();

// Lo-fi de fim de tarde, com acordes de piano elétrico e baixo sincopado.
const sunset: Song = (() => {
  const chords = [
    [55, 59, 62, 69],
    [54, 57, 61, 64],
    [52, 55, 59, 62],
    [52, 56, 59, 65],
  ];
  const bass = [43, 42, 40, 45];
  return {
    bpm: 78,
    bars: 32,
    swing: 0.23,
    play(bar, step, t, sd) {
      const i = bar % 4;
      if ([0, 7, 10].includes(step))
        chords[i].forEach((note, j) => fm(mtof(note), t + j * 0.018, { ratio: 1, index: 0.85, dur: step ? 1.04 : 2.9, gain: 0.072, wet: 0.25 }));
      if ([0, 6, 9, 14].includes(step))
        tone({ freq: mtof(bass[i] + (step === 9 ? 7 : 0)), t, dur: sd * (step ? 1.3 : 4), gain: 0.21, type: "triangle", cutoff: 330, release: 0.22 });
      if (bar % 8 < 7) {
        if (step === 0 || step === 9 || (step === 6 && i % 2)) kick(t, 0.55);
        if (step === 4 || step === 12) snare(t + 0.018, 0.17, 0.19);
        if (step % 2 === 0 || step === 7) hat(t, 0.018 + 0.019 * hash(bar * 16 + step));
      }
      const melodyStep = [2, 5, 8, 11, 15].indexOf(step);
      if ((bar % 8 < 4 || bar >= 16) && melodyStep >= 0) {
        const n = chords[i][[3, 2, 1, 2, 0][melodyStep]] + 12;
        fm(mtof(n), t, { ratio: 3, index: 0.58, dur: 1.46, gain: 0.055, wet: 0.52 });
      }
    },
  };
})();

export const playlist: Track[] = [
  { title: "Neon na Discada", artist: "HW Synth Club", song: neon },
  { title: "Pôr do Sol em SC", artist: "Wilvert Lo-Fi", song: sunset },
  { title: "Eurodance 2004 (Radio Edit)", artist: "DJ Wilvert", song: euro },
  { title: "Aero Dreams", artist: "Bolhas de Sabão", song: aero },
  { title: "LAN House às 3 da Manhã", artist: "8-bit Wilvert", song: chip },
  { title: "Madrugada no Messenger", artist: "Wilvert feat. Discada", song: rnb },
  { title: "Electro de Rave 2008", artist: "Wilvert & os Glowsticks", song: electro },
  { title: "Bossa no Lounge do Shopping", artist: "Wilvert Trio", song: bossa },
  { title: "Toque Polifônico 40 Vozes", artist: "Celular Flip", song: ring },
];

export const playChiptune = () => play(playlist.findIndex(track => track.song === chip));

/* ───────────── sequenciador ───────────── */

let timer: number | undefined;
let stepIdx = 0;
let nextTime = 0;
let el: HTMLAudioElement | undefined;

const current = () => playlist[state.index];
const stepDur = (s: Song) => 60 / s.bpm / 4;

function tick() {
  const song = current().song;
  if (!song || !ctx) return;
  const sd = stepDur(song);
  // abas em segundo plano têm timers lentos: agenda mais à frente
  const ahead = document.hidden ? 1.2 : 0.15;
  while (nextTime < ctx.currentTime + ahead) {
    if (stepIdx >= song.bars * 16) {
      if (ctx.currentTime >= nextTime) ended();
      return;
    }
    if (nextTime < ctx.currentTime - sd) nextTime = ctx.currentTime;
    const bar = Math.floor(stepIdx / 16);
    const step = stepIdx % 16;
    song.play(bar, step, nextTime + (step % 2 ? sd * (song.swing ?? 0) : 0), sd);
    nextTime += sd;
    stepIdx++;
  }
}

function ended() {
  if (!state.repeat) return next();
  stepIdx = 0;
  if (el) el.currentTime = 0;
  startEngine();
}

function stopEngine() {
  if (ctx && timer) {
    // Cada execução tem sua própria saída. Silencia inclusive as notas já agendadas.
    const t = ctx.currentTime;
    for (const bus of [musicIn, wetInput]) {
      bus.gain.setTargetAtTime(0, t, 0.006);
      window.setTimeout(() => bus.disconnect(), 60);
    }
  }
  window.clearInterval(timer);
  timer = undefined;
  el?.pause();
}

function startEngine() {
  const c = audio();
  const track = current();
  stopEngine();
  if (track.src) {
    if (!el) {
      el = new Audio();
      el.addEventListener("ended", ended);
      c.createMediaElementSource(el).connect(output);
    }
    if (el.dataset.src !== track.src) {
      el.src = track.src;
      el.dataset.src = track.src;
    }
    void el.play();
    return;
  }
  musicIn = c.createGain();
  musicIn.connect(output);
  wetInput = c.createGain();
  wetInput.connect(reverbIn);
  nextTime = c.currentTime + 0.035;
  tick();
  timer = window.setInterval(tick, 25);
}

/* ───────────── API pública ───────────── */

export function setSound(on: boolean) {
  if (on) {
    audio();
    master.gain.value = 1;
  } else {
    if (ctx) master.gain.value = 0;
    pause();
  }
  set({ sound: on, playing: on && state.playing });
}

export function play(index = state.index) {
  if (index !== state.index) {
    stepIdx = 0;
    if (el) el.currentTime = 0;
  }
  set({ index, playing: true });
  setSound(true);
  startEngine();
}

export function pause() {
  const song = current().song;
  if (timer && song) stepIdx = Math.floor(getTime().elapsed / stepDur(song));
  stopEngine();
  set({ playing: false });
}

export const toggle = () => (state.playing ? pause() : play());

export function stop() {
  pause();
  stepIdx = 0;
  if (el) el.currentTime = 0;
}

export function next() {
  const i = (state.index + 1) % playlist.length;
  stepIdx = 0;
  if (state.playing) play(i);
  else set({ index: i });
}

export function prev() {
  const i = (state.index - 1 + playlist.length) % playlist.length;
  stepIdx = 0;
  if (state.playing) play(i);
  else set({ index: i });
}

export const toggleRepeat = () => set({repeat: !state.repeat});

export function toggleRadio() {
  const radio = !state.radio;
  if (ctx) {
    lowpass.frequency.setTargetAtTime(radio ? 3300 : 20000, ctx.currentTime, 0.03);
    highpass.frequency.setTargetAtTime(radio ? 420 : 10, ctx.currentTime, 0.03);
  }
  set({radio});
}

export function setVolume(v: number) {
  if (ctx) output.gain.setTargetAtTime(v, ctx.currentTime, 0.02);
  set({ volume: v });
}

export function seek(fraction: number) {
  const track = current();
  if (track.song) {
    stepIdx = Math.min(track.song.bars * 16 - 1, Math.floor(fraction * track.song.bars * 16));
    if (state.playing) startEngine();
  } else if (el?.duration) el.currentTime = fraction * el.duration;
}

export function getTime() {
  const track = current();
  if (track.song) {
    const sd = stepDur(track.song);
    const lag = ctx && timer ? Math.max(0, nextTime - ctx.currentTime) : 0;
    return { elapsed: Math.max(0, stepIdx * sd - lag), duration: track.song.bars * 16 * sd };
  }
  return { elapsed: el?.currentTime ?? 0, duration: el?.duration || 0 };
}

export const getAnalyser = () => (ctx ? analyser : undefined);

/* ───────────── efeitos sonoros ───────────── */

const ready = () => (state.sound ? audio() : undefined);

export const sfx = {
  snap(assemble: boolean) {
    const c = ready();
    if (!c) return;
    const t = c.currentTime;
    const notes = assemble ? [64, 71, 76] : [76, 71, 64];
    notes.forEach((n, i) => fm(mtof(n), t + i * 0.055, {ratio: 2, index: 1.2, dur: 0.32, gain: 0.08, wet: 0, to: sfxIn}));
    hiss(t, {dur: 0.07, gain: 0.08, type: "bandpass", freq: 1500, to: sfxIn});
  },
  click() {
    const c = ready();
    if (!c) return;
    const t = c.currentTime;
    tone({ freq: 2100, t, dur: 0.005, release: 0.05, gain: 0.07, to: sfxIn });
    tone({ freq: 3150, t, dur: 0.005, release: 0.035, gain: 0.03, to: sfxIn });
  },
  pop() {
    const c = ready();
    if (!c) return;
    tone({ freq: 950, slide: 280, t: c.currentTime, dur: 0.02, release: 0.08, gain: 0.14, to: sfxIn, wet: 0.2 });
  },
  chime() {
    const c = ready();
    if (!c) return;
    const t = c.currentTime + 0.05;
    [53, 60, 64, 67, 72, 76, 79, 84].forEach((m, i) => {
      fm(mtof(m), t + i * 0.075, { ratio: 3.5, index: 1.3, dur: 2.4, gain: 0.07, wet: 0.7, to: sfxIn });
      tone({ freq: mtof(m - 12), t: t + i * 0.075, dur: 1.2, attack: 0.3, release: 1.6, type: "triangle", gain: 0.04, to: sfxIn, wet: 0.6 });
    });
  },
  ding() {
    const c = ready();
    if (!c) return;
    const t = c.currentTime;
    fm(mtof(79), t, { ratio: 3.5, index: 1, dur: 1, gain: 0.12, wet: 0.5, to: sfxIn });
    fm(mtof(86), t + 0.13, { ratio: 3.5, index: 1, dur: 1.3, gain: 0.12, wet: 0.5, to: sfxIn });
  },
  nudge() {
    const c = ready();
    if (!c) return;
    const t = c.currentTime;
    for (let i = 0; i < 10; i++)
      tone({ freq: i % 2 ? 92 : 74, t: t + i * 0.045, dur: 0.03, release: 0.02, type: "square", gain: 0.16, cutoff: 1100, to: sfxIn });
  },
  blub() {
    const c = ready();
    if (!c) return;
    const t = c.currentTime;
    tone({ freq: 900, slide: 250, t, dur: 0.02, release: 0.09, gain: 0.12, to: sfxIn, wet: 0.3 });
    tone({ freq: 1300, slide: 400, t: t + 0.09, dur: 0.02, release: 0.08, gain: 0.08, to: sfxIn, wet: 0.3 });
  },
  // internet discada (~3,2 s): número discado, tom do provedor, handshake e o chiado.
  // Com `busy`, a primeira ligação dá ocupado (tom de 425 Hz) e ele disca de novo (+2,6 s).
  // Devolve uma função que corta o som (para quando o visitante pula a abertura).
  modem(busy = false) {
    const c = ready();
    if (!c) return () => {};
    const bus = c.createGain();
    bus.connect(sfxIn);
    const dtmf = [[852, 1209], [697, 1336], [941, 1336], [770, 1477], [697, 1209], [852, 1477], [770, 1336]];
    const dial = (t: number) =>
      dtmf.forEach(([lo, hi], i) => {
        for (const freq of [lo, hi]) tone({ freq, t: t + i * 0.105, dur: 0.07, release: 0.01, gain: 0.05, to: bus });
      });
    let t = c.currentTime + 0.05;
    dial(t);
    if (busy) {
      for (let i = 0; i < 3; i++) tone({ freq: 425, t: t + 0.95 + i * 0.5, dur: 0.25, release: 0.02, gain: 0.07, to: bus });
      t += 2.6;
      dial(t);
    }
    t += 0.85;
    tone({ freq: 2100, t, dur: 0.5, attack: 0.02, release: 0.03, gain: 0.05, to: bus });
    t += 0.58;
    for (let i = 0; i < 14; i++) tone({ freq: [1270, 1070, 2225, 2025, 1650, 980][i % 6], t: t + i * 0.03, dur: 0.025, release: 0.005, type: "triangle", gain: 0.045, to: bus });
    t += 0.45;
    hiss(t, { dur: 0.95, gain: 0.06, type: "bandpass", freq: 1800, q: 1.4, to: bus });
    for (let i = 0; i < 6; i++) tone({ freq: 600 + (i % 3) * 700, t: t + i * 0.11, dur: 0.06, release: 0.02, type: "square", gain: 0.014, cutoff: 2600, to: bus });
    hiss(t + 0.6, { dur: 0.95, gain: 0.05, type: "highpass", freq: 1500, to: bus });
    return () => bus.gain.setTargetAtTime(0, c.currentTime, 0.03);
  },
  tada() {
    const c = ready();
    if (!c) return;
    const t = c.currentTime;
    [72, 76, 79, 84].forEach((m, i) => fm(mtof(m), t + i * 0.06, { ratio: 3.5, index: 1.2, dur: 1.2, gain: 0.08, wet: 0.5, to: sfxIn }));
    for (const m of [60, 64, 67, 72]) tone({ freq: mtof(m), t: t + 0.26, dur: 0.5, attack: 0.02, release: 0.8, type: "triangle", gain: 0.05, to: sfxIn, wet: 0.5 });
  },
};
