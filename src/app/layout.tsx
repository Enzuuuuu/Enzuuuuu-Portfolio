import type { Metadata, Viewport } from "next";
import { Instrument_Sans, Syne } from "next/font/google";
import "./globals.css";
import "./portfolio.css";

const instrumentSans = Instrument_Sans({
  variable: "--font-instrument",
  subsets: ["latin"],
  display: "swap",
});

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Enzo — Desenvolvedor front-end",
  description:
    "Portfólio de Enzo, desenvolvedor front-end: projetos selecionados, ferramentas e contato.",
  applicationName: "Portfólio de Enzo",
  authors: [{ name: "Enzo" }],
  keywords: [
    "desenvolvedor front-end",
    "portfólio",
    "React",
    "Next.js",
    "TypeScript",
    "Three.js",
    "acessibilidade",
  ],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FFFFFF",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      data-act="clean"
      className={`${instrumentSans.variable} ${syne.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
