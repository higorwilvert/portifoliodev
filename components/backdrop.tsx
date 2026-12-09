import type { CSSProperties } from "react";

// [posição %, tamanho px, duração s, atraso s]
const bubbles = [
  [4, 34, 19, 0], [11, 18, 14, 6], [19, 52, 24, 3], [27, 22, 16, 11],
  [36, 40, 21, 8], [45, 16, 13, 2], [53, 60, 27, 14], [61, 26, 17, 5],
  [69, 44, 22, 12], [77, 20, 15, 1], [84, 56, 25, 9], [92, 30, 18, 4],
  [97, 18, 14, 13], [41, 28, 20, 17],
];

export default function Backdrop() {
  return (
    <div className="backdrop" aria-hidden="true">
      <div className="sun" />
      <svg className="aurora" viewBox="0 0 1440 900" preserveAspectRatio="none">
        <defs>
          <linearGradient id="au1" x1="0" x2="1">
            <stop offset="0" stopColor="#b6ff6a" stopOpacity="0" />
            <stop offset=".45" stopColor="#d6ff9c" stopOpacity=".85" />
            <stop offset="1" stopColor="#5ff0ff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="au2" x1="0" x2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
            <stop offset=".5" stopColor="#ffffff" stopOpacity=".9" />
            <stop offset="1" stopColor="#9be8ff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path className="ribbon r1" d="M-100 620 C 300 420, 700 760, 1100 480 S 1500 380, 1600 420" stroke="url(#au1)" strokeWidth="90" fill="none" />
        <path className="ribbon r2" d="M-100 700 C 380 560, 760 820, 1180 600 S 1520 520, 1600 560" stroke="url(#au2)" strokeWidth="28" fill="none" />
        <path className="ribbon r3" d="M-100 520 C 260 380, 640 600, 1020 400 S 1460 260, 1600 300" stroke="url(#au2)" strokeWidth="10" fill="none" />
      </svg>
      <svg className="hills" viewBox="0 0 1440 320" preserveAspectRatio="none">
        <defs>
          <linearGradient id="h1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#b9f56a" />
            <stop offset=".35" stopColor="#5fcf33" />
            <stop offset="1" stopColor="#1f8a2b" />
          </linearGradient>
          <linearGradient id="h2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#d9ff8e" />
            <stop offset=".3" stopColor="#7ee03f" />
            <stop offset="1" stopColor="#2c9a2c" />
          </linearGradient>
        </defs>
        <path d="M0 190 C 240 90, 520 120, 760 170 S 1200 110, 1440 150 V320 H0Z" fill="url(#h1)" opacity=".85" />
        <path d="M0 250 C 300 160, 640 200, 900 240 S 1300 190, 1440 220 V320 H0Z" fill="url(#h2)" />
        <path d="M0 250 C 300 160, 640 200, 900 240 S 1300 190, 1440 220" stroke="#fff" strokeOpacity=".7" strokeWidth="3" fill="none" />
      </svg>
      <div className="bubbles">
        {bubbles.map(([left, size, dur, delay]) => (
          <span
            key={`${left}-${size}`}
            style={
              {
                "--x": `${left}%`,
                "--s": `${size}px`,
                "--d": `${dur}s`,
                "--w": `${-delay}s`,
              } as CSSProperties
            }
          />
        ))}
      </div>
    </div>
  );
}
