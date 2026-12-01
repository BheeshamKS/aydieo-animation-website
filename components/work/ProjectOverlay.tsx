"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type { Project } from "@/lib/projects";
import { startScroll, stopScroll } from "@/components/SmoothScroll";

type Props = {
  projects: Project[];
  index: number;
  onStep: (direction: 1 | -1) => void;
  onClose: () => void;
};

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const total = Math.floor(seconds);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

const PlayIcon = () => (
  <svg viewBox="0 0 24 24" className="size-4" aria-hidden fill="currentColor">
    <path d="M8 5.2v13.6L19 12 8 5.2Z" />
  </svg>
);

const PauseIcon = () => (
  <svg viewBox="0 0 24 24" className="size-4" aria-hidden fill="currentColor">
    <path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z" />
  </svg>
);

const CloseIcon = () => (
  <svg viewBox="0 0 24 24" className="size-5" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.4">
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

const ArrowIcon = ({ direction }: { direction: "prev" | "next" }) => (
  <svg
    viewBox="0 0 24 24"
    className={`size-5 ${direction === "next" ? "" : "rotate-180"}`}
    aria-hidden
    fill="none"
    stroke="currentColor"
    strokeWidth="1.4"
  >
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

const ExpandIcon = () => (
  <svg viewBox="0 0 24 24" className="size-4" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M9 4H4v5M15 4h5v5M15 20h5v-5M9 20H4v-5" />
  </svg>
);

/**
 * Full-screen project player. No audio controls by design: every file is silent.
 * Esc closes, arrows step through projects, Tab is trapped, focus returns on close.
 */
export default function ProjectOverlay({ projects, index, onStep, onClose }: Props) {
  const project = projects[index];
  const dialog = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const [playing, setPlaying] = useState(false);
  const [duration, setDuration] = useState(project?.duration ?? 0);
  const [current, setCurrent] = useState(0);
  const [shownSlug, setShownSlug] = useState(project?.slug);

  // Stepping to another project resets the player. Adjusting during render keeps
  // that out of an effect and avoids a frame of the previous clip's timing.
  if (project && shownSlug !== project.slug) {
    setShownSlug(project.slug);
    setCurrent(0);
    setPlaying(false);
    setDuration(project.duration);
  }

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    stopScroll();
    closeButton.current?.focus();

    const node = dialog.current;
    const focusable = () =>
      Array.from(
        node?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      ).filter((element) => element.offsetParent !== null);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        onStep(1);
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        onStep(-1);
        return;
      }
      if (event.key === "Tab") {
        const items = focusable();
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        } else if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        }
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      startScroll();
      previous?.focus?.({ preventScroll: true });
    };
  }, [onClose, onStep]);

  // Autoplay politely: muted and inline, and never for reduced-motion visitors.
  useEffect(() => {
    const node = video.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const playback = node.play();
    if (playback) playback.catch(() => undefined);
  }, [project?.slug]);

  const toggle = useCallback(() => {
    const node = video.current;
    if (!node) return;
    if (node.paused) {
      const playback = node.play();
      if (playback) playback.catch(() => undefined);
    } else {
      node.pause();
    }
  }, []);

  const seek = (value: number) => {
    const node = video.current;
    if (!node || !Number.isFinite(node.duration)) return;
    node.currentTime = (value / 1000) * node.duration;
    setCurrent(node.currentTime);
  };

  const toggleFullscreen = () => {
    const node = dialog.current;
    if (!node) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else if (node.requestFullscreen) {
      void node.requestFullscreen().catch(() => undefined);
    }
  };

  if (!project) return null;

  return (
    <div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} — project player`}
      className="fixed inset-0 z-[100] flex flex-col bg-void/97 backdrop-blur-sm"
    >
      <div className="shell flex items-center justify-between gap-4 py-4">
        <div className="flex min-w-0 items-baseline gap-3">
          <span className="micro shrink-0 text-brass">
            {String(index + 1).padStart(2, "0")}/{String(projects.length).padStart(2, "0")}
          </span>
          <h2 className="display-sm truncate text-ink">{project.title}</h2>
        </div>
        <button
          ref={closeButton}
          type="button"
          onClick={onClose}
          className="inline-flex size-10 shrink-0 items-center justify-center border border-line text-ink transition-colors hover:border-brass hover:text-brass"
          aria-label="Close project"
        >
          <CloseIcon />
        </button>
      </div>

      <div className="relative flex flex-1 items-center justify-center overflow-hidden px-2 sm:px-6">
        <button
          type="button"
          onClick={() => onStep(-1)}
          aria-label="Previous project"
          className="absolute left-1 z-10 hidden size-11 items-center justify-center border border-line bg-void/70 text-ink transition-colors hover:border-brass hover:text-brass sm:left-4 sm:inline-flex"
        >
          <ArrowIcon direction="prev" />
        </button>

        <video
          key={project.slug}
          ref={video}
          src={project.full.src}
          poster={project.poster.src}
          muted
          loop
          playsInline
          preload="auto"
          aria-label={`${project.title} — silent animation`}
          disablePictureInPicture
          disableRemotePlayback
          onClick={toggle}
          onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onTimeUpdate={(event) => setCurrent(event.currentTarget.currentTime)}
          className="max-h-full max-w-full object-contain"
        />

        <button
          type="button"
          onClick={() => onStep(1)}
          aria-label="Next project"
          className="absolute right-1 z-10 hidden size-11 items-center justify-center border border-line bg-void/70 text-ink transition-colors hover:border-brass hover:text-brass sm:right-4 sm:inline-flex"
        >
          <ArrowIcon direction="next" />
        </button>
      </div>

      <div className="shell flex flex-col gap-3 py-4 sm:py-5">
        <div className="flex items-center gap-3 sm:gap-5">
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? "Pause" : "Play"}
            className="inline-flex size-10 shrink-0 items-center justify-center border border-line text-ink transition-colors hover:border-brass hover:text-brass"
          >
            {playing ? <PauseIcon /> : <PlayIcon />}
          </button>

          <span className="micro shrink-0 tabular-nums text-muted">
            {formatTime(current)} / {formatTime(duration)}
          </span>

          <label className="sr-only" htmlFor="project-seek">
            Seek
          </label>
          <input
            id="project-seek"
            type="range"
            min={0}
            max={1000}
            step={1}
            value={duration ? Math.min(1000, Math.round((current / duration) * 1000)) : 0}
            onChange={(event) => seek(Number(event.target.value))}
            className="scrub flex-1"
            aria-valuetext={`${formatTime(current)} of ${formatTime(duration)}`}
          />

          <div className="flex items-center gap-2 sm:hidden">
            <button
              type="button"
              onClick={() => onStep(-1)}
              aria-label="Previous project"
              className="inline-flex size-10 items-center justify-center border border-line text-ink"
            >
              <ArrowIcon direction="prev" />
            </button>
            <button
              type="button"
              onClick={() => onStep(1)}
              aria-label="Next project"
              className="inline-flex size-10 items-center justify-center border border-line text-ink"
            >
              <ArrowIcon direction="next" />
            </button>
          </div>

          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label="Toggle full screen"
            className="hidden size-10 shrink-0 items-center justify-center border border-line text-ink transition-colors hover:border-brass hover:text-brass sm:inline-flex"
          >
            <ExpandIcon />
          </button>
        </div>
      </div>
    </div>
  );
}
