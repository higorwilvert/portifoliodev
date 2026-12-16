"use client";

import Image from "next/image";
import { type CSSProperties, type PointerEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { sfx } from "@/lib/audio";

/* ───────────── post-it arrastável (só com mouse, pra não travar o scroll no celular) ───────────── */

export function PostIt({ color = "yellow", tilt = -3, className = "", children }: { color?: "yellow" | "pink" | "blue" | "green"; tilt?: number; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const offset = useRef({ x: 0, y: 0 });

  function down(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    drag.current = { x: e.clientX, y: e.clientY, ox: offset.current.x, oy: offset.current.y };
    e.currentTarget.setPointerCapture(e.pointerId);
    ref.current!.classList.add("is-dragging");
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d) return;
    offset.current = { x: d.ox + e.clientX - d.x, y: d.oy + e.clientY - d.y };
    ref.current!.style.translate = `${offset.current.x}px ${offset.current.y}px`;
  }
  function up() {
    drag.current = null;
    ref.current?.classList.remove("is-dragging");
  }

  return (
    <div ref={ref} className={`postit postit-${color} ${className}`} style={{ "--tilt": `${tilt}deg` } as CSSProperties} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      {children}
    </div>
  );
}

/* ───────────── aquário ───────────── */

function Fish({ color, className }: { color: string; className: string }) {
  return (
    <span className={`fish ${className}`} aria-hidden="true">
      <svg viewBox="0 0 40 24">
        <path d="M28 12 L39 4 L37 12 L39 20 Z" fill={color} stroke="rgba(0,0,0,.35)" strokeWidth="1" strokeLinejoin="round" />
        <ellipse cx="17" cy="12" rx="13" ry="8.5" fill={color} stroke="rgba(0,0,0,.35)" strokeWidth="1" />
        <path d="M15 4.5 Q13 12 15 19.5" stroke="#fff" strokeOpacity=".8" strokeWidth="2.2" fill="none" />
        <ellipse cx="14" cy="8" rx="7" ry="2.5" fill="#fff" opacity=".35" />
        <circle cx="9" cy="10.5" r="2.4" fill="#fff" />
        <circle cx="8.6" cy="10.5" r="1.2" fill="#111" />
      </svg>
    </span>
  );
}

export function Aquarium() {
  const [fed, setFed] = useState(0);
  useEffect(() => {
    if (!fed) return;
    const t = window.setTimeout(() => setFed(0), 2600);
    return () => window.clearTimeout(t);
  }, [fed]);

  return (
    <button
      type="button"
      className={`aquarium ${fed ? "is-fed" : ""}`}
      data-sfx="none"
      aria-label="Aquário: clique para dar comida aos peixes"
      onClick={() => {
        sfx.blub();
        setFed(Date.now());
      }}
    >
      <span className="tank">
        <svg className="weed" viewBox="0 0 60 50" preserveAspectRatio="none" aria-hidden="true">
          <path d="M8 50 Q2 36 9 26 Q15 16 8 4" />
          <path d="M18 50 Q24 38 17 28 Q11 20 18 10" />
          <path d="M50 50 Q44 38 51 28 Q57 18 50 8" />
        </svg>
        <Fish color="#ff8a1f" className="f1" />
        <Fish color="#ffd23f" className="f2" />
        <Fish color="#ff6fb5" className="f3" />
        <span className="tank-bubbles" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        {fed > 0 && (
          <span key={fed} className="flakes" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
            <i />
          </span>
        )}
        <span className="sand" aria-hidden="true" />
      </span>
      <span className="aquarium-hint">{fed ? "nham nham!" : "clique para dar comida"}</span>
    </button>
  );
}

/* ───────────── descanso de tela ───────────── */

const IDLE_MS = 90_000;

export function Screensaver() {
  const [on, setOn] = useState(false);
  const [corner, setCorner] = useState(false);
  const logo = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // só em desktop: no celular a pessoa lê sem tocar na tela
    if (!matchMedia("(pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    const arm = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (document.documentElement.dataset.booted && !document.hidden && !document.querySelector(".room")) setOn(true);
      }, IDLE_MS);
    };
    const wake = () => {
      setOn(false);
      arm();
    };
    const events = ["pointermove", "pointerdown", "keydown", "wheel", "touchstart"] as const;
    events.forEach((ev) => window.addEventListener(ev, wake, { passive: true }));
    arm();
    return () => {
      window.clearTimeout(timer);
      events.forEach((ev) => window.removeEventListener(ev, wake));
    };
  }, []);

  useEffect(() => {
    if (!on) return;
    const el = logo.current!;
    let x = Math.random() * (innerWidth - el.offsetWidth);
    let y = Math.random() * (innerHeight - el.offsetHeight);
    let vx = 2.4;
    let vy = 1.9;
    let hue = 0;
    let last = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const k = Math.min(3, (now - last) / 16.7);
      last = now;
      x += vx * k;
      y += vy * k;
      const maxX = innerWidth - el.offsetWidth;
      const maxY = innerHeight - el.offsetHeight;
      const hitX = x <= 0 || x >= maxX;
      const hitY = y <= 0 || y >= maxY;
      if (hitX) {
        vx = -vx;
        x = Math.max(0, Math.min(maxX, x));
      }
      if (hitY) {
        vy = -vy;
        y = Math.max(0, Math.min(maxY, y));
      }
      if (hitX || hitY) {
        hue = (hue + 70 + Math.random() * 80) % 360;
        el.style.filter = `hue-rotate(${hue}deg)`;
      }
      const near = (v: number, max: number) => v <= 6 || v >= max - 6;
      if ((hitX && near(y, maxY)) || (hitY && near(x, maxX))) {
        sfx.tada();
        setCorner(true);
        window.setTimeout(() => setCorner(false), 2200);
      }
      el.style.transform = `translate(${x}px, ${y}px)`;
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [on]);

  if (!on) return null;
  return (
    <div className="screensaver" aria-hidden="true">
      <div ref={logo} className="saver-logo">
        <span className="logo-orb saver-orb">
          <Image src="/LogoHWBranco.png" alt="" width={64} height={64} />
        </span>
        <span>higor.wilvert</span>
      </div>
      {corner && <p className="saver-corner">ACERTOU O CANTO!!</p>}
      <p className="saver-hint">mexa o mouse para voltar</p>
    </div>
  );
}
