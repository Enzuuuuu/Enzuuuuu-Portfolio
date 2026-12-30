import type { Metadata, Viewport } from "next";
import { Geist_Mono, IBM_Plex_Sans, Instrument_Sans, Syne } from "next/font/google";
import "./globals.css";
import "./portfolio.css";
import "./clean.css";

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

const ibmPlexSans = IBM_Plex_Sans({
  variable: "--font-plex",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Enzo Wanderley Tomazoni — Desenvolvedor front-end",
  description:
    "Portfólio de Enzo Wanderley Tomazoni, desenvolvedor front-end e estudante de Engenharia de Software no IFPB: projetos selecionados, curso, contribuições no GitHub, ferramentas e contato.",
  applicationName: "Portfólio de Enzo Wanderley Tomazoni",
  authors: [{ name: "Enzo Wanderley Tomazoni" }],
  keywords: [
    "Enzo Wanderley Tomazoni",
    "desenvolvedor front-end",
    "portfólio",
    "React",
    "Next.js",
    "TypeScript",
    "Three.js",
    "acessibilidade",
    "IFPB",
    "Engenharia de Software",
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
      className={`${instrumentSans.variable} ${syne.variable} ${ibmPlexSans.variable} ${geistMono.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
