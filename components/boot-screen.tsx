"use client";

import { Volume2, VolumeX } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { play, setSound, sfx } from "@/lib/audio";

const steps = [
  "discando para o servidor…",
  "verificando nome de usuário e senha…",
  "registrando seu computador na rede…",
  "conectado a 56,6 Kbps",
];

export default function BootScreen() {
  const [phase, setPhase] = useState<"loading" | "ready" | "leaving" | "gone">("loading");
  const [line, setLine] = useState(0);
  const enterRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (document.documentElement.dataset.booted) return setPhase("gone");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const each = calm ? 120 : 620;
    const timers = steps.map((_, i) => window.setTimeout(() => setLine(i), i * each));
    timers.push(window.setTimeout(() => setPhase("ready"), steps.length * each));
    return () => timers.forEach(window.clearTimeout);
  }, []);

  useEffect(() => {
    if (phase === "ready") enterRef.current?.focus();
  }, [phase]);

  function enter(withSound: boolean) {
    try {
      sessionStorage.setItem("hw-booted", "1");
    } catch {}
    setSound(withSound);
    if (withSound) {
      sfx.chime();
      window.setTimeout(() => play(0), 1400);
    }
    setPhase("leaving");
    window.setTimeout(() => {
      document.documentElement.dataset.booted = "1";
      window.dispatchEvent(new Event("hw:entered"));
      setPhase("gone");
    }, 650);
  }

  if (phase === "gone") return null;

  const ready = phase !== "loading";
  return (
    <div className={`boot ${phase === "leaving" ? "is-leaving" : ""}`} role="dialog" aria-modal="true" aria-labelledby="boot-title">
      <div className="boot-card">
        <div className="boot-orb">
          <Image src="/LogoHWBranco.png" alt="" width={92} height={92} priority />
        </div>
        <h2 id="boot-title" className="boot-title">
          higor<span>.wilvert</span>
        </h2>
        <p className="boot-version">perfil versão 2.0.07 · edição de colecionador</p>
        <div className={`boot-progress ${ready ? "is-done" : ""}`} aria-hidden="true">
          <span />
        </div>
        <p className="boot-status" aria-live="polite">
          {steps[line]}
        </p>
        <div className={`boot-actions ${ready ? "is-ready" : ""}`}>
          <button ref={enterRef} type="button" className="btn btn-aqua btn-lg" disabled={!ready} onClick={() => enter(true)}>
            <Volume2 size={18} aria-hidden="true" />
            entrar com som
          </button>
          <button type="button" className="btn btn-glass btn-lg" disabled={!ready} onClick={() => enter(false)}>
            <VolumeX size={18} aria-hidden="true" />
            entrar sem som
          </button>
        </div>
        <p className="boot-tip">com som tem música, efeitos e uma surpresa ou outra</p>
      </div>
    </div>
  );
}
