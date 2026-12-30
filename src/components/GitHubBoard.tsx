"use client";

import {
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";

type ContributionLevel = 0 | 1 | 2 | 3 | 4;

type ContributionDay = {
  date: string;
  count: number;
  level: ContributionLevel;
};

type LoadState =
  | { status: "loading" }
  | { status: "ready"; days: ContributionDay[]; total: number }
  | { status: "error" };

type GitHubContributionsResponse = {
  total?: { lastYear?: number };
  contributions?: Array<{
    date?: string;
    count?: number;
    level?: number;
  }>;
};

type Board = {
  weeks: Array<Array<ContributionDay | null>>;
  monthLabels: Array<string | null>;
  total: number;
};

const CACHE_TTL = 10 * 60 * 1000;
const SKELETON_WEEKS = 53;
const WEEKDAY_LABELS = ["", "Seg", "", "Qua", "", "Sex", ""] as const;

const monthFormatter = new Intl.DateTimeFormat("pt-BR", {
  month: "short",
  timeZone: "UTC",
});

const fullDateFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

function parseDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

function formatMonthLabel(date: string) {
  return monthFormatter.format(parseDate(date)).replace(/\W+$/u, "");
}

function formatFullDate(date: string) {
  return fullDateFormatter.format(parseDate(date));
}

function formatCount(count: number) {
  return count === 1 ? "1 contribuição" : `${count} contribuições`;
}

function toContributionDay(
  raw: NonNullable<GitHubContributionsResponse["contributions"]>[number],
): ContributionDay | null {
  if (typeof raw.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(raw.date)) {
    return null;
  }

  const parsed = parseDate(raw.date);
  if (Number.isNaN(parsed.getTime())) return null;

  const count = Number.isFinite(raw.count) ? Math.max(0, Math.round(raw.count ?? 0)) : 0;
  const rawLevel = Number.isFinite(raw.level) ? Math.round(raw.level ?? 0) : 0;
  const level = Math.min(4, Math.max(0, rawLevel)) as ContributionLevel;

  return { date: raw.date, count, level };
}

function buildBoard(days: ContributionDay[], total: number): Board {
  const leading = parseDate(days[0].date).getUTCDay();
  const cells: Array<ContributionDay | null> = [
    ...Array.from({ length: leading }, () => null),
    ...days,
  ];

  const weeks: Array<Array<ContributionDay | null>> = [];
  for (let index = 0; index < cells.length; index += 7) {
    const week = cells.slice(index, index + 7);
    while (week.length < 7) week.push(null);
    weeks.push(week);
  }

  const monthLabels: Array<string | null> = weeks.map(() => null);
  let lastLabelWeek = -3;

  weeks.forEach((week, weekIndex) => {
    const firstOfMonth = week.find((day) => day && parseDate(day.date).getUTCDate() === 1);
    if (!firstOfMonth || weekIndex - lastLabelWeek < 3) return;
    monthLabels[weekIndex] = formatMonthLabel(firstOfMonth.date);
    lastLabelWeek = weekIndex;
  });

  const firstLabelWeek = monthLabels.findIndex((label) => label !== null);
  if (firstLabelWeek > 3) {
    monthLabels[0] = formatMonthLabel(days[0].date);
  }

  return { weeks, monthLabels, total };
}

function cacheKey(username: string) {
  return `github-contributions:${username}`;
}

function readCache(username: string): { days: ContributionDay[]; total: number } | null {
  try {
    const raw = window.sessionStorage.getItem(cacheKey(username));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      at?: number;
      days?: ContributionDay[];
      total?: number;
    };
    if (!parsed.at || !Array.isArray(parsed.days) || typeof parsed.total !== "number") {
      return null;
    }
    if (Date.now() - parsed.at > CACHE_TTL) return null;
    return { days: parsed.days, total: parsed.total };
  } catch {
    return null;
  }
}

function writeCache(username: string, days: ContributionDay[], total: number) {
  try {
    window.sessionStorage.setItem(
      cacheKey(username),
      JSON.stringify({ at: Date.now(), days, total }),
    );
  } catch {
    // Storage can be unavailable in private browsing; the fetch still works.
  }
}

export default function GitHubBoard({
  username,
  profileHref,
}: {
  username: string;
  profileHref: string;
}) {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [active, setActive] = useState<{ date: string; count: number } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    let activeRequest = true;

    if (attempt === 0) {
      const cached = readCache(username);
      if (cached) {
        const cacheTimer = window.setTimeout(() => {
          if (activeRequest) {
            setState({ status: "ready", days: cached.days, total: cached.total });
          }
        }, 0);
        return () => {
          activeRequest = false;
          controller.abort();
          window.clearTimeout(cacheTimer);
        };
      }
    }

    const url = `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(
      username,
    )}?y=last`;

    const timeoutId = window.setTimeout(() => controller.abort(), 9000);

    fetch(url, {
      headers: {
        Accept: "application/json",
      },
      signal: controller.signal,
      cache: "no-store",
    })
      .then((response) => {
        if (!response.ok) throw new Error(`GitHub contributions responded ${response.status}`);
        return response.json() as Promise<GitHubContributionsResponse>;
      })
      .then((data) => {
        const days = (data.contributions ?? [])
          .map(toContributionDay)
          .filter((day): day is ContributionDay => day !== null)
          .sort((a, b) => a.date.localeCompare(b.date));
        const apiTotal = data.total?.lastYear;
        const total =
          typeof apiTotal === "number" && Number.isFinite(apiTotal)
            ? Math.max(0, Math.round(apiTotal))
            : days.reduce((sum, day) => sum + day.count, 0);

        if (!activeRequest) return;
        writeCache(username, days, total);
        setState({ status: "ready", days, total });
      })
      .catch(() => {
        if (!activeRequest) return;
        setState({ status: "error" });
      })
      .finally(() => {
        window.clearTimeout(timeoutId);
      });

    return () => {
      activeRequest = false;
      controller.abort();
      window.clearTimeout(timeoutId);
    };
  }, [attempt, username]);

  const board = useMemo(() => {
    if (state.status !== "ready" || state.days.length === 0) return null;
    return buildBoard(state.days, state.total);
  }, [state]);

  const statusMessage =
    state.status === "loading"
      ? "Carregando contribuições públicas do GitHub."
      : state.status === "error"
        ? "Não foi possível carregar as contribuições públicas agora."
        : state.days.length === 0
          ? "Nenhuma contribuição pública encontrada no último ano."
          : `${formatCount(state.total)} públicas no último ano carregadas.`;

  const handlePointerOver = (event: PointerEvent<HTMLDivElement>) => {
    const target = (event.target as HTMLElement).closest<HTMLElement>("[data-date]");
    const date = target?.dataset.date;
    if (!target || !date) return;

    const count = Number(target.dataset.count ?? "0");
    setActive((current) =>
      current?.date === date && current.count === count ? current : { date, count },
    );
  };

  const summary =
    state.status === "ready" && board
      ? `Mapa de ${formatCount(board.total)} públicas de @${username} no último ano, entre ${formatFullDate(
          state.days[0].date,
        )} e ${formatFullDate(state.days[state.days.length - 1].date)}.`
      : "";

  return (
    <div className="board">
      <p className="sr-only" role="status" aria-live="polite">
        {statusMessage}
      </p>

      {state.status === "loading" ? (
        <div className="board-skeleton" aria-hidden="true">
          <span className="board-skeleton__bar" />
          <div className="board-skeleton__cells">
            {Array.from({ length: SKELETON_WEEKS * 7 }, (_, index) => (
              <span className="board-skeleton__cell" key={index} />
            ))}
          </div>
        </div>
      ) : null}

      {state.status === "error" ? (
        <div className="commits-state">
          <p>
            Não foi possível carregar as contribuições públicas agora. A atividade continua
            disponível direto no GitHub.
          </p>
          <div className="commits-state__actions">
            <button
              type="button"
              className="commits-button"
              onClick={() => {
                setState({ status: "loading" });
                setAttempt((value) => value + 1);
              }}
            >
              Tentar novamente
            </button>
            <a
              className="commits-link"
              href={profileHref}
              target="_blank"
              rel="noopener noreferrer"
            >
              Abrir perfil no GitHub
              <span className="sr-only"> (abre em nova aba)</span>
            </a>
          </div>
        </div>
      ) : null}

      {state.status === "ready" && state.days.length === 0 ? (
        <div className="commits-state">
          <p>Nenhuma contribuição pública encontrada no último ano.</p>
          <a
            className="commits-link"
            href={profileHref}
            target="_blank"
            rel="noopener noreferrer"
          >
            Abrir perfil no GitHub
            <span className="sr-only"> (abre em nova aba)</span>
          </a>
        </div>
      ) : null}

      {state.status === "ready" && board ? (
        <>
          <div className="board__scroll">
            <div
              className="board__grid"
              style={{ "--weeks": board.weeks.length } as CSSProperties}
            >
              <div className="board__corner" aria-hidden="true" />
              <div className="board__months" aria-hidden="true">
                {board.weeks.map((_, index) => (
                  <span className="board__month" key={index}>
                    {board.monthLabels[index] ?? ""}
                  </span>
                ))}
              </div>
              <div className="board__weekdays" aria-hidden="true">
                {WEEKDAY_LABELS.map((label, index) => (
                  <span key={index}>{label}</span>
                ))}
              </div>
              <div
                className="board__cells"
                role="img"
                aria-label={summary}
                onPointerOver={handlePointerOver}
                onPointerLeave={() => setActive(null)}
              >
                {board.weeks.flatMap((week, weekIndex) =>
                  week.map((day, dayIndex) =>
                    day ? (
                      <span
                        key={day.date}
                        className="board__cell"
                        data-level={day.level}
                        data-date={day.date}
                        data-count={day.count}
                        title={`${formatCount(day.count)} em ${formatFullDate(day.date)}`}
                      />
                    ) : (
                      <span
                        key={`${weekIndex}-${dayIndex}`}
                        className="board__cell board__cell--empty"
                      />
                    ),
                  ),
                )}
              </div>
            </div>
          </div>
          <div className="board__foot">
            <div className="board__meta">
              <span className="board__readout">
                {active
                  ? `${formatCount(active.count)} em ${formatFullDate(active.date)}`
                  : `${formatCount(board.total)} no último ano`}
              </span>
              <span className="board__legend" aria-hidden="true">
                Menos
                <span className="board__swatches">
                  {([0, 1, 2, 3, 4] as ContributionLevel[]).map((level) => (
                    <span className="board__cell" data-level={level} key={level} />
                  ))}
                </span>
                Mais
              </span>
            </div>
            <a
              className="commits-link"
              href={profileHref}
              target="_blank"
              rel="noopener noreferrer"
            >
              Ver perfil no GitHub
              <span className="sr-only"> (abre em nova aba)</span>
            </a>
          </div>
        </>
      ) : null}
    </div>
  );
}
