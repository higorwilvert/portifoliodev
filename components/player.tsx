"use client";

import { ListMusic, Radio, Repeat1, Minus, Pause, Play, SkipBack, SkipForward, Square } from "lucide-react";
import { type PointerEvent, useEffect, useRef, useState } from "react";
import {
  getAnalyser,
  getTime,
  next,
  pause,
  play,
  playlist,
  prev,
  seek,
  setVolume,
  stop,
  toggle,
  toggleRadio,
  toggleRepeat,
  useAudio,
} from "@/lib/audio";

const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export default function Player() {
  const { playing, index, volume, radio, repeat } = useAudio();
  const [mini, setMini] = useState(false);
  const [list, setList] = useState(false);
  const [wave, setWave] = useState(false);
  const [revision, refresh] = useState(0);
  const shell = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const clock = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLInputElement>(null);
  const drag = useRef<{ dx: number; dy: number } | null>(null);
  const track = playlist[index];

  useEffect(() => {
    const small = window.matchMedia("(max-width: 1100px), (max-height: 680px)");
    const resize = () => {
      if (small.matches) setMini(true);
      shell.current?.removeAttribute("style");
    };
    const open = () => {
      setMini(false);
      setList(true);
    };
    resize();
    small.addEventListener("change", resize);
    window.addEventListener("hw:player", open);
    return () => {
      small.removeEventListener("change", resize);
      window.removeEventListener("hw:player", open);
    };
  }, []);

  useEffect(() => {
    const el = shell.current;
    if (!el) return;
    const clamp = () => {
      if (!el.style.top) return;
      if (window.innerWidth <= 760) return el.removeAttribute("style");
      el.style.top = Math.max(8, Math.min(el.offsetTop, innerHeight - el.offsetHeight - 8)) + "px";
      el.style.left = Math.max(8, Math.min(el.offsetLeft, innerWidth - el.offsetWidth - 8)) + "px";
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMini(true);
    };
    clamp();
    window.addEventListener("resize", clamp);
    window.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("resize", clamp);
      window.removeEventListener("keydown", escape);
    };
  }, [mini, list]);

  // um único loop de animação desenha o espectro e atualiza o relógio
  useEffect(() => {
    if (mini) return;
    const cv = canvas.current!;
    const g = cv.getContext("2d")!;
    const bins = 18;
    const levels = new Float32Array(bins);
    const peaks = new Float32Array(bins);
    let data: Uint8Array<ArrayBuffer> | undefined;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer = 0;
    const draw = () => {
      if (playing && (document.hidden || cv.closest("[inert]"))) {
        timer = window.setTimeout(draw, 500);
        return;
      }
      const an = getAnalyser();
      if (an && !data) data = new Uint8Array(an.frequencyBinCount);
      if (an && data && playing && !calm.matches) {
        if (wave) an.getByteTimeDomainData(data);
        else an.getByteFrequencyData(data);
      }
      const w = cv.width;
      const h = cv.height;
      g.clearRect(0, 0, w, h);
      const bw = w / bins;
      if (wave) {
        g.beginPath();
        g.strokeStyle = "#79ffbf";
        g.lineWidth = 2;
        for (let i = 0; i < 64; i++) {
          const sample = data && playing && !calm.matches ? data[i] : 128;
          g.lineTo((i * w) / 63, h / 2 + (sample - 128) * 0.21);
        }
        g.stroke();
      } else {
        for (let i = 0; i < bins; i++) {
          const v = data && playing && !calm.matches ? data[Math.floor(Math.pow(i / bins, 1.4) * 40) + 1] / 255 : 0;
          levels[i] = Math.max(v, levels[i] * 0.86);
          peaks[i] = Math.max(levels[i], peaks[i] - 0.012);
          const bh = Math.round(levels[i] * (h - 3));
          for (let y = 0; y < bh; y += 3) {
            const k = y / h;
            g.fillStyle = k > 0.75 ? "#ff5d5d" : k > 0.5 ? "#ffe25d" : "#5dffa0";
            g.fillRect(i * bw + 1, h - y - 2, bw - 2, 2);
          }
          g.fillStyle = "#d9fff0";
          g.fillRect(i * bw + 1, h - Math.round(peaks[i] * (h - 3)) - 3, bw - 2, 1);
        }
      }
      const { elapsed, duration } = getTime();
      if (clock.current) clock.current.textContent = fmt(elapsed);
      if (bar.current) bar.current.value = String(duration ? Math.min(1000, (elapsed / duration) * 1000) : 0);
      if (playing) timer = window.setTimeout(draw, calm.matches ? 500 : 33);
    };
    draw();
    return () => window.clearTimeout(timer);
  }, [mini, playing, wave, index, revision]);

  function onDown(e: PointerEvent<HTMLDivElement>) {
    if ((e.target as HTMLElement).closest("button") || window.innerWidth <= 760) return;
    const r = shell.current!.getBoundingClientRect();
    drag.current = { dx: e.clientX - r.left, dy: e.clientY - r.top };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function onMove(e: PointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    const el = shell.current!;
    const x = Math.min(Math.max(8, e.clientX - drag.current.dx), window.innerWidth - el.offsetWidth - 8);
    const y = Math.min(Math.max(8, e.clientY - drag.current.dy), window.innerHeight - el.offsetHeight - 8);
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.right = "auto";
    el.style.bottom = "auto";
  }
  const onUp = () => (drag.current = null);

  if (mini)
    return (
      <button
        type="button"
        className={`player-mini ${playing ? "is-playing" : ""}`}
        onClick={() => setMini(false)}
        aria-label="Abrir o player de música"
      >
        <span className="disc" aria-hidden="true" />
        <span className="player-mini-text">
          <strong>{playing ? "tocando" : "hw player"}</strong>
          <span>{track.title}</span>
        </span>
      </button>
    );

  return (
    <section ref={shell} className={`player ${playing ? "is-playing" : ""}`} aria-label="Player de música">
      <div className="player-bar" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        <span className="player-brand">
          <span className="disc small" aria-hidden="true" />
          HW Player
        </span>
        <button
          type="button"
          className="player-chrome radio"
          title="Efeito de rádio"
          aria-label="Efeito de rádio"
          aria-pressed={radio}
          onClick={toggleRadio}
        >
          <Radio size={14} /> FM
        </button>
        <button type="button" className="player-chrome" title="Repetir faixa" aria-label="Repetir faixa" aria-pressed={repeat} onClick={toggleRepeat}>
          <Repeat1 size={15} />
        </button>
        <button type="button" className="player-chrome" aria-label="Minimizar o player" onClick={() => setMini(true)}>
          <Minus size={13} aria-hidden="true" />
        </button>
      </div>

      <div className="lcd">
        <div className="lcd-top">
          <span className="lcd-state" aria-hidden="true">
            {playing ? "▶" : "❚❚"}
          </span>
          <span ref={clock} className="lcd-clock">
            00:00
          </span>
          <button
            type="button"
            className="visualizer"
            aria-label="Mostrar forma de onda"
            aria-pressed={wave}
            title="Alternar visualização"
            onClick={() => setWave(!wave)}
          >
            <canvas ref={canvas} width={162} height={34} className="lcd-spectrum" aria-hidden="true" />
          </button>
        </div>
        <div className="lcd-marquee" aria-live="polite">
          <span key={index}>
            {track.title} – {track.artist}{" "}
            <i aria-hidden="true">
              {" "}
              *** {track.title} – {track.artist} ***{" "}
            </i>
          </span>
        </div>
        <div className="lcd-meta" aria-hidden="true">
          <span>
            faixa {index + 1}/{playlist.length}
          </span>
          {track.song && <span>{track.song.bpm} bpm</span>}
          <span className={radio ? "on" : ""}>{radio ? "rádio" : "stereo"}</span>
          {track.song && <span>{fmt((track.song.bars * 240) / track.song.bpm)}</span>}
        </div>
      </div>

      <input
        ref={bar}
        className="seek"
        type="range"
        min={0}
        max={1000}
        defaultValue={0}
        aria-label="Posição da música"
        onChange={(e) => {
          seek(Number(e.target.value) / 1000);
          if (!playing) refresh((v) => v + 1);
        }}
      />

      <div className="player-controls">
        <button type="button" className="ctl" aria-label="Música anterior" onClick={prev}>
          <SkipBack size={15} aria-hidden="true" />
        </button>
        <button type="button" className="ctl ctl-play" aria-label={playing ? "Pausar" : "Tocar"} onClick={toggle}>
          {playing ? <Pause size={20} aria-hidden="true" /> : <Play size={20} aria-hidden="true" />}
        </button>
        <button type="button" className="ctl" aria-label="Próxima música" onClick={next}>
          <SkipForward size={15} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="ctl"
          aria-label="Parar"
          onClick={() => {
            stop();
            refresh((v) => v + 1);
          }}
        >
          <Square size={12} aria-hidden="true" />
        </button>
        <input
          className="volume"
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={volume}
          aria-label="Volume"
          onChange={(e) => setVolume(Number(e.target.value))}
        />
        <button
          type="button"
          className={`ctl ${list ? "is-on" : ""}`}
          aria-label="Mostrar playlist"
          aria-expanded={list}
          onClick={() => setList(!list)}
        >
          <ListMusic size={15} aria-hidden="true" />
        </button>
      </div>

      {list && (
        <ol className="playlist">
          {playlist.map((t, i) => (
            <li key={t.title}>
              <button
                type="button"
                className={i === index ? "is-current" : ""}
                aria-current={i === index}
                onClick={() => (i === index && playing ? pause() : play(i))}
              >
                <span>{i + 1}.</span>
                <span>
                  {t.artist} – {t.title}
                </span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
