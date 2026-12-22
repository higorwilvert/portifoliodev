"use client";

import * as Tabs from "@radix-ui/react-tabs";
import { ListMusic, Pause, Play, SkipForward, Volume2, VolumeX, X, Zap } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { next, toggle, audioState, playChiptune, playlist, setSound, sfx, useAudio } from "@/lib/audio";

export function SoundToggle() {
  const { sound } = useAudio();
  return (
    <button
      type="button"
      className="sound-toggle"
      aria-pressed={sound}
      aria-label={sound ? "Desligar o som do site" : "Ligar o som do site"}
      data-sfx="none"
      onClick={() => {
        setSound(!sound);
        if (!sound) sfx.pop();
      }}
    >
      {sound ? <Volume2 size={18} aria-hidden="true" /> : <VolumeX size={18} aria-hidden="true" />}
      <span>{sound ? "som ligado" : "som desligado"}</span>
    </button>
  );
}

// "online" no topo: clicar derruba a conexão discada e volta pro navegador da abertura
export function OnlineButton() {
  return (
    <button
      type="button"
      className="online-pill"
      aria-label="Desconectar da internet discada"
      data-sfx="none"
      onClick={() => window.dispatchEvent(new Event("hw:disconnect"))}
    >
      <span className="dot" aria-hidden="true" />
      <span aria-hidden="true">
        <span className="online-on">online</span>
        <span className="online-off">desconectar</span>
      </span>
    </button>
  );
}

export function NowPlaying() {
  const { playing, index } = useAudio();
  const track = playlist[index];
  const text = `${playing ? "ouvindo agora" : "dar play"} · ${track.title} · ${track.artist}`;
  return (
    <div className="now-playing">
      <button type="button" onClick={toggle} aria-label={playing ? "Pausar trilha do perfil" : "Tocar trilha do perfil"}>
        {playing ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}
      </button>
      <span className="marquee" aria-live="polite">
        <span key={text}>
          {text}
          <i aria-hidden="true"> ✦ {text} ✦ </i>
        </span>
      </span>
      <button type="button" aria-label="Abrir playlist do HW Player" onClick={() => window.dispatchEvent(new Event("hw:player"))}>
        <ListMusic size={16} />
      </button>
      <button type="button" onClick={next} aria-label="Avançar trilha do perfil">
        <SkipForward size={16} />
      </button>
    </div>
  );
}

// Vídeo mudo que só baixa e toca quando aparece na tela. Com movimento reduzido, fica a capa.
export function Film({ src, poster, label }: { src: string; poster: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const watch = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) video.play().catch(() => {});
      else video.pause();
    }, { threshold: 0.35 });
    watch.observe(video);
    return () => watch.disconnect();
  }, []);
  return <video ref={ref} className="browser-shot" src={src} poster={poster} width={960} height={600} muted loop playsInline preload="none" aria-label={label} />;
}

export function NudgeButton() {
  return (
    <button
      type="button"
      className="btn btn-tang"
      data-sfx="none"
      onClick={() => {
        sfx.nudge();
        document.body.classList.remove("is-nudging");
        void document.body.offsetWidth; // reinicia a animação
        document.body.classList.add("is-nudging");
        window.setTimeout(() => document.body.classList.remove("is-nudging"), 700);
      }}
    >
      <Zap size={16} aria-hidden="true" />
      chamar atenção
    </button>
  );
}

export function VisitCounter() {
  const [count, setCount] = useState<string>("------");
  useEffect(() => {
    try {
      const n = Number(localStorage.getItem("hw-visits") ?? 0) + 1;
      localStorage.setItem("hw-visits", String(n));
      setCount(String(n).padStart(6, "0"));
    } catch {
      setCount("000001");
    }
  }, []);
  return (
    <div className="counter">
      <p>suas visitas a este perfil</p>
      <div className="counter-digits" aria-label={`${Number(count) || 1} visitas`}>
        {count.split("").map((d, i) => (
          <span key={i}>{d}</span>
        ))}
      </div>
    </div>
  );
}

export function ProfileTabs({ tabs }: { tabs: { id: string; label: string; content: ReactNode }[] }) {
  return (
    <Tabs.Root defaultValue={tabs[0].id} className="tabs">
      <Tabs.List className="tabs-list" aria-label="Seções do perfil">
        {tabs.map((tab) => (
          <Tabs.Trigger key={tab.id} value={tab.id} className="tab" data-sfx="pop">
            {tab.label}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {tabs.map((tab) => (
        <Tabs.Content key={tab.id} value={tab.id} className="tab-panel">
          {tab.content}
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}

const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
const SPARKLE_COLORS = ["#ffffff", "#7fe3ff", "#ff9ad0", "#d8ff7a"];

function spawn(className: string, x: number, y: number, vars: Record<string, string> = {}) {
  const el = document.createElement("span");
  el.className = className;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  for (const [k, v] of Object.entries(vars)) el.style.setProperty(k, v);
  el.addEventListener("animationend", () => el.remove(), { once: true });
  document.body.appendChild(el);
  return el;
}

// Camada de efeitos globais: som em todo clique, bolha onde clicar,
// toast de "online", código Konami e o título da aba chamando quando você sai.
export function FxLayer() {
  const [toast, setToast] = useState(false);
  const [secret, setSecret] = useState(false);

  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const el = (e.target as HTMLElement).closest<HTMLElement>("a, button, label, input, textarea, [role=tab], .postit");
      if (el?.dataset.sfx === "none") return;
      if (el?.dataset.sfx === "pop") sfx.pop();
      else sfx.click();
      if (!el && !calm) spawn("ripple", e.clientX, e.clientY);
    };
    document.addEventListener("pointerdown", onDown);

    let typed: string[] = [];
    const onKey = (e: KeyboardEvent) => {
      typed = [...typed, e.key.length === 1 ? e.key.toLowerCase() : e.key].slice(-KONAMI.length);
      if (typed.join() !== KONAMI.join()) return;
      typed = [];
      sfx.tada();
      if (audioState().sound) playChiptune();
      setSecret(true);
      if (!calm)
        for (let i = 0; i < 70; i++)
          window.setTimeout(
            () =>
              spawn("sparkle sparkle-rain", Math.random() * innerWidth, -20, {
                "--c": SPARKLE_COLORS[i % 4],
                "--z": String(0.8 + Math.random()),
              }),
            i * 40,
          );
      window.setTimeout(() => setSecret(false), 4200);
    };
    window.addEventListener("keydown", onKey);

    const title = document.title;
    const onVisibility = () => {
      document.title = document.hidden ? "(1) Higor te chamou! 👋" : title;
    };
    document.addEventListener("visibilitychange", onVisibility);

    let showTimer: number | undefined;
    const showToast = () => {
      if (sessionStorage.getItem("hw-toast")) return;
      sessionStorage.setItem("hw-toast", "1");
      showTimer = window.setTimeout(() => {
        setToast(true);
        sfx.ding();
      }, 2600);
    };
    if (document.documentElement.dataset.booted) showToast();
    window.addEventListener("hw:entered", showToast);

    return () => {
      document.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("hw:entered", showToast);
      window.clearTimeout(showTimer);
      document.title = title;
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(false), 9000);
    return () => window.clearTimeout(t);
  }, [toast]);

  return (
    <>
      {secret && (
        <p className="secret-banner" role="status">
          código secreto ativado! +30 vidas
        </p>
      )}
      {toast && (
        <div className="toast" role="status">
          <div className="toast-bar">
            <span>mensagem instantânea</span>
            <button type="button" aria-label="Fechar aviso" onClick={() => setToast(false)}>
              <X size={13} aria-hidden="true" />
            </button>
          </div>
          <div className="toast-body">
            <img src="/euu.webp" alt="" width={44} height={44} />
            <p>
              <strong>Higor Wilvert</strong> acabou de entrar.
              <a href="#recados" onClick={() => setToast(false)}>
                mandar um recado
              </a>
            </p>
          </div>
        </div>
      )}
    </>
  );
}
