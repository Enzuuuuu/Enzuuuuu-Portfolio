export const profile = {
  name: "Enzo Wanderley Tomazoni",
  wordmark: "enzo",
  role: "Desenvolvedor front-end",
  lead: "Portfólio de interfaces digitais. Ferramentas que uso, notas de processo e uma parede que não deveria ser tocada.",
  primaryAction: "Falar comigo",
  primaryHref: "#contato",
  githubUser: "Enzuuuuu",
  github: "https://github.com/Enzuuuuu",
  linkedin: "https://www.linkedin.com/in/enzo-wanderley-tomazoni-1429b6399",
  instagram: "https://www.instagram.com/enzuu.dev/",
} as const;

export const socialLinks = [
  {
    label: "LinkedIn",
    handle: "/in/enzo-wanderley-tomazoni",
    href: profile.linkedin,
    icon: "linkedin",
  },
  {
    label: "Instagram",
    handle: "@enzuu.dev",
    href: profile.instagram,
    icon: "instagram",
  },
  {
    label: "GitHub",
    handle: `@${profile.githubUser}`,
    href: profile.github,
    icon: "github",
  },
] as const;

export const navItems = [
  { label: "Trabalho", href: "#trabalho" },
  { label: "Sobre", href: "#sobre" },
  { label: "Stack", href: "#stack" },
  { label: "Contato", href: "#contato" },
] as const;

export const cleanNavItems = [
  { label: "Trabalho", href: "#trabalho" },
  { label: "Curso", href: "#curso" },
  { label: "GitHub", href: "#github" },
  { label: "Stack", href: "#stack" },
  { label: "Contato", href: "#contato" },
] as const;

export const course = {
  name: "Engenharia de Software",
  degree: "Bacharelado",
  school: "IFPB · Campus João Pessoa",
  totalPeriods: 8,
  completedPeriods: 3,
  currentPeriod: 4,
  currentTerm: "2026.2",
  startTerm: "2025.1",
  endTerm: "2028.2",
} as const;

export const stackGroups = [
  {
    label: "Interface",
    items: ["React", "Next.js", "TypeScript", "HTML semântico", "CSS moderno", "Tailwind CSS"],
  },
  {
    label: "Movimento e 3D",
    items: ["Three.js", "React Three Fiber", "Canvas", "SVG", "Animações com CSS", "Web Audio API"],
  },
  {
    label: "Qualidade",
    items: ["Acessibilidade (WCAG)", "Playwright", "ESLint", "Git"],
  },
] as const;

export const stackNote =
  "Este site usa React, Next.js, TypeScript, CSS e Three.js. O 3D só é carregado depois do primeiro toque.";

export const workNotes = [
  {
    title: "Hierarquia primeiro.",
    text: "Texto, títulos e ação principal precisam ser entendidos antes de qualquer efeito.",
  },
  {
    title: "Acessibilidade no layout.",
    text: "Contraste, foco visível, navegação por teclado e movimento reduzido fazem parte do desenho.",
  },
  {
    title: "Peso é decisão de projeto.",
    text: "Imagens no tamanho certo, código sob demanda e efeitos com propósito. Neste site, o 3D só carrega depois do primeiro toque.",
  },
] as const;

export const processSteps = [
  {
    title: "Entender",
    text: "Definir o problema, quem usa e o que precisa ficar evidente.",
  },
  {
    title: "Desenhar",
    text: "Transformar o fluxo em telas e protótipos navegáveis.",
  },
  {
    title: "Construir",
    text: "Escrever componentes claros, acessíveis e fáceis de manter.",
  },
  {
    title: "Refinar",
    text: "Testar no navegador, no celular e no teclado. Ajustar o que ainda pesa.",
  },
] as const;

export const wallCopy = {
  idle: "não toque",
  warning: "sério, não toque",
  hint: "Clique, toque ou use Enter.",
  status: [
    "A parede está inteira.",
    "A área tremeu.",
    "Uma rachadura apareceu. O texto agora diz: sério, não toque.",
    "As rachaduras se espalharam pela seção.",
    "Luz neon vaza pelas frestas.",
    "A parede se estilhaçou.",
  ],
} as const;
