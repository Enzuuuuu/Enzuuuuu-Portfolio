"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type RefObject,
} from "react";
import BrokenWall from "./BrokenWall";
import CssSphere from "./CssSphere";
import GitHubBoard from "./GitHubBoard";
import { SHATTER_PHASE_MS, type ShatterPhase, type ShatterRect } from "./wallFracture";
import {
  cleanNavItems,
  course,
  navItems,
  processSteps,
  profile,
  socialLinks,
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

const loadWallShatterScene = () => import("./WallShatterScene");

const WallShatterScene = dynamic(loadWallShatterScene, {
  ssr: false,
  loading: () => null,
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

function ExternalIcon() {
  return (
    <svg className="icon-external" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
      <path
        d="M4.5 2.5h5v5M9.5 2.5 3 9"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SocialIcon({ icon }: { icon: (typeof socialLinks)[number]["icon"] }) {
  if (icon === "linkedin") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path
          fill="currentColor"
          d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z"
        />
      </svg>
    );
  }

  if (icon === "instagram") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path
          fill="currentColor"
          d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8Z"
      />
    </svg>
  );
}

function CleanHeader() {
  return (
    <header className="clean-topbar">
      <div className="clean-frame clean-topbar__inner">
        <a className="clean-brand" href="#inicio" aria-label="  ley Tomazoni, início">
          {profile.wordmark}
          <span aria-hidden="true">.</span>
        </a>
        <nav className="clean-nav" aria-label="Principal">
          {cleanNavItems.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>
        <a
          className="clean-icon"
          href={profile.github}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Perfil de Enzo Wanderley Tomazoni no GitHub (abre em nova aba)"
        >
          <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <path
              fill="currentColor"
              d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8Z"
            />
          </svg>
        </a>
      </div>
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

function CleanProfile() {
  return (
    <section id="inicio" className="clean-profile" aria-labelledby="clean-profile-title">
      <div className="clean-profile__cover" aria-hidden="true">
        <span className="clean-profile__wordmark">
          {profile.wordmark}
          <span>.</span>
        </span>
      </div>

      <div className="clean-profile__body">
        <div className="clean-profile__identity">
          <div className="clean-profile__avatar">
            <Image
              src="/enzo.png"
              alt="Foto de Enzo Wanderley Tomazoni"
              width={76}
              height={76}
              priority
              sizes="76px"
            />
          </div>
          <div className="clean-profile__heading">
            <h1 id="clean-profile-title" className="clean-profile__name">
              {profile.name}
            </h1>
            <p className="clean-profile__role">{profile.role}</p>
          </div>
        </div>

        <dl className="clean-facts">
          <div className="clean-fact">
            <dt>Curso</dt>
            <dd>{course.name}</dd>
          </div>
          <div className="clean-fact">
            <dt>Faculdade</dt>
            <dd>{course.school}</dd>
          </div>
        </dl>

        <p className="clean-profile__lead">{profile.lead}</p>

        <div className="clean-profile__actions">
          <a className="cta-link" href={profile.primaryHref}>
            {profile.primaryAction}
          </a>
          <a
            className="clean-profile__gh"
            href={profile.github}
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
            <ExternalIcon />
            <span className="sr-only"> (abre em nova aba)</span>
          </a>
        </div>
      </div>
    </section>
  );
}

function DotCheckProgress() {
  const periods = Array.from({ length: course.totalPeriods }, (_, index) => index + 1);
  const progress = ((course.currentPeriod - 1) / (course.totalPeriods - 1)) * 100;
  const stateLabels = { done: "concluído", current: "em andamento", todo: "a cursar" } as const;

  return (
    <div
      className="dots"
      style={{ "--progress": `${progress}%` } as CSSProperties}
    >
      <span className="dots__track" aria-hidden="true">
        <span className="dots__fill" />
      </span>
      <ol className="dots__list" aria-label="Períodos do curso">
        {periods.map((period) => {
          const done = period <= course.completedPeriods;
          const current = period === course.currentPeriod;
          const state = done ? "done" : current ? "current" : "todo";

          return (
            <li key={period} className={`dot dot--${state}`}>
              <span className="dot__mark" aria-hidden="true">
                {done ? (
                  <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false">
                    <path d="M2.6 6.3 5 8.7l4.4-5" />
                  </svg>
                ) : current ? (
                  <span className="dot__core" />
                ) : null}
              </span>
              <span className="dot__label" aria-hidden="true">
                {period}º
              </span>
              <span className="sr-only">
                {period}º período — {stateLabels[state]}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function CourseSection() {
  return (
    <section id="curso" className="clean-panel course" aria-labelledby="course-title">
      <div className="clean-panel__head">
        <h2 id="course-title" className="clean-panel__title">
          Curso
        </h2>
        <span className="clean-panel__meta">
          {course.completedPeriods} de {course.totalPeriods} períodos concluídos
        </span>
      </div>
      <div className="clean-panel__body course__body">
        <div className="course__meta">
          <p className="course__name">{course.name}</p>
          <p className="course__school">
            {course.degree} · {course.school}
          </p>
        </div>

        <DotCheckProgress />

        <div className="course__legend">
          <span>
            <span className="legend-dot legend-dot--done" aria-hidden="true" />
            Concluído
          </span>
          <span>
            <span className="legend-dot legend-dot--current" aria-hidden="true" />
            Em andamento
          </span>
          <span>
            <span className="legend-dot" aria-hidden="true" />A cursar
          </span>
        </div>

        <dl className="course__terms">
          <div>
            <dt>Início</dt>
            <dd>{course.startTerm}</dd>
          </div>
          <div>
            <dt>Período atual</dt>
            <dd>
              {course.currentPeriod}º · {course.currentTerm}
            </dd>
          </div>
          <div>
            <dt>Previsão de conclusão</dt>
            <dd>{course.endTerm}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

function GitHubSection() {
  return (
    <section id="github" className="clean-panel" aria-labelledby="github-title">
      <div className="clean-panel__head">
        <h2 id="github-title" className="clean-panel__title">
          GitHub
        </h2>
        <span className="clean-panel__meta">Contribuições · @{profile.githubUser}</span>
      </div>
      <div className="clean-panel__body">
        <GitHubBoard username={profile.githubUser} profileHref={profile.github} />
      </div>
    </section>
  );
}

function NeoHero({
  environment,
  preview = false,
}: {
  environment: StageEnvironment | null;
  preview?: boolean;
}) {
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
    <section
      className="hero hero--neo"
      id={preview ? undefined : "inicio"}
      aria-labelledby={preview ? undefined : "neo-hero-title"}
      aria-hidden={preview || undefined}
    >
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
        <HeroCopy titleId={preview ? "neo-hero-preview-title" : "neo-hero-title"} />
      </div>

      {show3D && !preview ? (
        <button
          type="button"
          className="stage-toggle"
          onClick={() => setUserPaused((value) => !value)}
          aria-label={userPaused ? "Retomar rotação da escultura" : "Pausar rotação da escultura"}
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
          <span>{userPaused ? "Retomar escultura" : "Pausar escultura"}</span>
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
            Sou Enzo Wanderley Tomazoni, desenvolvedor front-end e estudante de Engenharia de
            Software no IFPB, Campus João Pessoa — atualmente no 4º período. Trabalho com
            interfaces de produto: fluxos, estados, componentes e os detalhes de layout que fazem a
            tela funcionar.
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

type WallParticle = {
  x: number;
  y: number;
  size: number;
  alpha: number;
};

type WallBurst = {
  id: number;
  x: number;
  y: number;
  particles: WallParticle[];
};

function createBurstParticles() {
  const count = 22;

  return Array.from({ length: count }, (): WallParticle => ({
    x: (Math.random() - 0.5) * 50,
    y: 18 + Math.random() * 32,
    size: 2.4 + Math.random() * 2.8,
    alpha: 0.4 + Math.random() * 0.4,
  }));
}

function WallCracks() {
  return (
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
  );
}

function WallSection({
  stage,
  label,
  hint,
  status,
  disabled,
  buttonRef,
  onPress,
}: WallSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const burstId = useRef(0);
  const burstTimers = useRef<number[]>([]);
  const [bursts, setBursts] = useState<WallBurst[]>([]);

  useEffect(() => {
    const timers = burstTimers.current;
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  const handleTriggerClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
    if (disabled) return;

    const section = sectionRef.current;
    if (section && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const rect = section.getBoundingClientRect();
      const hasPointer = event.clientX !== 0 || event.clientY !== 0;
      const x = hasPointer
        ? Math.min(Math.max(event.clientX - rect.left, 0), rect.width)
        : rect.width / 2;
      const y = hasPointer
        ? Math.min(Math.max(event.clientY - rect.top, 0), rect.height)
        : rect.height / 2;
      const id = ++burstId.current;

      setBursts((current) => [
        ...current,
        { id, x, y, particles: createBurstParticles() },
      ]);

      const timer = window.setTimeout(() => {
        setBursts((current) => current.filter((burst) => burst.id !== id));
        const timerIndex = burstTimers.current.indexOf(timer);
        if (timerIndex >= 0) burstTimers.current.splice(timerIndex, 1);
      }, 1400);
      burstTimers.current.push(timer);
    }

    onPress();
  };

  return (
    <section
      ref={sectionRef}
      id="nao-toque"
      className="wall-section"
      data-stage={stage}
      aria-labelledby="wall-heading"
    >
      <h2 id="wall-heading" className="sr-only">
        A parede
      </h2>

      <div className="wall-particles" aria-hidden="true">
        {bursts.map((burst) => (
          <div
            className="wall-burst"
            key={burst.id}
            style={{ "--x": `${burst.x}px`, "--y": `${burst.y}px` } as CSSProperties}
          >
            {burst.particles.map((particle, index) => (
              <span
                className="wall-particle"
                key={index}
                style={
                  {
                    "--dx": `${particle.x}px`,
                    "--dy": `${particle.y}px`,
                    "--size": `${particle.size}px`,
                    "--alpha": particle.alpha,
                  } as CSSProperties
                }
              />
            ))}
          </div>
        ))}
      </div>

      <WallCracks />

      <div className="wall-inner">
        <div className="wall-panel">
          <div className="wall-leak" aria-hidden="true" />
          <button
            ref={buttonRef}
            type="button"
            className="wall-trigger"
            onClick={handleTriggerClick}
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
          Para vagas, projetos ou uma conversa sobre interfaces, me encontre no LinkedIn,
          Instagram ou GitHub. O código deste portfólio está no mesmo perfil do GitHub.
        </p>
        <ul className="contact__socials" aria-label="Redes sociais">
          {socialLinks.map((link) => (
            <li key={link.label}>
              <a
                className="contact__social"
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="contact__social-icon">
                  <SocialIcon icon={link.icon} />
                </span>
                <span className="contact__social-copy">
                  <span className="contact__social-label">{link.label}</span>
                  <span className="contact__social-handle">{link.handle}</span>
                </span>
                <ExternalIcon />
                <span className="sr-only"> (abre em nova aba)</span>
              </a>
            </li>
          ))}
        </ul>
        <div className="contact__actions">
          <a
            className="cta-link"
            href={profile.linkedin}
            target="_blank"
            rel="noopener noreferrer"
          >
            Conversar no LinkedIn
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
        <p>© 2026 Enzo Wanderley Tomazoni</p>
        <p>React, Next.js e Three.js</p>
        <a href="#inicio">Início</a>
      </div>
    </footer>
  );
}

type ShatterState = {
  rect: ShatterRect;
  phase: ShatterPhase;
};

function createRandom(seed: number) {
  let value = seed;
  return () => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

type ShatterPiece = {
  id: number;
  clip: string;
  ox: number;
  oy: number;
  tx: number;
  ty: number;
  tz: number;
  rx: number;
  ry: number;
  rz: number;
  delay: number;
  duration: number;
  trembleDelay: number;
  shakeX: number;
  shakeY: number;
  shakeR: number;
};

const SHATTER_PIECES: ShatterPiece[] = (() => {
  const cols = 5;
  const rows = 3;
  const random = createRandom(0x51a77e);
  const xs: number[] = [];
  const ys: number[] = [];

  for (let col = 0; col <= cols; col += 1) {
    if (col === 0) xs.push(0);
    else if (col === cols) xs.push(100);
    else xs.push((col / cols) * 100 + (random() - 0.5) * 9);
  }

  for (let row = 0; row <= rows; row += 1) {
    if (row === 0) ys.push(0);
    else if (row === rows) ys.push(100);
    else ys.push((row / rows) * 100 + (random() - 0.5) * 12);
  }

  const pieces: ShatterPiece[] = [];

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const x0 = xs[col];
      const x1 = xs[col + 1];
      const y0 = ys[row];
      const y1 = ys[row + 1];
      const cx = (x0 + x1) / 2;
      const cy = (y0 + y1) / 2;
      const nx = (cx - 50) / 50;
      const ny = (cy - 50) / 50;

      pieces.push({
        id: row * cols + col,
        clip: `polygon(${x0.toFixed(2)}% ${y0.toFixed(2)}%, ${x1.toFixed(2)}% ${y0.toFixed(2)}%, ${x1.toFixed(2)}% ${y1.toFixed(2)}%, ${x0.toFixed(2)}% ${y1.toFixed(2)}%)`,
        ox: Number(cx.toFixed(2)),
        oy: Number(cy.toFixed(2)),
        tx: Math.round(nx * 90 + (random() - 0.5) * 46),
        ty: Math.round(ny * 74 + (random() - 0.5) * 34),
        tz: Math.round(300 + random() * 240),
        rx: Number((ny * 16 + (random() - 0.5) * 12).toFixed(2)),
        ry: Number((-nx * 18 + (random() - 0.5) * 12).toFixed(2)),
        rz: Number(((random() - 0.5) * 26).toFixed(2)),
        delay: Math.round(random() * 120),
        duration: Math.round(680 + random() * 240),
        trembleDelay: -Math.round(random() * 180),
        shakeX: Number((1.6 + random() * 2.8).toFixed(2)),
        shakeY: Number((1.2 + random() * 2.2).toFixed(2)),
        shakeR: Number((0.25 + random() * 0.6).toFixed(2)),
      });
    }
  }

  return pieces;
})();

function wait(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }

    const onAbort = () => {
      window.clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    };

    const timer = window.setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve();
    }, ms);

    signal.addEventListener("abort", onAbort, { once: true });
  });
}

function WallFace({ label, hint }: { label: string; hint: string }) {
  return (
    <section className="wall-section wall-face" data-stage="5" aria-hidden="true">
      <WallCracks />
      <div className="wall-inner">
        <div className="wall-panel">
          <div className="wall-leak" aria-hidden="true" />
          <span className="wall-trigger">{label}</span>
          <p className="wall-hint">{hint}</p>
          <div className="wall-progress" aria-hidden="true">
            {Array.from({ length: 5 }, (_, index) => (
              <span key={index} data-on="true" />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function VaporPreviewHeader() {
  return (
    <header className="neo-header">
      <span className="neo-header__brand">
        {profile.wordmark}
        <span aria-hidden="true">.</span>
      </span>
      <div className="neo-header__nav">
        {navItems.map((item) => (
          <a key={item.href} href={item.href} tabIndex={-1}>
            {item.label}
          </a>
        ))}
      </div>
      <span className="back-clean">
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
      </span>
    </header>
  );
}

function WallShatter({
  rect,
  phase,
  environment,
  label,
  hint,
}: {
  rect: ShatterRect;
  phase: ShatterPhase;
  environment: StageEnvironment | null;
  label: string;
  hint: string;
}) {
  const [sceneReady, setSceneReady] = useState(false);
  const showScene = phase !== "reveal";
  const useScene = Boolean(environment?.webgl && !environment.reduceMotion);

  return (
    <div className="wall-shatter" data-phase={phase} aria-hidden="true">
      {showScene ? (
        <div
          className="wall-shatter__preview"
          style={{
            clipPath: `inset(${rect.top}px ${rect.right}px ${rect.bottom}px ${rect.left}px)`,
            visibility: useScene && !sceneReady ? "hidden" : undefined,
          }}
        >
          <div className="site wall-shatter__theme" data-act="vapor" inert>
            <VaporPreviewHeader />
            <NeoHero environment={environment} preview />
          </div>
        </div>
      ) : null}

      {showScene && useScene ? (
        <WallShatterScene
          rect={rect}
          phase={phase}
          label={label}
          hint={hint}
          onReady={() => setSceneReady(true)}
        />
      ) : null}

      {showScene && !useScene ? (
        <div
          className="wall-shatter__pieces"
          style={{
            top: rect.top,
            left: rect.left,
            width: rect.width,
            height: rect.height,
          }}
        >
          {SHATTER_PIECES.map((piece) => (
            <div
              key={piece.id}
              className="shatter-piece"
              style={
                {
                  "--ox": `${piece.ox}%`,
                  "--oy": `${piece.oy}%`,
                  "--tx": `${piece.tx}px`,
                  "--ty": `${piece.ty}px`,
                  "--tz": `${piece.tz}px`,
                  "--rx": `${piece.rx}deg`,
                  "--ry": `${piece.ry}deg`,
                  "--rz": `${piece.rz}deg`,
                  "--piece-delay": `${piece.delay}ms`,
                  "--piece-duration": `${piece.duration}ms`,
                  "--shake-x": `${piece.shakeX}px`,
                  "--shake-y": `${piece.shakeY}px`,
                  "--shake-r": `${piece.shakeR}deg`,
                  "--tremble-delay": `${piece.trembleDelay}ms`,
                } as CSSProperties
              }
            >
              <div className="shatter-piece__tremble" style={{ clipPath: piece.clip }}>
                <div className="shatter-piece__face">
                  <WallFace label={label} hint={hint} />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      <div className="wall-shatter__flash" />
    </div>
  );
}

export default function Portfolio() {
  const [act, setAct] = useState<Act>("clean");
  const [stage, setStage] = useState(0);
  const [shatter, setShatter] = useState<ShatterState | null>(null);
  const [veil, setVeil] = useState<VeilState>(null);
  const [wallStatus, setWallStatus] = useState<string>(wallCopy.status[0]);

  const environment = useStageEnvironment();
  const reduceMotion = environment?.reduceMotion ?? false;
  const shattering = shatter !== null;

  const siteRef = useRef<HTMLDivElement>(null);
  const wallButtonRef = useRef<HTMLButtonElement>(null);
  const backButtonRef = useRef<HTMLButtonElement>(null);
  const pendingFocus = useRef<FocusTarget>(null);
  const hasMounted = useRef(false);
  const prefetched = useRef(false);
  const prefetchedShatter = useRef(false);
  const timers = useRef<number[]>([]);
  const shatterAbort = useRef<AbortController | null>(null);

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
    return () => {
      shatterAbort.current?.abort();
      shatterAbort.current = null;
      document.documentElement.style.overflow = "";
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

  const playShatter = useCallback(async (rect: ShatterRect) => {
    shatterAbort.current?.abort();
    const controller = new AbortController();
    const { signal } = controller;
    const root = document.documentElement;

    shatterAbort.current = controller;
    setShatter({ rect, phase: "flight" });
    root.style.overflow = "hidden";

    try {
      await wait(SHATTER_PHASE_MS.flight, signal);
      setShatter({ rect, phase: "tremble" });
      await wait(SHATTER_PHASE_MS.tremble, signal);
      setShatter({ rect, phase: "flash" });
      await wait(SHATTER_PHASE_MS.flash, signal);
      pendingFocus.current = "vapor";
      setAct("vapor");
      setStage(0);
      setShatter({ rect, phase: "reveal" });
      await wait(SHATTER_PHASE_MS.reveal, signal);
      setShatter(null);
    } catch {
      return;
    } finally {
      if (shatterAbort.current === controller) {
        shatterAbort.current = null;
        root.style.overflow = "";
      }
    }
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

    if (
      environment?.webgl &&
      !environment.reduceMotion &&
      !prefetchedShatter.current
    ) {
      prefetchedShatter.current = true;
      void loadWallShatterScene().catch(() => {
        prefetchedShatter.current = false;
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

    const host = wallButtonRef.current?.closest<HTMLElement>(".wall-section");
    if (!host) return;

    const box = host.getBoundingClientRect();
    const viewportWidth = document.documentElement.clientWidth;
    const viewportHeight = document.documentElement.clientHeight;

    void playShatter({
      top: box.top,
      left: box.left,
      width: box.width,
      height: box.height,
      right: Math.max(viewportWidth - box.right, 0),
      bottom: Math.max(viewportHeight - box.bottom, 0),
      viewportWidth,
      viewportHeight,
    });
  };

  const handleBackToClean = () => {
    if (act !== "vapor") return;

    shatterAbort.current?.abort();
    shatterAbort.current = null;
    document.documentElement.style.overflow = "";

    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];

    pendingFocus.current = "clean";
    setAct("clean");
    setStage(0);
    setShatter(null);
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
      ) : (
        <CleanHeader />
      )}

      <main id="conteudo" className={act === "clean" ? "clean-main" : undefined}>
        {act === "clean" ? (
          <div className="clean-frame">
            <WallSection
              stage={stage}
              label={wallLabel}
              hint={wallCopy.hint}
              status={wallStatus}
              disabled={shattering}
              buttonRef={wallButtonRef}
              onPress={handleWallPress}
            />
            <CleanProfile />
            <div className="clean-hatch" aria-hidden="true" />
            <CourseSection />
            <div className="clean-hatch" aria-hidden="true" />
            <WorkSection />
            <div className="clean-hatch" aria-hidden="true" />
            <AboutSection />
            <div className="clean-hatch" aria-hidden="true" />
            <GitHubSection />
            <div className="clean-hatch" aria-hidden="true" />
            <StackSection />
            <div className="clean-hatch" aria-hidden="true" />
            <NotesSection />
            <div className="clean-hatch" aria-hidden="true" />
            <ProcessSection />
            <div className="clean-hatch" aria-hidden="true" />
            <ContactSection />
            <div className="clean-hatch" aria-hidden="true" />
          </div>
        ) : (
          <>
            <NeoHero environment={environment} />
            <WorkSection />
            <AboutSection />
            <StackSection />
            <NotesSection />
            <ProcessSection />
            <ContactSection />
          </>
        )}
      </main>

      <SiteFooter />

      {shatter ? (
        <WallShatter
          rect={shatter.rect}
          phase={shatter.phase}
          environment={environment}
          label={wallLabel}
          hint={wallCopy.hint}
        />
      ) : null}
      {veil ? <div className={`break-veil${veil === "out" ? " is-out" : ""}`} aria-hidden="true" /> : null}
    </div>
  );
}
