// Avatares no estilo "foto de exibição" dos anos 2000, desenhados em SVG.
import type { CSSProperties, ReactNode } from "react";

export const avatarKinds = ["peixe", "pato", "lua", "estrela", "flor", "et"] as const;
export type AvatarKind = (typeof avatarKinds)[number];

const ink = { strokeWidth: 1.5, strokeLinejoin: "round" as const };

const art: Record<AvatarKind, { label: string; bg: [string, string]; draw: ReactNode }> = {
  peixe: {
    label: "peixinho",
    bg: ["#9debff", "#0a8fe0"],
    draw: (
      <>
        <circle cx="14" cy="18" r="2.6" fill="none" stroke="#fff" strokeWidth="1.3" />
        <circle cx="10" cy="11" r="1.7" fill="none" stroke="#fff" strokeWidth="1.2" />
        <path d="M28 24 Q34 15 41 24" fill="#ffb15e" stroke="#a84d00" {...ink} />
        <path d="M44 34 L57 25 L54 34 L57 43 Z" fill="#ff8a1f" stroke="#a84d00" {...ink} />
        <ellipse cx="30" cy="34" rx="16" ry="11" fill="#ff8a1f" stroke="#a84d00" {...ink} />
        <path d="M27 24 Q24 34 27 44" stroke="#fff" strokeWidth="3.2" fill="none" />
        <path d="M37 25 Q35 34 37 43" stroke="#fff" strokeWidth="2.4" fill="none" />
        <circle cx="21" cy="31" r="3.4" fill="#fff" />
        <circle cx="20.4" cy="31" r="1.7" fill="#111" />
      </>
    ),
  },
  pato: {
    label: "patinho de borracha",
    bg: ["#ffc6e2", "#e8408f"],
    draw: (
      <>
        <ellipse cx="35" cy="43" rx="18" ry="12" fill="#ffd93b" stroke="#b58a00" {...ink} />
        <circle cx="26" cy="27" r="10.5" fill="#ffd93b" stroke="#b58a00" {...ink} />
        <path d="M15 28 Q8 29 11 32.5 Q16 34 19.5 31 Z" fill="#ff8a1f" stroke="#a84d00" {...ink} />
        <path d="M35 41 Q43 36 48 45 Q41 47.5 35 41 Z" fill="#ffc700" stroke="#b58a00" {...ink} />
        <circle cx="24" cy="24" r="2.1" fill="#111" />
        <circle cx="24.7" cy="23.3" r=".7" fill="#fff" />
      </>
    ),
  },
  lua: {
    label: "lua sonolenta",
    bg: ["#5466c9", "#101b52"],
    draw: (
      <>
        <path d="M37 13 A19 19 0 1 0 51 45 A15 15 0 1 1 37 13 Z" fill="#ffe680" stroke="#c9a400" {...ink} />
        <path d="M15 15 l1.6 3.6 3.6 1.6 -3.6 1.6 -1.6 3.6 -1.6 -3.6 -3.6 -1.6 3.6 -1.6 z" fill="#fff" />
        <circle cx="50" cy="16" r="1.4" fill="#fff" />
        <text x="44" y="30" fontSize="10" fontWeight="900" fill="#fff" fontFamily="system-ui, sans-serif">
          z
        </text>
        <text x="50" y="24" fontSize="7" fontWeight="900" fill="#fff" fontFamily="system-ui, sans-serif">
          z
        </text>
      </>
    ),
  },
  estrela: {
    label: "estrelinha",
    bg: ["#a8dcff", "#2a62d6"],
    draw: (
      <>
        <polygon
          points="32,14 37,27.1 51,27.8 40.1,36.6 43.8,50.2 32,42.5 20.2,50.2 23.9,36.6 13,27.8 27,27.1"
          fill="#ffd23f"
          stroke="#b07a00"
          {...ink}
        />
        <circle cx="28.5" cy="33" r="1.6" fill="#3a2600" />
        <circle cx="35.5" cy="33" r="1.6" fill="#3a2600" />
        <path d="M29 37.5 Q32 40 35 37.5" stroke="#3a2600" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        <circle cx="26" cy="36.5" r="1.6" fill="#ff8fb8" opacity=".8" />
        <circle cx="38" cy="36.5" r="1.6" fill="#ff8fb8" opacity=".8" />
      </>
    ),
  },
  flor: {
    label: "florzinha",
    bg: ["#d9ff9c", "#3c9b1d"],
    draw: (
      <>
        <path d="M32 42 Q30 52 34 60" stroke="#1f6b14" strokeWidth="3" fill="none" />
        {[0, 72, 144, 216, 288].map((a) => (
          <circle key={a} cx={32 + 10 * Math.sin((a * Math.PI) / 180)} cy={30 - 10 * Math.cos((a * Math.PI) / 180)} r="8" fill="#ff8ac4" stroke="#c4246f" {...ink} />
        ))}
        <circle cx="32" cy="30" r="7" fill="#ffd93b" stroke="#b58a00" {...ink} />
      </>
    ),
  },
  et: {
    label: "ETzinho",
    bg: ["#d4c4ff", "#5a3fd0"],
    draw: (
      <>
        <path d="M32 11 C47 11 51 24 49 34 C47 45 38 53 32 53 C26 53 17 45 15 34 C13 24 17 11 32 11 Z" fill="#9dff6a" stroke="#2f7a12" {...ink} />
        <ellipse cx="24.5" cy="33" rx="6.5" ry="4.2" transform="rotate(28 24.5 33)" fill="#111" />
        <ellipse cx="39.5" cy="33" rx="6.5" ry="4.2" transform="rotate(-28 39.5 33)" fill="#111" />
        <circle cx="23" cy="31.5" r="1.3" fill="#fff" />
        <circle cx="38" cy="31.5" r="1.3" fill="#fff" />
        <path d="M29 44 Q32 46 35 44" stroke="#2f7a12" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      </>
    ),
  },
};

export function Avatar({ kind, size = 48, className = "" }: { kind: AvatarKind; size?: number; className?: string }) {
  const a = art[kind] ?? art.peixe;
  return (
    <span
      className={`avatar ${className}`}
      style={{ "--a1": a.bg[0], "--a2": a.bg[1], width: size, height: size } as CSSProperties}
      role="img"
      aria-label={`avatar de ${a.label}`}
    >
      <svg viewBox="0 0 64 64" aria-hidden="true">
        {a.draw}
      </svg>
    </span>
  );
}

export const avatarLabel = (kind: AvatarKind) => art[kind]?.label ?? kind;
