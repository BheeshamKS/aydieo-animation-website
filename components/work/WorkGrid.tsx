"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import ProjectOverlay from "@/components/work/ProjectOverlay";
import TileVideo from "@/components/work/TileVideo";
import { site } from "@/content/site";
import type { Project } from "@/lib/projects";

/**
 * The mosaic packs like a puzzle instead of sitting in rows: the columns only
 * decide how wide a tile is. A portrait clip takes one column, a landscape clip
 * two, and every clip keeps its own aspect ratio. Each tile rises into the
 * first free spot above it, so the field has no holes, one gap everywhere, and a
 * bottom edge that can be a little uneven. Phones get two columns, where a
 * landscape clip spans both.
 */
const LANDSCAPE_MIN_ASPECT = 1.2;
const LANDSCAPE_SPAN = 2;
const DESKTOP_COLUMNS = 4;
const PHONE_COLUMNS = 2;
const DESKTOP_MIN_WIDTH = 900;
const GAP_FALLBACK = 10;
const EPSILON = 0.5;

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

type Box = { width: number; gap: number; columns: number };

type Placement = {
  project: Project;
  index: number;
  x: number;
  y: number;
  width: number;
  height: number;
};

/** The lowest edge of the columns a tile would sit on. */
function bottomOf(tops: number[], start: number, span: number) {
  let bottom = tops[start];
  for (let column = start + 1; column < start + span; column += 1) {
    if (tops[column] > bottom) bottom = tops[column];
  }
  return bottom;
}

function pack(projects: Project[], { width: fieldWidth, gap, columns }: Box) {
  const columnWidth = (fieldWidth - gap * (columns - 1)) / columns;
  const tops = Array.from({ length: columns }, () => 0);
  const placements: Placement[] = [];

  projects.forEach((project, index) => {
    // A square clip is not a landscape one: it stays a single column and keeps
    // its square shape.
    const landscape = project.aspect > LANDSCAPE_MIN_ASPECT;
    const span = landscape ? Math.min(LANDSCAPE_SPAN, columns) : 1;
    const tileWidth = columnWidth * span + gap * (span - 1);
    const tileHeight = tileWidth / project.aspect;

    // The free spot that reaches highest, leftmost on a tie.
    let column = 0;
    for (let candidate = 1; candidate + span <= columns; candidate += 1) {
      if (bottomOf(tops, candidate, span) < bottomOf(tops, column, span) - EPSILON) {
        column = candidate;
      }
    }

    const y = bottomOf(tops, column, span);
    for (let slot = column; slot < column + span; slot += 1) {
      tops[slot] = y + tileHeight + gap;
    }

    placements.push({ project, index, x: column * (columnWidth + gap), y, width: tileWidth, height: tileHeight });
  });

  // The last gap belongs below the field, not inside it.
  return { placements, height: Math.max(0, Math.max(...tops, 0) - gap) };
}

export default function WorkGrid({ projects }: { projects: Project[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const field = useRef<HTMLUListElement | null>(null);
  const [box, setBox] = useState<Box | null>(null);

  const close = useCallback(() => {
    setOpenIndex(null);
    window.requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }));
  }, []);

  const step = useCallback(
    (direction: 1 | -1) => {
      setOpenIndex((current) => {
        if (current === null) return current;
        return (current + direction + projects.length) % projects.length;
      });
    },
    [projects.length],
  );

  useEffect(() => {
    const node = field.current;
    if (!node) return;

    const measure = () => {
      const width = node.clientWidth;
      const gap =
        Number.parseFloat(getComputedStyle(node).getPropertyValue("--tile-gap")) || GAP_FALLBACK;
      const columns = width >= DESKTOP_MIN_WIDTH ? DESKTOP_COLUMNS : PHONE_COLUMNS;
      setBox((current) =>
        current && current.width === width && current.gap === gap && current.columns === columns
          ? current
          : { width, gap, columns },
      );
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const layout = useMemo(() => (box ? pack(projects, box) : null), [projects, box]);

  /**
   * The field has no height until the first measurement lands, so every reveal
   * below it cached its trigger positions against a page that is ~1800px too
   * short — they fire early and reverse before the real section is on screen.
   * Recalculate once the packed height is actually in the DOM (and on every
   * later re-pack), so nothing below the grid can stay hidden.
   */
  useLayoutEffect(() => {
    if (!layout) return;
    ScrollTrigger.refresh();
  }, [layout]);

  if (!projects.length) return null;

  // Before the first measurement the tiles hold their place in the document but
  // stay invisible, so nothing is ever painted in the wrong spot.
  const placements: Placement[] =
    layout?.placements ??
    projects.map((project, index) => ({ project, index, x: 0, y: 0, width: 0, height: 0 }));
  const measured = Boolean(layout);

  return (
    <section id="work" aria-label={site.work.ariaLabel} className="relative bg-void pt-8 pb-20 sm:pt-10 sm:pb-28">
      <div className="px-(--work-gutter)">
        <ul ref={field} className="mosaic-field" style={layout ? { height: layout.height } : undefined}>
          {placements.map(({ project, index, x, y, width, height }) => (
            <li
              key={project.slug}
              className="mosaic-tile"
              style={{
                width: width || undefined,
                height: height || undefined,
                transform: `translate3d(${x}px, ${y}px, 0)`,
                ...(measured ? null : { visibility: "hidden" }),
              }}
            >
              <button
                type="button"
                onClick={(event) => {
                  opener.current = event.currentTarget;
                  setOpenIndex(index);
                }}
                className="project-tile h-full"
              >
                <TileVideo project={project} index={index} />
                <span className="tile-caption">
                  <span className="display-sm truncate text-[0.68rem] text-ink sm:text-[1.05rem]">{project.title}</span>
                  <span
                    aria-hidden
                    className="hidden size-8 shrink-0 items-center justify-center rounded-full border border-ink/25 text-ink/80 sm:flex"
                  >
                    <svg viewBox="0 0 24 24" className="size-3" fill="currentColor">
                      <path d="M8 5.2v13.6L19 12 8 5.2Z" />
                    </svg>
                  </span>
                </span>
                <span className="sr-only">{site.work.openLabel}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {openIndex !== null ? (
        <ProjectOverlay projects={projects} index={openIndex} onStep={step} onClose={close} />
      ) : null}
    </section>
  );
}
