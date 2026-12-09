"use client";

import { ArrowLeft, ArrowRight, Check, Globe, Home, Phone, RotateCw, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { play, setSound, sfx } from "@/lib/audio";

// Abertura: um navegador de 2007 sem internet. O visitante conecta na discada,
// o perfil carrega aos pedaços como numa 56k e o navegador some em "tela cheia".
type Phase = "offline" | "dial" | "load" | "full" | "gone";

const DIAL: [number, string][] = [
  [0, "Discando para o provedor"],
  [1000, "Negociando a conexão"],
  [2300, "Conectado a 56,6 kbps"],
];
const LOAD: [number, string][] = [
  [0, "Aguardando resposta do site…"],
  [450, "Abrindo página"],
  [1300, "Baixando imagens (4 itens restantes)…"],
  [2300, "Baixando imagens (1 item restante)…"],
  [3050, "Concluído"],
];
const DIAL_MS = 3200;
const LOAD_MS = 3400;
const FULL_MS = 650;

function Orb({ size, className = "" }: { size: number; className?: string }) {
  return (
    <span className={`boot-orb ${className}`} style={{ width: size, height: size }}>
      <Image src="/LogoHWBranco.png" alt="" width={size} height={size} priority />
    </span>
  );
}

export default function BootScreen() {
  const [phase, setPhase] = useState<Phase>("offline");
  const [step, setStep] = useState(0);
  const [withSound, setWithSound] = useState(true);
  const [host, setHost] = useState("");
  const connectBtn = useRef<HTMLButtonElement>(null);
  const stopModem = useRef(() => {});

  useEffect(() => {
    if (document.documentElement.dataset.booted) return setPhase("gone");
    setHost(location.host);
    connectBtn.current?.focus();
  }, []);

  // linha do tempo depois do "Conectar"
  useEffect(() => {
    const timers: number[] = [];
    const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));
    const root = document.documentElement;
    if (phase === "dial") {
      DIAL.forEach(([ms], i) => at(ms, () => setStep(i)));
      at(DIAL_MS, () => {
        setStep(0);
        setPhase("load");
      });
    }
    if (phase === "load") {
      root.dataset.net = "load";
      LOAD.forEach(([ms], i) => at(ms, () => setStep(i)));
      at(LOAD_MS, () => setPhase("full"));
    }
    if (phase === "full") {
      delete root.dataset.net;
      stopModem.current();
      at(FULL_MS, () => {
        root.dataset.booted = "1";
        window.dispatchEvent(new Event("hw:entered"));
        if (withSound) play(0);
        setPhase("gone");
      });
    }
    return () => timers.forEach(window.clearTimeout);
  }, [phase, withSound]);

  // qualquer tecla ou clique pula o carregamento
  useEffect(() => {
    if (phase !== "dial" && phase !== "load") return;
    const skip = () => setPhase("full");
    window.addEventListener("keydown", skip);
    window.addEventListener("pointerdown", skip);
    return () => {
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pointerdown", skip);
    };
  }, [phase]);

  function connect() {
    try {
      sessionStorage.setItem("hw-booted", "1");
    } catch {}
    setSound(withSound);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setPhase("full");
    stopModem.current = sfx.modem();
    setStep(0);
    setPhase("dial");
  }

  if (phase === "gone") return null;

  const url = `http://${host}/`;
  const busy = phase === "dial" || phase === "load";
  const status =
    phase === "offline"
      ? "Desconectado"
      : phase === "dial"
        ? DIAL[step][1] + (step < DIAL.length - 1 ? "…" : "")
        : phase === "load" && step < LOAD.length - 1
          ? step === 1
            ? `Abrindo página ${url}…`
            : LOAD[step][1]
          : "Concluído";

  return (
    <div className={`boot is-${phase}`} role="dialog" aria-modal="true" aria-label="Conectando ao perfil">
      <div className="net-top" aria-hidden="true">
        <div className="net-tabs">
          <div className="net-tab">
            {busy ? <span className="net-spin" /> : <Orb size={16} />}
            <span>{phase === "offline" ? "Sem conexão" : phase === "dial" ? "Conectando…" : "Higor Wilvert | perfil"}</span>
          </div>
        </div>
        <div className="net-bar">
          <span className="net-btn net-btn-back">
            <ArrowLeft size={18} />
          </span>
          <span className="net-btn net-btn-hide">
            <ArrowRight size={15} />
          </span>
          <span className="net-btn net-btn-hide">{busy ? <X size={15} /> : <RotateCw size={14} />}</span>
          <span className="net-btn net-btn-hide">
            <Home size={15} />
          </span>
          <span className="net-url">
            <Globe size={15} />
            <span>{url}</span>
          </span>
          <Orb size={30} className="net-throbber" />
        </div>
      </div>

      <div className="net-page">
        {(phase === "offline" || phase === "dial") && (
          <div className="net-card" aria-live="polite">
            <Orb size={56} className="net-orb" />
            {phase === "offline" ? (
              <>
                <h2>Você ainda não está conectado</h2>
                <p>O perfil do Higor fica do outro lado da linha telefônica. Conecte a internet discada para carregar a página.</p>
                <div className="net-actions">
                  <button ref={connectBtn} type="button" className="btn btn-aqua btn-lg" onClick={connect}>
                    <Phone size={17} aria-hidden="true" />
                    Conectar
                  </button>
                  <label className="net-sound">
                    <input type="checkbox" checked={withSound} onChange={(e) => setWithSound(e.target.checked)} />
                    com som (modem e música)
                  </label>
                </div>
              </>
            ) : (
              <>
                <h2>Conectando…</h2>
                <ol className="net-steps">
                  {DIAL.map(([, text], i) => {
                    const state = i < step || step === DIAL.length - 1 ? "done" : i === step ? "now" : "next";
                    return (
                      <li key={text} data-state={state}>
                        <span className="net-mark">{state === "done" && <Check size={12} strokeWidth={3} />}</span>
                        {text}
                      </li>
                    );
                  })}
                </ol>
              </>
            )}
          </div>
        )}
      </div>

      <div className="net-status" aria-hidden="true">
        <span className="net-status-text">{status}</span>
        {phase === "load" && (
          <span className="net-progress">
            <span />
          </span>
        )}
        {busy && <span className="net-skip">qualquer tecla pula</span>}
        <span className="net-modem">
          <i />
          <i />
          {phase === "offline" ? "offline" : "56,6 kbps"}
        </span>
      </div>
    </div>
  );
}
