"use client";

import dynamic from "next/dynamic";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type RefObject,
} from "react";
import BrokenWall from "./BrokenWall";
import CssSphere from "./CssSphere";
import {
  navItems,
  processSteps,
  profile,
  stackGroups,
  stackNote,
  wallCopy,
  workNotes,
} from "@/data/portfolio";

type Act = "clean" | "vapor";
type FocusTarget = "clean" | "vapor" | null;
type VeilState = "in" | "out" | null;

type StageEnvironment = {
  reduceMotion: boolean;
  compact: boolean;
  webgl: boolean;
};

const loadNeoStage = () => import("./NeoStage");

const NeoStage = dynamic(loadNeoStage, {
  ssr: false,
  loading: () => <CssSphere />,
});

function hasWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

function useStageEnvironment() {
  const [environment, setEnvironment] = useState<StageEnvironment | null>(null);

  useEffect(() => {
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const compactQuery = window.matchMedia("(max-width: 767px)");

    const update = () => {
      setEnvironment({
        reduceMotion: reducedQuery.matches,
        compact: compactQuery.matches,
        webgl: hasWebGL(),
      });
    };

    update();
    reducedQuery.addEventListener("change", update);
    compactQuery.addEventListener("change", update);

    return () => {
      reducedQuery.removeEventListener("change", update);
      compactQuery.removeEventListener("change", update);
    };
  }, []);

  return environment;
}

function CleanHeader() {
  return (
    <header className="clean-topbar">
      <a className="clean-brand" href="#inicio" aria-label="Enzo, início">
        {profile.wordmark}
        <span aria-hidden="true">.</span>
      </a>
      <nav className="clean-nav" aria-label="Principal">
        {navItems.map((item) => (
          <a key={item.href} href={item.href}>
            {item.label}
          </a>
        ))}
      </nav>
    </header>
  );
}

function HeroCopy({ titleId }: { titleId: string }) {
  return (
    <div className="hero__copy">
      <p className="hero__role">{profile.role}</p>
      <h1 id={titleId} className="hero__title">
        {profile.name}
      </h1>
      <p className="hero__lead">{profile.lead}</p>
      <a className="cta-link" href={profile.primaryHref}>
        {profile.primaryAction}
      </a>
    </div>
  );
}

function CleanHero() {
  return (
    <section className="hero hero--clean" id="inicio" aria-labelledby="clean-hero-title">
      <div className="shell">
        <CleanHeader />
        <HeroCopy titleId="clean-hero-title" />
      </div>
    </section>
  );
}

function NeoHero({ environment }: { environment: StageEnvironment | null }) {
  const [userPaused, setUserPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = stageRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { threshold: 0.08 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const show3D = Boolean(
    environment && !environment.compact && !environment.reduceMotion && environment.webgl,
  );
  const playing = show3D && inView && !userPaused;

  return (
    <section className="hero hero--neo" id="inicio" aria-labelledby="neo-hero-title">
      <div className="neo-stage" ref={stageRef} aria-hidden="true">
        <div className="neo-sun" />
        <BrokenWall className="neo-wall" />
        <div className="neo-floor">
          <div className="neo-floor__grid" />
        </div>
        <div className="sculpture">
          {show3D ? <NeoStage playing={playing} /> : <CssSphere />}
        </div>
      </div>

      <div className="shell neo-hero__shell">
        <HeroCopy titleId="neo-hero-title" />
      </div>

      {show3D ? (
        <button
          type="button"
          className="stage-toggle"
          onClick={() => setUserPaused((value) => !value)}
          aria-label={userPaused ? "Retomar rotação da esfera" : "Pausar rotação da esfera"}
        >
          {userPaused ? (
            <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false">
              <path d="M2.5 1.2 10.5 6l-8 4.8z" />
            </svg>
          ) : (
            <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false">
              <rect x="2" y="1.2" width="2.8" height="9.6" rx="0.8" />
              <rect x="7.2" y="1.2" width="2.8" height="9.6" rx="0.8" />
            </svg>
          )}
          <span>{userPaused ? "Retomar esfera" : "Pausar esfera"}</span>
        </button>
      ) : null}
    </section>
  );
}

function VaporHeader({
  backRef,
  onBack,
}: {
  backRef: RefObject<HTMLButtonElement | null>;
  onBack: () => void;
}) {
  return (
    <header className="neo-header">
      <a className="neo-header__brand" href="#inicio" aria-label="Enzo, início">
        {profile.wordmark}
        <span aria-hidden="true">.</span>
      </a>
      <nav className="neo-header__nav" aria-label="Principal">
        {navItems.map((item) => (
          <a key={item.href} href={item.href}>
            {item.label}
          </a>
        ))}
      </nav>
      <button ref={backRef} type="button" className="back-clean" onClick={onBack}>
        <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
          <path
            d="M8 4.5 3.5 9 8 13.5M4 9h8.2a4.4 4.4 0 1 1 0 8.8H9"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span>Voltar ao modo limpo</span>
      </button>
    </header>
  );
}

function WorkSection() {
  return (
    <section id="trabalho" className="section work" aria-labelledby="work-title">
      <div className="shell">
        <header className="section-head reveal">
          <h2 id="work-title" className="section-title">
            Trabalho
          </h2>
          <p className="section-intro">Projetos selecionados e estudos de interface.</p>
        </header>

        <div className="work-empty reveal">
          <p>Os projetos selecionados serão publicados aqui.</p>
        </div>
      </div>
    </section>
  );
}

function AboutSection() {
  return (
    <section id="sobre" className="section about" aria-labelledby="about-title">
      <div className="shell about__inner">
        <h2 id="about-title" className="section-title reveal">
          Sobre
        </h2>
        <div className="about__text reveal">
          <p>
            Sou Enzo, desenvolvedor front-end. Trabalho com interfaces de produto: fluxos, estados,
            componentes e os detalhes de layout que fazem a tela funcionar.
          </p>
          <p>
            Meu processo começa pelas perguntas básicas — quem usa, o que precisa entender primeiro
            e o que pode sair do caminho. Depois viro protótipo, testo no navegador e refino.
          </p>
          <p>
            Os projetos selecionados serão adicionados a este portfólio conforme ficarem prontos.
          </p>
        </div>
      </div>
    </section>
  );
}

function StackSection() {
  return (
    <section id="stack" className="section stack" aria-labelledby="stack-title">
      <div className="shell">
        <header className="section-head reveal">
          <h2 id="stack-title" className="section-title">
            Ferramentas
          </h2>
          <p className="section-intro">
            O que uso no dia a dia — e que aparece, inclusive, neste site.
          </p>
        </header>

        <dl className="stack-list">
          {stackGroups.map((group) => (
            <div className="stack-row reveal" key={group.label}>
              <dt className="stack-row__label">{group.label}</dt>
              <dd className="stack-row__items">
                <ul className="stack-items">
                  {group.items.map((item, index) => (
                    <li key={item}>
                      {item}
                      {index < group.items.length - 1 ? (
                        <span className="stack-sep" aria-hidden="true">
                          ,
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>

        <p className="stack-note reveal">{stackNote}</p>
      </div>
    </section>
  );
}

function NotesSection() {
  return (
    <section id="notas" className="section notes" aria-labelledby="notes-title">
      <div className="shell">
        <h2 id="notes-title" className="section-title reveal">
          Notas
        </h2>
        <div className="notes-list">
          {workNotes.map((note) => (
            <article className="note reveal" key={note.title}>
              <h3 className="note__title">{note.title}</h3>
              <p className="note__text">{note.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function ProcessSection() {
  return (
    <section id="processo" className="section process" aria-labelledby="process-title">
      <div className="shell">
        <header className="section-head reveal">
          <h2 id="process-title" className="section-title">
            Como um projeto acontece
          </h2>
          <p className="section-intro">
            Quatro etapas curtas, com decisões visíveis desde o começo.
          </p>
        </header>

        <ol className="process__steps">
          {processSteps.map((step, index) => (
            <li className="process-step reveal" key={step.title}>
              <span className="process-step__num" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="process-step__body">
                <h3 className="process-step__title">{step.title}</h3>
                <p className="process-step__text">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

type WallSectionProps = {
  stage: number;
  label: string;
  hint: string;
  status: string;
  disabled: boolean;
  buttonRef: RefObject<HTMLButtonElement | null>;
  onPress: () => void;
};

function WallSection({
  stage,
  label,
  hint,
  status,
  disabled,
  buttonRef,
  onPress,
}: WallSectionProps) {
  return (
    <section
      id="nao-toque"
      className="wall-section"
      data-stage={stage}
      aria-labelledby="wall-heading"
    >
      <h2 id="wall-heading" className="sr-only">
        A parede
      </h2>

      <svg
        className="cracks"
        viewBox="0 0 1200 760"
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        <g className="cracks__set cracks__set--one">
          <path d="M600 332 L612 298 L602 268 L620 236 L608 204 L622 178" />
          <path d="M612 298 L642 280 L650 254 L672 242" />
          <path d="M600 432 L584 462 L596 494 L574 526 L586 556" />
          <path d="M584 462 L554 472 L538 494" />
        </g>
        <g className="cracks__set cracks__set--two">
          <path d="M622 178 L654 150 L650 118 L676 92 L668 48 L684 12" />
          <path d="M654 150 L694 154 L720 128 L758 138 L790 108" />
          <path d="M608 204 L566 186 L548 154 L506 148 L480 112 L436 118 L404 84 L356 92 L330 62" />
          <path d="M672 242 L718 228 L736 200 L780 194 L812 214 L852 202" />
          <path d="M586 556 L560 590 L570 626 L540 656 L548 700 L524 748" />
          <path d="M596 494 L640 520 L666 552 L712 558 L742 590 L786 584 L820 612 L868 606 L904 640 L950 632 L990 660 L1040 648 L1090 676 L1148 664" />
          <path d="M742 590 L756 626 L788 640" />
          <path d="M538 494 L492 508 L466 538 L420 532 L386 558 L342 546 L304 574 L252 562 L212 590 L164 580 L116 606 L68 594 L20 618" />
          <path d="M420 532 L398 502 L360 494" />
          <path d="M780 194 L804 164 L842 152 L862 118 L900 112" />
          <path d="M330 62 L302 34 L262 44" />
        </g>
      </svg>

      <div className="wall-inner">
        <div className="wall-panel">
          <div className="wall-leak" aria-hidden="true" />
          <button
            ref={buttonRef}
            type="button"
            className="wall-trigger"
            onClick={onPress}
            disabled={disabled}
            aria-describedby="wall-hint"
          >
            {label}
          </button>
          <p id="wall-hint" className="wall-hint">
            {hint}
          </p>
          <div className="wall-progress" aria-hidden="true">
            {Array.from({ length: 5 }, (_, index) => (
              <span key={index} data-on={index < stage ? "true" : undefined} />
            ))}
          </div>
        </div>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {status}
      </p>
    </section>
  );
}

function ContactSection() {
  return (
    <section id="contato" className="section contact" aria-labelledby="contact-title">
      <div className="shell contact__inner reveal">
        <h2 id="contact-title" className="section-title contact__title">
          Contato
        </h2>
        <p className="contact__text">
          Para vagas, projetos ou uma conversa sobre interfaces, me encontre no GitHub. O código
          deste portfólio está no mesmo perfil.
        </p>
        <div className="contact__actions">
          <a
            className="cta-link"
            href={profile.github}
            target="_blank"
            rel="noopener noreferrer"
          >
            Conversar no GitHub
            <span className="sr-only"> (abre em nova aba)</span>
          </a>
          <a className="contact__top" href="#inicio">
            Voltar ao topo
          </a>
        </div>
      </div>
    </section>
  );
}

function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell site-footer__inner">
        <p>© 2026 Enzo</p>
        <p>React, Next.js e Three.js</p>
        <a href="#inicio">Início</a>
      </div>
    </footer>
  );
}

const shardClips = [
  "polygon(0 0, 82% 0, 100% 22%, 100% 100%, 24% 100%, 0 74%)",
  "polygon(18% 0, 100% 0, 100% 82%, 72% 100%, 0 100%, 0 26%)",
  "polygon(0 0, 100% 0, 100% 62%, 68% 100%, 12% 88%, 0 32%)",
  "polygon(8% 0, 92% 6%, 100% 44%, 82% 100%, 0 88%, 0 24%)",
];

const shards = Array.from({ length: 12 }, (_, index) => {
  const col = index % 4;
  const row = Math.floor(index / 4);
  return {
    id: index,
    x: `${col * 25}%`,
    y: `${row * (100 / 3)}%`,
    dx: `${(col - 1.5) * 30 + (row === 1 ? (col < 2 ? -8 : 8) : 0)}vw`,
    dy: `${(row - 1) * 46 + (col % 2 === 0 ? -8 : 8)}vh`,
    rot: `${(col - 1.5) * 20 + (row - 1) * 14}deg`,
    delay: `${(col + row) * 28}ms`,
    clip: shardClips[(col + row * 3) % shardClips.length],
  };
});

function ShatterOverlay() {
  return (
    <div className="shatter-layer" aria-hidden="true">
      {shards.map((shard) => (
        <span
          key={shard.id}
          className="shatter-shard"
          style={
            {
              "--x": shard.x,
              "--y": shard.y,
              "--dx": shard.dx,
              "--dy": shard.dy,
              "--rot": shard.rot,
              "--shard-delay": shard.delay,
              clipPath: shard.clip,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

export default function Portfolio() {
  const [act, setAct] = useState<Act>("clean");
  const [stage, setStage] = useState(0);
  const [shattering, setShattering] = useState(false);
  const [veil, setVeil] = useState<VeilState>(null);
  const [wallStatus, setWallStatus] = useState<string>(wallCopy.status[0]);

  const environment = useStageEnvironment();
  const reduceMotion = environment?.reduceMotion ?? false;

  const siteRef = useRef<HTMLDivElement>(null);
  const wallButtonRef = useRef<HTMLButtonElement>(null);
  const backButtonRef = useRef<HTMLButtonElement>(null);
  const pendingFocus = useRef<FocusTarget>(null);
  const hasMounted = useRef(false);
  const prefetched = useRef(false);
  const timers = useRef<number[]>([]);

  const schedule = useCallback((callback: () => void, delay: number) => {
    const id = window.setTimeout(callback, delay);
    timers.current.push(id);
  }, []);

  useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.act = act;
    root.style.colorScheme = act === "vapor" ? "dark" : "light";

    const themeColor = document.querySelector('meta[name="theme-color"]');
    themeColor?.setAttribute("content", act === "vapor" ? "#1A0B2E" : "#FFFFFF");

    if (!hasMounted.current) {
      hasMounted.current = true;
      return;
    }

    if (pendingFocus.current === "vapor" && act === "vapor") {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      requestAnimationFrame(() => {
        backButtonRef.current?.focus({ preventScroll: true });
      });
    } else if (pendingFocus.current === "clean" && act === "clean") {
      requestAnimationFrame(() => {
        const button = wallButtonRef.current;
        if (!button) return;
        button.scrollIntoView({
          block: "center",
          behavior: reduceMotion ? "auto" : "smooth",
        });
        button.focus({ preventScroll: true });
      });
    }

    pendingFocus.current = null;
  }, [act, reduceMotion]);

  useEffect(() => {
    const root = siteRef.current;
    if (!root) return;

    const items = Array.from(root.querySelectorAll<HTMLElement>(".reveal"));

    if (reduceMotion) {
      root.classList.remove("reveal-ready");
      items.forEach((item) => item.classList.remove("is-inview"));
      return;
    }

    items.forEach((item) => item.classList.remove("is-inview"));
    root.classList.add("reveal-ready");

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-inview");
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.06 },
    );

    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, [act, reduceMotion]);

  const enterVapor = useCallback(() => {
    pendingFocus.current = "vapor";
    setShattering(false);
    setStage(0);
    setAct("vapor");
  }, []);

  const handleWallPress = () => {
    if (act !== "clean" || shattering || veil) return;

    const willUse3D = Boolean(
      environment && !environment.compact && !environment.reduceMotion && environment.webgl,
    );

    if (willUse3D && !prefetched.current) {
      prefetched.current = true;
      void loadNeoStage().catch(() => {
        prefetched.current = false;
      });
    }

    const nextStage = Math.min(stage + 1, 5);
    setWallStatus(wallCopy.status[nextStage]);

    if (nextStage < 5) {
      setStage(nextStage);
      return;
    }

    setStage(5);

    if (reduceMotion) {
      setVeil("in");
      schedule(() => {
        pendingFocus.current = "vapor";
        setAct("vapor");
        setStage(0);
        setVeil("out");
        schedule(() => setVeil(null), 460);
      }, 300);
      return;
    }

    setShattering(true);
    schedule(() => enterVapor(), 800);
  };

  const handleBackToClean = () => {
    if (act !== "vapor") return;

    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];

    pendingFocus.current = "clean";
    setAct("clean");
    setStage(0);
    setShattering(false);
    setVeil(null);
    setWallStatus("Modo limpo restaurado.");
  };

  const wallLabel = stage >= 2 ? wallCopy.warning : wallCopy.idle;

  return (
    <div ref={siteRef} className="site" data-act={act}>
      <a className="skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>

      {act === "vapor" ? (
        <VaporHeader backRef={backButtonRef} onBack={handleBackToClean} />
      ) : null}

      <main id="conteudo">
        {act === "clean" ? <CleanHero /> : <NeoHero environment={environment} />}

        <WorkSection />
        <AboutSection />
        <StackSection />
        <NotesSection />
        <ProcessSection />

        {act === "clean" ? (
          <WallSection
            stage={stage}
            label={wallLabel}
            hint={wallCopy.hint}
            status={wallStatus}
            disabled={shattering}
            buttonRef={wallButtonRef}
            onPress={handleWallPress}
          />
        ) : null}

        <ContactSection />
      </main>

      <SiteFooter />

      {shattering && !veil ? <ShatterOverlay /> : null}
      {veil ? <div className={`break-veil${veil === "out" ? " is-out" : ""}`} aria-hidden="true" /> : null}
    </div>
  );
}
