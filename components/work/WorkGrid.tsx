"use client";

import { useCallback, useRef, useState } from "react";

import ProjectOverlay from "@/components/work/ProjectOverlay";
import TileVideo from "@/components/work/TileVideo";
import { site } from "@/content/site";
import type { Project } from "@/lib/projects";

/**
 * The mosaic. Horizontal renders get their own full-width row so a 16:9 piece
 * reads as large as it should, while the portrait renders keep their source
 * aspect ratio inside the multi-column layout below. Titles appear on hover, on
 * focus and — on touch, where there is no hover — always.
 */
export default function WorkGrid({ projects }: { projects: Project[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const opener = useRef<HTMLButtonElement | null>(null);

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

  if (!projects.length) return null;

  const numbered = projects.map((project, index) => ({ project, index }));
  const landscape = numbered.filter(({ project }) => project.aspect >= 1.4);
  const portraits = numbered.filter(({ project }) => project.aspect < 1.4);

  const tile = (project: Project, index: number) => (
    <button
      type="button"
      onClick={(event) => {
        opener.current = event.currentTarget;
        setOpenIndex(index);
      }}
      className="project-tile"
      style={{ aspectRatio: `${project.width} / ${project.height}` }}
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
  );

  return (
    <section id="work" aria-label={site.work.ariaLabel} className="relative bg-void pt-8 pb-20 sm:pt-10 sm:pb-28">
      <div className="px-(--tile-gap)">
        {landscape.length ? (
          <ul className="mb-2 flex flex-col gap-2 sm:mb-(--tile-gap) sm:gap-(--tile-gap)">
            {landscape.map(({ project, index }) => (
              <li key={project.slug}>{tile(project, index)}</li>
            ))}
          </ul>
        ) : null}

        {portraits.length ? (
          <ul className="columns-2 gap-2 sm:gap-(--tile-gap) lg:columns-3">
            {portraits.map(({ project, index }) => (
              <li key={project.slug} className="mb-2 break-inside-avoid sm:mb-(--tile-gap)">
                {tile(project, index)}
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      {openIndex !== null ? (
        <ProjectOverlay projects={projects} index={openIndex} onStep={step} onClose={close} />
      ) : null}
    </section>
  );
}
