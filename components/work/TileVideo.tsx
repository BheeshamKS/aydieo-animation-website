"use client";

import { useEffect, useRef, useState } from "react";

import type { Project } from "@/lib/projects";

/**
 * A muted, silent, looping tile that only loads and plays while it is near the
 * viewport. Visitors who prefer reduced motion or Save-Data keep the poster.
 */
export default function TileVideo({ project, index }: { project: Project; index: number }) {
  const wrapper = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const node = wrapper.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    // No pre-roll margin: tiles load when they actually enter the viewport, so the
    // first screen stays as light as possible.
    const observer = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), {
      threshold: 0.01,
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const node = video.current;
    if (!node) return;

    if (!near) {
      node.pause();
      return;
    }

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const connection = (
      navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }
    ).connection;
    const saveData = Boolean(connection?.saveData) || /(^|-)2g$/.test(connection?.effectiveType ?? "");
    if (reduce || saveData) {
      node.pause();
      return;
    }

    if (!node.getAttribute("src")) node.src = project.tile.src;
    const playback = node.play();
    if (playback) playback.catch(() => undefined);
  }, [near, project.tile.src]);

  return (
    <div ref={wrapper} className="absolute inset-0">
      <img
        src={project.poster.src}
        alt=""
        width={project.poster.width}
        height={project.poster.height}
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover"
      />

      <video
        ref={video}
        poster={project.poster.src}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
        disablePictureInPicture
        disableRemotePlayback
        onCanPlay={() => setReady(true)}
        onLoadedData={() => setReady(true)}
        className={[
          "absolute inset-0 h-full w-full object-cover transition-opacity duration-700",
          ready ? "opacity-100" : "opacity-0",
        ].join(" ")}
      />

      <span className="micro absolute left-3 top-2.5 z-10 text-ink/65 mix-blend-difference">
        {String(index + 1).padStart(2, "0")}
      </span>
    </div>
  );
}
