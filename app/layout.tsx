import type { Metadata, Viewport } from "next/types";
import type React from "react";
import { Gloria_Hallelujah, Nunito, Silkscreen, VT323 } from "next/font/google";
import "./globals.css";

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["800", "900"],
  variable: "--font-nunito",
  display: "swap",
});

const silkscreen = Silkscreen({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-silkscreen",
  display: "swap",
});

const gloria = Gloria_Hallelujah({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-hand",
  display: "swap",
});

const vt323 = VT323({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-crt",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Higor Wilvert | Desenvolvedor de Software",
  description:
    "Desenvolvedor Full Stack na Hightech. Conheça minha trajetória e meus projetos, incluindo o Kiwi Play, plataforma para conectar jogadores de esportes de raquete.",
  icons: {
    icon: "/favicon_io/favicon-32x32.png",
    shortcut: "/favicon_io/favicon-16x16.png",
    apple: "/favicon_io/apple-touch-icon.png",
  },
  manifest: "/favicon_io/site.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#2e9cf0",
};

// Pula a tela de "conectando…" se ela já apareceu nesta sessão (sem piscar).
const bootScript = `try{if(sessionStorage.getItem("hw-booted"))document.documentElement.dataset.booted="1"}catch(e){}`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${nunito.variable} ${silkscreen.variable} ${gloria.variable} ${vt323.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <noscript>
          <style>{`.boot{display:none}html{overflow:auto}.hero-card,.columns,.wordmark-text>span{animation:none!important}`}</style>
        </noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}
