"use client";

import { Armchair, ArrowLeft, ArrowRight, Lightbulb, Monitor, MoveHorizontal, Music, Pause, X } from "lucide-react";
import { ReactNode, useEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import type { createRoom, Subject } from "@/lib/room/view";
import { setSound, sfx, toggle, useAudio } from "@/lib/audio";

const info: Record<Subject, [string, string]> = {
  pc: ["Meu computador", ""],
  racing: ["Automobilismo", "Mônaco, Spa, Interlagos e Nürburgring. Quatro circuitos na parede e uma miniatura na mesa."],
  photo: ["Cadu", "Meu bull terrier, sempre de sorriso aberto."],
  dog: ["Cadu", "Meu parceiro de quatro patas. Toque nele pra fazer carinho."],
  court: ["Basquete", "Uma pausa no código pra bater uma bola. A camisa leva meu sobrenome."],
  ufc: ["Noite de UFC", "Também acompanho as lutas no octógono."],
  padel: ["Padel", "O padel também entrou no meu TCC. A Kiwi Play ajuda a encontrar parceiros de jogo."],
  uno: ["Unochapecó", "É onde eu estudo, em Chapecó, Santa Catarina."],
  movie: ["Interestelar", "Um lugar na parede pra viagem de Christopher Nolan pelo espaço e pelo tempo."],
  record: ["The Police", "Every Breath You Take é minha música favorita."],
  fight: ["UFC Fight Night", "Na parede, o octógono visto de cima."],
  lamp: ["Luminária", "Toque na luminária pra acender ou apagar a luz da mesa."],
  music: ["Minha mixtape", "Toque no rádio pra ouvir a trilha do HW Player."],
};
const tour: Subject[] = ["music", "movie", "uno", "record", "lamp", "photo", "pc", "racing", "padel", "ufc", "fight", "court", "dog"];
type Model = Awaited<ReturnType<typeof createRoom>>;
// O quarto começa a baixar junto com a página, sem esperar ela montar.
if (typeof window !== "undefined") import("@/lib/room/view").catch(() => {});

export function RoomButton() {
  return (
    <button
      type="button"
      className="room-back"
      aria-label="Voltar ao quarto"
      title="Voltar ao quarto"
      onClick={() => window.dispatchEvent(new Event("hw:room"))}
    >
      <Armchair size={17} />
      <span>quarto</span>
    </button>
  );
}

export default function Room({ children }: { children: ReactNode }) {
  const [inside, setInside] = useState(false);
  const [returning, setReturning] = useState(false);
  const station = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const back = () => {
      setReturning(true);
      setInside(false);
    };
    window.addEventListener("hw:room", back);
    return () => window.removeEventListener("hw:room", back);
  }, []);
  useEffect(() => {
    station.current!.inert = !inside;
    if (inside) {
      const focus = document.documentElement.dataset.booted ? ".topbar .room-back" : ".net-info button, .net-actions button";
      station.current!.querySelector<HTMLElement>(focus)?.focus({ preventScroll: true });
    }
  }, [inside]);
  return (
    <>
      <div id="workstation" ref={station}>
        {children}
      </div>
      {!inside && <Explore returning={returning} enter={() => setInside(true)} />}
    </>
  );
}

function Explore({ returning, enter }: { returning: boolean; enter: () => void }) {
  preload("/room/cadu.bin", { as: "fetch", crossOrigin: "anonymous" });
  ["cadu.webp", "uno.svg", "ufc.svg"].forEach((name) => preload("/room/" + name, { as: "image" }));
  const canvas = useRef<HTMLCanvasElement>(null);
  const model = useRef<Model>(undefined);
  const destination = useRef<Subject>("pc");
  const [mode, setMode] = useState<"loading" | "ready" | "static">("loading");
  const [selection, setSelection] = useState<Subject | null>(null);
  const [hover, setHover] = useState<Subject | null>(null);
  const [entering, setEntering] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const { playing } = useAudio();
  const [lit, setLit] = useState(true);
  useEffect(() => {
    model.current?.light(lit);
  }, [lit]);

  function connect() {
    if (timer.current !== undefined) return;
    sfx.click();
    if (!document.documentElement.dataset.booted) setSound(false);
    model.current?.enter();
    setEntering(true);
    timer.current = window.setTimeout(enter, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 800);
  }
  function look(id: Subject) {
    destination.current = id;
    model.current?.focus(id);
    setSelection(id === "pc" ? null : id);
    setHover(null);
  }
  function step(dir: number) {
    sfx.click();
    look(tour[(tour.indexOf(destination.current) + dir + tour.length) % tour.length]);
  }
  function pick(id: Subject | null) {
    if (id === "pc") return connect();
    if (!id) {
      setSelection(null);
      return;
    }
    if (id === "lamp") {
      sfx.click();
      setLit((on) => !on);
      setHover(null);
      if (destination.current !== "lamp") setSelection(null);
      return;
    }
    if (id === "music") toggle();
    else sfx.pop();
    look(id);
  }
  useEffect(() => {
    let cancelled = false;
    const el = canvas.current!;
    el.focus({ preventScroll: true });
    const fallback = () => {
      model.current?.dispose();
      model.current = undefined;
      setSelection(null);
      setHover(null);
      setMode("static");
    };
    async function load() {
      const room = await import("@/lib/room/view");
      if (cancelled) return;
      const files = await room.assets();
      if (cancelled || timer.current !== undefined) return;
      const built = await room.createRoom(el, files, returning, pick, setHover);
      if (cancelled || timer.current !== undefined) return built?.dispose();
      model.current = built;
      setMode(model.current ? "ready" : "static");
    }
    load().catch(() => {
      if (!cancelled) fallback();
    });
    el.addEventListener("webglcontextlost", fallback);
    return () => {
      cancelled = true;
      window.clearTimeout(timer.current);
      el.removeEventListener("webglcontextlost", fallback);
      model.current?.dispose();
      model.current = undefined;
    };
  }, [returning]);

  return (
    <section
      aria-label="Quarto do Higor"
      className={["room", mode, entering ? "entering" : "", returning ? "returning" : ""].join(" ")}
      onKeyDown={(event) => {
        if (event.key === "Enter" && event.target === canvas.current) connect();
        if (mode !== "ready" || entering) return;
        if (["ArrowLeft", "ArrowRight", "Home"].includes(event.key)) event.preventDefault();
        if (event.key === "ArrowLeft") step(-1);
        if (event.key === "ArrowRight") step(1);
        if (event.key === "Escape" || event.key === "Home") look("pc");
      }}
    >
      <canvas
        ref={canvas}
        tabIndex={0}
        aria-label="Explore o quarto com as setas ou arrastando. Pressione Enter para abrir o computador."
        style={{ cursor: hover ? "pointer" : "grab" }}
        onClick={() => {
          if (mode === "static") connect();
        }}
      />
      <header className="room-hud">
        <div>
          <Armchair size={19} /> Quarto do Higor
        </div>
        <button type="button" aria-label={playing ? "Pausar música" : "Tocar música"} onClick={toggle} aria-pressed={playing}>
          {playing ? <Pause size={16} /> : <Music size={16} />} {playing ? "Pausar" : "Música"}
        </button>
      </header>
      {hover && !selection && (
        <div className="room-tip">
          {hover === "pc" ? "Entrar no PC" : hover === "lamp" ? (lit ? "Apagar luz" : "Acender luz") : info[hover][0]}
        </div>
      )}
      {selection && (
        <aside className="room-caption" aria-live="polite">
          {selection === "photo" && <img src="/room/cadu.webp" width="600" height="800" alt="Cadu sorrindo ao sol" />}
          <div>
            <strong>{info[selection][0]}</strong>
            <p>{info[selection][1]}</p>
            {selection === "record" && (
              <a
                className="room-video"
                href="https://www.youtube.com/watch?v=OMOGaugKpzs"
                target="_blank"
                rel="noreferrer"
                onClick={() => {
                  if (playing) toggle();
                }}
              >
                Ver clipe oficial ↗
              </a>
            )}
          </div>
          {selection === "lamp" && (
            <button type="button" aria-label={lit ? "Apagar luz" : "Acender luz"} aria-pressed={lit} onClick={() => pick("lamp")}>
              <Lightbulb size={19} />
            </button>
          )}
          <button type="button" onClick={() => look("pc")} aria-label="Voltar à mesa">
            <X size={17} />
          </button>
        </aside>
      )}
      <div className="room-actions">
        {mode === "ready" && (
          <div className="room-tour">
            <button type="button" aria-label="Olhar à esquerda" onClick={() => step(-1)}>
              <ArrowLeft size={18} />
            </button>
            <button type="button" className="room-reset" aria-label="Centralizar na mesa" onClick={() => look("pc")}>
              <MoveHorizontal size={17} />
              <span>
                Arraste<span> para olhar</span>
              </span>
            </button>
            <button type="button" aria-label="Olhar à direita" onClick={() => step(1)}>
              <ArrowRight size={18} />
            </button>
          </div>
        )}
        <button type="button" className="room-connect" onClick={connect}>
          <Monitor size={17} />
          Entrar no PC
        </button>
      </div>
    </section>
  );
}
