"use client";

import { RoomButton } from "./room";
import { ArrowLeft, ArrowRight, Check, Github, Globe, Home, Phone, RotateCw, Star, Volume2, VolumeX, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { stop, play, setSound, sfx } from "@/lib/audio";
import { socialLinks } from "@/lib/portfolio";

// Abertura: um navegador de 2001 sem internet. O visitante conecta na discada,
// o perfil carrega aos pedaços como numa 56k e o navegador some em "tela cheia".
type Phase = "offline" | "dial" | "load" | "full" | "f11" | "gone";
type Step = { at: number; text: string; fail?: boolean };

const DIAL_OK: Step[] = [
  { at: 0, text: "Discando para o provedor" },
  { at: 1000, text: "Negociando a conexão" },
  { at: 2300, text: "Conectado a 56,6 kbps" },
];
// às vezes alguém tirou o telefone do gancho: dá ocupado e ele disca de novo
const BUSY_MS = 2600;
const DIAL_BUSY: Step[] = [
  DIAL_OK[0],
  { at: 1000, text: "Linha ocupada. Alguém pegou o telefone?", fail: true },
  { at: BUSY_MS, text: "Discando de novo" },
  ...DIAL_OK.slice(1).map((s) => ({ ...s, at: s.at + BUSY_MS })),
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
const F11_MS = 2600;
const FAVS = [
  ["perfil", "perfil"],
  ["projetos", "projetos"],
  ["trajetoria", "trajetória"],
  ["recados", "recados"],
] as const;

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
  const [ask, setAsk] = useState(true);
  const [withSound, setWithSound] = useState(false);
  const [busy, setBusy] = useState(false);
  const [target, setTarget] = useState("");
  const [dropped, setDropped] = useState(false);
  const [host, setHost] = useState("");
  const allowBtn = useRef<HTMLButtonElement>(null);
  const connectBtn = useRef<HTMLButtonElement>(null);
  const stopModem = useRef(() => {});

  useEffect(() => {
    setHost(location.host);
  }, []);

  useEffect(() => {
    const profile = document.getElementById("profile-window")!;
    profile.inert = phase !== "gone" && phase !== "f11";
    if (phase === "offline") (allowBtn.current ?? connectBtn.current)?.focus({ preventScroll: true });
    return () => {
      profile.inert = false;
    };
  }, [phase]);

  // o "online" do topo derruba a conexão e traz o navegador de volta
  useEffect(() => {
    const drop = () => {
      stopModem.current();
      stop();
      setSound(false);
      const root = document.documentElement;
      delete root.dataset.booted;
      delete root.dataset.net;
      window.scrollTo({ top: 0, behavior: "instant" });
      setAsk(true);
      setWithSound(false);
      setTarget("");
      setDropped(true);
      setPhase("offline");
    };
    window.addEventListener("hw:disconnect", drop);
    const leave = () => {
      const root = document.documentElement;
      if (root.dataset.booted) return;
      stopModem.current();
      delete root.dataset.net;
      setSound(false);
      setAsk(true);
      setWithSound(false);
      setTarget("");
      setPhase("offline");
    };
    window.addEventListener("hw:room", leave);
    return () => {
      window.removeEventListener("hw:disconnect", drop);
      window.removeEventListener("hw:room", leave);
    };
  }, []);

  // linha do tempo depois do "Conectar"
  useEffect(() => {
    const timers: number[] = [];
    const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));
    const root = document.documentElement;
    if (phase === "dial") {
      const steps = busy ? DIAL_BUSY : DIAL_OK;
      steps.forEach(({ at: ms }, i) => at(ms, () => setStep(i)));
      at(DIAL_MS + (busy ? BUSY_MS : 0), () => {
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
        if (target) document.getElementById(target)?.scrollIntoView();
        setPhase(matchMedia("(pointer: fine) and (min-width: 761px)").matches ? "f11" : "gone");
      });
    }
    if (phase === "f11") at(F11_MS, () => setPhase("gone"));
    return () => timers.forEach(window.clearTimeout);
  }, [phase, withSound, busy, target]);

  // qualquer tecla ou clique pula o carregamento
  useEffect(() => {
    if (phase !== "dial" && phase !== "load") return;
    const skip = (event: Event) => {
      if (event instanceof KeyboardEvent && event.key === "Tab") return;
      if (!(event.target instanceof Element && event.target.closest(".room-back"))) setPhase("full");
    };
    window.addEventListener("keydown", skip);
    window.addEventListener("pointerdown", skip);
    return () => {
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pointerdown", skip);
    };
  }, [phase]);

  function answer(on: boolean) {
    setWithSound(on);
    setSound(on);
    if (on) sfx.ding();
    setAsk(false);
    connectBtn.current?.focus();
  }

  function connect(section = "") {
    setSound(withSound);
    setTarget(section);
    setAsk(false);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return setPhase("full");
    const isBusy = Math.random() < 1 / 3;
    setBusy(isBusy);
    stopModem.current = sfx.modem(isBusy);
    setStep(0);
    setPhase("dial");
  }

  if (phase === "gone") return null;
  if (phase === "f11")
    return (
      <p className="f11-tip" aria-hidden="true">
        Pressione <kbd>F11</kbd> para sair da tela cheia
      </p>
    );

  const steps = busy ? DIAL_BUSY : DIAL_OK;
  const url = `http://${host}/${target ? `#${target}` : ""}`;
  const loading = phase === "dial" || phase === "load";
  let status = "Concluído";
  if (phase === "offline") status = dropped ? "Conexão encerrada" : "Desconectado";
  if (phase === "dial") status = steps[step].text + (steps[step].fail || step === steps.length - 1 ? "" : "…");
  if (phase === "load" && step < LOAD.length - 1) status = step === 1 ? `Abrindo página ${url}…` : LOAD[step][1];

  return (
    <div className={`boot is-${phase}`} role="dialog" aria-modal="true" aria-label="Navegador conectando ao perfil">
      <div className="net-top">
        <div className="net-tabs">
          <div className="net-tab">
            {loading ? <span className="net-spin" /> : <Orb size={16} />}
            <span>{phase === "offline" ? "Sem conexão" : phase === "dial" ? "Conectando…" : "Higor Wilvert | perfil"}</span>
          </div>
          <RoomButton />
        </div>
        <div className="net-bar" aria-hidden="true">
          <span className="net-btn net-btn-back">
            <ArrowLeft size={18} />
          </span>
          <span className="net-btn net-btn-hide">
            <ArrowRight size={15} />
          </span>
          <span className="net-btn net-btn-hide">{loading ? <X size={15} /> : <RotateCw size={14} />}</span>
          <span className="net-btn net-btn-hide">
            <Home size={15} />
          </span>
          <span className="net-url">
            <Globe size={15} />
            <span>{url}</span>
          </span>
          <Orb size={30} className="net-throbber" />
        </div>
        <nav className="net-favs" aria-label="Favoritos">
          <span className="net-favs-label" aria-hidden="true">
            <Star size={13} />
            Favoritos
          </span>
          <ul>
            {FAVS.map(([id, label]) => (
              <li key={id}>
                <button type="button" disabled={phase !== "offline"} onClick={() => connect(id)}>
                  <Orb size={14} />
                  {label}
                </button>
              </li>
            ))}
            <li>
              <a href={socialLinks.github} target="_blank" rel="noopener noreferrer">
                <Github size={13} aria-hidden="true" />
                GitHub
              </a>
            </li>
          </ul>
        </nav>
      </div>

      <div className="net-page">
        {phase === "offline" && ask && (
          <div className="net-info" role="region" aria-label="Permissão de som">
            <Volume2 size={17} aria-hidden="true" />
            <p>Este site quer tocar sons: o barulho da conexão discada e uma trilha sonora.</p>
            <div className="net-info-actions">
              <button ref={allowBtn} type="button" className="btn btn-sm btn-aqua" onClick={() => answer(true)}>
                Permitir sons
              </button>
              <button type="button" className="btn btn-sm" onClick={() => answer(false)}>
                Agora não
              </button>
            </div>
          </div>
        )}
        {(phase === "offline" || phase === "dial") && (
          <div className="net-card" aria-live="polite">
            <Orb size={56} className="net-orb" />
            {phase === "offline" ? (
              <>
                <h2>{dropped ? "Conexão encerrada" : "Você ainda não está conectado"}</h2>
                <p>
                  {dropped
                    ? "A linha ficou livre e a conta de telefone agradece. Conecte de novo quando quiser voltar ao perfil."
                    : "O perfil do Higor fica do outro lado da linha telefônica. Conecte a internet discada para carregar a página."}
                </p>
                <div className="net-actions">
                  <button ref={connectBtn} type="button" className="btn btn-aqua btn-lg" onClick={() => connect()}>
                    <Phone size={17} aria-hidden="true" />
                    {dropped ? "Conectar de novo" : "Conectar"}
                  </button>
                </div>
              </>
            ) : (
              <>
                <h2>Conectando…</h2>
                <ol className="net-steps">
                  {(busy && step >= 1 ? DIAL_BUSY : DIAL_OK).map((s, i, shown) => {
                    const last = i === shown.length - 1;
                    const state = s.fail && i <= step ? "fail" : i < step || (last && i === step) ? "done" : i === step ? "now" : "next";
                    return (
                      <li key={s.text} data-state={state}>
                        <span className="net-mark">
                          {state === "done" && <Check size={12} strokeWidth={3} />}
                          {state === "fail" && <X size={12} strokeWidth={3} />}
                        </span>
                        {s.text}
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
        {loading ? (
          <span className="net-skip">qualquer tecla pula</span>
        ) : (
          <span className="net-sound-state">
            {withSound ? <Volume2 size={13} /> : <VolumeX size={13} />}
            {withSound ? "som ligado" : "sem som"}
          </span>
        )}
        <span className="net-modem">
          <i />
          <i />
          {phase === "offline" ? "offline" : "56,6 kbps"}
        </span>
      </div>
    </div>
  );
}
