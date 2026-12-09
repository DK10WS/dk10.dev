import { useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import type { SiteContent } from "../lib/parse-site";

const LEVEL_CHARS = ["·", "░", "▒", "▓", "█"] as const;

const DATE_FORMAT = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  year: "numeric",
});

type ActivityData = SiteContent["activity"];

type Cell = {
  count: number;
  level: number;
  date: Date;
  iso: string;
};

type ActivityGrid = {
  cells: Cell[];
  total: number;
  todayIndex: number;
};

function hash(n: number): number {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function isoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function levelFor(count: number): number {
  if (count <= 0) return 0;
  if (count <= 3) return 1;
  if (count <= 8) return 2;
  if (count <= 16) return 3;
  return 4;
}

function buildGrid(weeks: number): ActivityGrid {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const start = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() - ((weeks - 1) * 7 + today.getDay()),
  );

  const cells: Cell[] = [];
  let total = 0;

  for (let i = 0; i < weeks * 7; i++) {
    const date = new Date(
      start.getFullYear(),
      start.getMonth(),
      start.getDate() + i,
    );
    let count = 0;

    if (date <= today) {
      const week = Math.floor(i / 7);
      const weekday = date.getDay();
      const seed = hash(i + 11);
      const wave = 0.5 + 0.5 * Math.sin(week * 0.55 + 1.2);
      const active = seed > 0.58 - wave * 0.16;

      if (active) {
        count = Math.floor(
          Math.pow(hash(i * 5.13 + 3), 2.4) * (18 + wave * 22),
        );
      }

      if (weekday === 0 || weekday === 6) count = Math.floor(count * 0.35);
      if (i > weeks * 7 - 60) count = Math.floor(count * 1.35);
    }

    if (i === (weeks - 1) * 7 + today.getDay()) count = 0;

    const level = levelFor(count);
    cells.push({ count, level, date, iso: isoDate(date) });
    total += count;
  }

  return {
    cells,
    total,
    todayIndex: Math.min((weeks - 1) * 7 + today.getDay(), cells.length - 1),
  };
}

function describe(cell: Cell | undefined): string {
  if (!cell) return "> loading activity…";

  const label =
    cell.count === 0
      ? "no contributions"
      : `${cell.count.toLocaleString("en-US")} ${
          cell.count === 1 ? "contribution" : "contributions"
        }`;

  return `> ${label} on ${DATE_FORMAT.format(cell.date)}`;
}

type ActivityProps = {
  heading: string;
  activity: ActivityData;
};

export function Activity({ heading, activity }: ActivityProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  const { cells, total, todayIndex } = useMemo(
    () => buildGrid(activity.weeks),
    [activity.weeks],
  );
  const [activeIndex, setActiveIndex] = useState(todayIndex);

  useEffect(() => {
    setActiveIndex(todayIndex);
  }, [todayIndex]);

  const activeCell = cells[activeIndex];
  const status = describe(activeCell);

  function moveActive(next: number) {
    const clamped = Math.max(0, Math.min(cells.length - 1, next));
    setActiveIndex(clamped);

    window.requestAnimationFrame(() => {
      const grid = gridRef.current;
      const scroller = grid?.parentElement;
      const cell = grid?.querySelector<HTMLElement>(
        `[data-index="${clamped}"]`,
      );
      if (!grid || !scroller || !cell) return;

      const cellRect = cell.getBoundingClientRect();
      const scrollerRect = scroller.getBoundingClientRect();
      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      scroller.scrollTo({
        left:
          scroller.scrollLeft +
          cellRect.left -
          scrollerRect.left -
          (scroller.clientWidth - cellRect.width) / 2,
        behavior: reduceMotion ? "auto" : "smooth",
      });
    });
  }

  function onPointerOver(event: PointerEvent<HTMLDivElement>) {
    const cell = (event.target as HTMLElement).closest<HTMLElement>(
      "[data-index]",
    );
    if (!cell) return;
    setActiveIndex(Number(cell.dataset.index));
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    let next = activeIndex;

    switch (event.key) {
      case "ArrowLeft":
        next -= 7;
        break;
      case "ArrowRight":
        next += 7;
        break;
      case "ArrowUp":
        next -= 1;
        break;
      case "ArrowDown":
        next += 1;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = cells.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    moveActive(next);
  }

  return (
    <section className="section" id="activity" aria-labelledby="activity-title">
      <h2 className="heading" id="activity-title">
        {heading}
      </h2>

      <div className="activity reveal">
        <p className="activity-lead">
          <span>{total.toLocaleString("en-US")}</span> {activity.lead}
        </p>

        <div className="contrib-scroll">
          <div
            className="contrib-grid"
            ref={gridRef}
            tabIndex={0}
            role="group"
            aria-label={`Contribution activity for the last ${activity.weeks} weeks. Use the arrow keys to inspect a day.`}
            style={{
              gridTemplateColumns: `repeat(${activity.weeks}, minmax(0, 1fr))`,
            }}
            onPointerOver={onPointerOver}
            onPointerLeave={() => setActiveIndex(todayIndex)}
            onBlur={() => setActiveIndex(todayIndex)}
            onKeyDown={onKeyDown}
          >
            {cells.map((cell, index) => (
              <span
                className="contrib-cell"
                key={cell.iso}
                data-level={cell.level}
                data-count={cell.count}
                data-date={cell.iso}
                data-index={index}
                data-active={index === activeIndex ? "true" : undefined}
                aria-hidden="true"
              >
                {LEVEL_CHARS[cell.level] ?? "·"}
              </span>
            ))}
          </div>
        </div>

        <p className="activity-status" aria-live="polite">
          {status}
        </p>
        <p className="activity-hint">
          hover the chart, or focus it and use the arrow keys
        </p>

        <div className="activity-footer">
          <p className="legend" aria-hidden="true">
            <span>less</span>
            {LEVEL_CHARS.map((character, level) => (
              <span className="legend-cell" data-level={level} key={level}>
                {character}
              </span>
            ))}
            <span>more</span>
          </p>
          <a
            className="text-link"
            href={activity.github}
            target="_blank"
            rel="noopener noreferrer"
          >
            [ {activity.handle} ↗ ]
          </a>
        </div>
      </div>
    </section>
  );
}
