"use client";

import * as Tabs from "@radix-ui/react-tabs";
import { Music2, Volume2, VolumeX, X, Zap } from "lucide-react";
import { type FormEvent, type ReactNode, useEffect, useState } from "react";
import { playlist, setSound, sfx, useAudio } from "@/lib/audio";
import { socialLinks } from "@/lib/portfolio";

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

export function NowPlaying() {
  const { playing, index } = useAudio();
  const track = playlist[index];
  const text = playing
    ? `ouvindo agora: ${track.title} · ${track.artist}`
    : "aperta o play no player e escolhe a trilha sonora desse perfil";
  return (
    <p className="now-playing" aria-live="polite">
      <Music2 size={15} aria-hidden="true" />
      <span className="marquee">
        <span>{text}</span>
      </span>
    </p>
  );
}

export function NudgeButton() {
  return (
    <button
      type="button"
      className="btn btn-lime"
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

export function ScrapForm() {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  function submit(event: FormEvent) {
    event.preventDefault();
    const subject = `Recado do site${name ? `, de ${name}` : ""}`;
    window.location.href = `mailto:${socialLinks.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
    sfx.ding();
    setSent(true);
  }

  return (
    <form className="scrap-form" onSubmit={submit}>
      <label htmlFor="scrap-name">seu nome</label>
      <input
        id="scrap-name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        autoComplete="name"
        placeholder="como você quer ser chamado"
      />
      <label htmlFor="scrap-message">recado</label>
      <textarea
        id="scrap-message"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        required
        rows={4}
        maxLength={2000}
        placeholder="fala de um projeto, de uma vaga ou só manda um oi :)"
      />
      <div className="scrap-actions">
        <button type="submit" className="btn btn-aqua" data-sfx="none">
          enviar recado
        </button>
        <span className="scrap-hint" aria-live="polite">
          {sent ? "abrimos seu e-mail com o recado pronto. é só enviar!" : "o recado abre no seu e-mail, pronto para enviar"}
        </span>
      </div>
    </form>
  );
}

// Camada de efeitos globais: som de clique, brilhinhos no cursor e o toast de "online".
export function FxLayer() {
  const [toast, setToast] = useState(false);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>("a, button");
      if (!el || el.dataset.sfx === "none") return;
      if (el.dataset.sfx === "pop") sfx.pop();
      else sfx.click();
    };
    document.addEventListener("click", onClick);

    const fine = window.matchMedia("(pointer: fine)").matches;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let lx = 0;
    let ly = 0;
    let alive = 0;
    const colors = ["#ffffff", "#7fe3ff", "#ff9ad0", "#d8ff7a"];
    const onMove = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - lx, e.clientY - ly) < 26 || alive > 18) return;
      lx = e.clientX;
      ly = e.clientY;
      const s = document.createElement("span");
      s.className = "sparkle";
      s.style.left = `${e.clientX + (Math.random() * 16 - 8)}px`;
      s.style.top = `${e.clientY + (Math.random() * 16 - 8)}px`;
      s.style.setProperty("--c", colors[Math.floor(Math.random() * colors.length)]);
      s.style.setProperty("--z", String(0.6 + Math.random() * 0.8));
      alive++;
      s.addEventListener("animationend", () => {
        s.remove();
        alive--;
      });
      document.body.appendChild(s);
    };
    if (fine && !calm) window.addEventListener("pointermove", onMove, { passive: true });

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
      document.removeEventListener("click", onClick);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("hw:entered", showToast);
      window.clearTimeout(showTimer);
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(false), 9000);
    return () => window.clearTimeout(t);
  }, [toast]);

  if (!toast) return null;
  return (
    <div className="toast" role="status">
      <div className="toast-bar">
        <span>mensagem instantânea</span>
        <button type="button" aria-label="Fechar aviso" onClick={() => setToast(false)}>
          <X size={13} aria-hidden="true" />
        </button>
      </div>
      <div className="toast-body">
        <img src="/euu.jpg" alt="" width={44} height={44} />
        <p>
          <strong>Higor Wilvert</strong> acabou de entrar.
          <a href="#recados" onClick={() => setToast(false)}>
            mandar um recado
          </a>
        </p>
      </div>
    </div>
  );
}
