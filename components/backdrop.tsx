// Fundo de papel de parede de 2001: azul profundo, linhas de luz, anéis de HUD e grade de pontos.
export default function Backdrop() {
  return (
    <div className="backdrop" aria-hidden="true">
      <div className="glow" />
      <div className="rings">
        <i />
        <i />
        <i />
      </div>
      <svg className="swoosh" viewBox="0 0 1440 900" preserveAspectRatio="none">
        <defs>
          <linearGradient id="sw1" x1="0" x2="1">
            <stop offset="0" stopColor="#8ff1ff" stopOpacity="0" />
            <stop offset=".5" stopColor="#8ff1ff" stopOpacity=".95" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="sw2" x1="0" x2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
            <stop offset=".55" stopColor="#ffffff" stopOpacity=".8" />
            <stop offset="1" stopColor="#8ff1ff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path className="ribbon r1" d="M-100 610 C 300 420, 700 760, 1100 480 S 1500 380, 1600 420" stroke="url(#sw1)" strokeWidth="70" opacity=".14" fill="none" />
        <path className="ribbon r1" d="M-100 610 C 300 420, 700 760, 1100 480 S 1500 380, 1600 420" stroke="url(#sw1)" strokeWidth="2" fill="none" />
        <path className="ribbon r2" d="M-100 690 C 380 560, 760 820, 1180 600 S 1520 520, 1600 560" stroke="url(#sw2)" strokeWidth="1.4" fill="none" />
        <path className="ribbon r3" d="M-100 520 C 260 380, 640 600, 1020 400 S 1460 260, 1600 300" stroke="url(#sw2)" strokeWidth="1" fill="none" />
      </svg>
      <div className="dots" />
    </div>
  );
}
