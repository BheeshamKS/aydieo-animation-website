"use client";

import { useCallback, useRef, useState } from "react";

import ProjectOverlay from "@/components/work/ProjectOverlay";
import TileVideo from "@/components/work/TileVideo";
import { site } from "@/content/site";
import type { Project } from "@/lib/projects";

/**
 * The mosaic. Tiles keep their source aspect ratio inside a multi-column layout,
 * so portrait renders stay uncropped while the gutters stay tight. Titles appear
 * on hover, on focus and — on touch, where there is no hover — always.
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

  return (
    <section id="work" aria-label={site.work.ariaLabel} className="relative bg-void pt-8 pb-20 sm:pt-10 sm:pb-28">
      <div className="px-(--tile-gap)">
        <ul className="columns-2 gap-2 sm:columns-2 sm:gap-(--tile-gap) lg:columns-3">
          {projects.map((project, index) => (
            <li key={project.slug} className="mb-2 break-inside-avoid sm:mb-(--tile-gap)">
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
