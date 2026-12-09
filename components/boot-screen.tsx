"use client";

import { Power } from "lucide-react";
import Image from "next/image";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { play, setSound, sfx } from "@/lib/audio";
import { Avatar } from "./avatars";

type Phase = "crt" | "bios" | "splash" | "login" | "welcome" | "leaving" | "off" | "dark" | "gone";

const BIOS = [
  "HW Systems BIOS v2.0.07 — (C) 2007-2026 Higor Wilvert",
  "CPU: Cérebro Dual Core @ 3,0 GHz (com café)",
  "MEM",
  "Detectando IDE primário ...... NestJS, React, Node.js",
  "Detectando IDE secundário .... PostgreSQL, SQL Server",
  "Unidade de CD-ROM ............ HW_PLAYER.EXE (7 faixas)",
  "Iniciando perfil.exe ...",
];

const SPARKS = [
  ["0deg", "#5ff0ff"],
  ["90deg", "#8cff5a"],
  ["180deg", "#ff6fb5"],
  ["270deg", "#ffd23f"],
];

function Orb({ size }: { size: number }) {
  return (
    <span className="boot-orb" style={{ width: size, height: size }}>
      <Image src="/LogoHWBranco.png" alt="" width={size} height={size} priority />
    </span>
  );
}

export default function BootScreen() {
  const [phase, setPhase] = useState<Phase>("crt");
  const [line, setLine] = useState(0);
  const [mem, setMem] = useState(0);
  const firstTile = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (document.documentElement.dataset.booted) return setPhase("gone");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) setPhase("login");
  }, []);

  // linha do tempo da inicialização
  useEffect(() => {
    const timers: number[] = [];
    const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));
    if (phase === "crt") at(480, () => setPhase("bios"));
    if (phase === "bios") {
      setLine(0);
      BIOS.forEach((_, i) => at(120 + i * 230, () => setLine(i + 1)));
      const memStart = 120 + 2 * 230;
      for (let k = 1; k <= 10; k++) at(memStart + k * 45, () => setMem(Math.round((524288 * k) / 10)));
      at(120 + BIOS.length * 230 + 380, () => setPhase("splash"));
    }
    if (phase === "splash") at(2600, () => setPhase("login"));
    if (phase === "off") at(650, () => setPhase("dark"));
    if (phase === "login") firstTile.current?.focus();
    return () => timers.forEach(window.clearTimeout);
  }, [phase]);

  // qualquer tecla ou clique pula direto para o login
  useEffect(() => {
    if (phase !== "crt" && phase !== "bios" && phase !== "splash") return;
    const skip = () => setPhase("login");
    window.addEventListener("keydown", skip);
    window.addEventListener("pointerdown", skip);
    return () => {
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pointerdown", skip);
    };
  }, [phase]);

  function enter(withSound: boolean) {
    try {
      sessionStorage.setItem("hw-booted", "1");
    } catch {}
    setSound(withSound);
    if (withSound) {
      sfx.chime();
      window.setTimeout(() => play(0), 1900);
    }
    setPhase("welcome");
    window.setTimeout(() => setPhase("leaving"), 1500);
    window.setTimeout(() => {
      document.documentElement.dataset.booted = "1";
      window.dispatchEvent(new Event("hw:entered"));
      setPhase("gone");
    }, 2200);
  }

  if (phase === "gone") return null;

  return (
    <div className={`boot is-${phase}`} role="dialog" aria-modal="true" aria-label="Inicialização do perfil">
      {(phase === "crt" || phase === "bios") && (
        <div className="bios">
          <div className="bios-head">
            <Orb size={54} />
            <span>
              HW Systems
              <br />
              Aero Edition
            </span>
          </div>
          <ul className="bios-lines" aria-hidden="true">
            {BIOS.slice(0, line).map((text) => (
              <li key={text}>{text === "MEM" ? `Memória: ${String(mem).padStart(6, "0")}K ${mem === 524288 ? "OK" : ""}` : text}</li>
            ))}
            <li className="bios-cursor">_</li>
          </ul>
          <p className="bios-foot">pressione qualquer tecla para pular</p>
        </div>
      )}

      {phase === "splash" && (
        <div className="splash" aria-hidden="true">
          <div className="splash-logo">
            <div className="sparks">
              {SPARKS.map(([a, c]) => (
                <i key={a} style={{ "--a": a, "--c": c } as CSSProperties} />
              ))}
            </div>
            <div className="splash-flash" />
            <Orb size={104} />
            <p className="boot-title">
              higor<span>.wilvert</span>
            </p>
          </div>
          <div className="boot-progress">
            <span />
          </div>
          <p className="splash-copy">perfil.exe · edição de colecionador</p>
        </div>
      )}

      {(phase === "login" || phase === "welcome" || phase === "leaving") && (
        <div className="login">
          <div className="login-band" />
          {phase === "login" ? (
            <div className="login-main">
              <div className="login-brand">
                <Orb size={84} />
                <p className="boot-title">
                  higor<span>.wilvert</span>
                </p>
                <p className="login-lead">para começar, escolha como você quer entrar</p>
              </div>
              <div className="login-divider" aria-hidden="true" />
              <ul className="login-users">
                <li>
                  <button ref={firstTile} type="button" className="user-tile" onClick={() => enter(true)}>
                    <Avatar kind="peixe" size={68} />
                    <span>
                      <strong>Visitante</strong>
                      <small>entrar com som: música e efeitos</small>
                    </span>
                  </button>
                </li>
                <li>
                  <button type="button" className="user-tile" onClick={() => enter(false)}>
                    <Avatar kind="lua" size={68} />
                    <span>
                      <strong>Visitante silencioso</strong>
                      <small>entrar sem som</small>
                    </span>
                  </button>
                </li>
              </ul>
            </div>
          ) : (
            <div className="welcome" role="status">
              <p className="welcome-text">bem-vindo</p>
              <span className="busy" aria-hidden="true" />
              <p className="welcome-sub">carregando suas configurações pessoais…</p>
            </div>
          )}
          <div className="login-band login-band-bottom">
            {phase === "login" && (
              <>
                <button type="button" className="power" onClick={() => setPhase("off")}>
                  <span className="power-icon" aria-hidden="true">
                    <Power size={15} />
                  </span>
                  desligar
                </button>
                <p>dá pra ligar ou desligar o som depois, lá no topo</p>
              </>
            )}
          </div>
        </div>
      )}

      {phase === "off" && <div className="crt-off" aria-hidden="true" />}

      {phase === "dark" && (
        <button type="button" className="safe-off" onClick={() => setPhase("crt")}>
          <span>Agora você pode desligar o computador com segurança.</span>
          <small>(ou clique para ligar de novo)</small>
        </button>
      )}
    </div>
  );
}
