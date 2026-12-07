"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import NeonBackdrop from "@/components/NeonBackdrop";
import { site } from "@/content/site";
import type { InstagramPost } from "@/lib/instagram";

type Props = {
  posts: InstagramPost[];
  profileUrl: string;
};

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      className="size-4"
      aria-hidden
    >
      <path
        d={direction === "left" ? "M14.5 5.5 8 12l6.5 6.5" : "M9.5 5.5 16 12l-6.5 6.5"}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function InstagramSection({ posts, profileUrl }: Props) {
  const track = useRef<HTMLUListElement | null>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  /** Keep the arrow buttons in step with however the row was moved. */
  const syncEdges = useCallback(() => {
    const node = track.current;
    if (!node) return;
    const max = node.scrollWidth - node.clientWidth;
    setAtStart(node.scrollLeft <= 2);
    setAtEnd(node.scrollLeft >= max - 2);
  }, []);

  useEffect(() => {
    syncEdges();
    window.addEventListener("resize", syncEdges);
    return () => window.removeEventListener("resize", syncEdges);
  }, [syncEdges, posts.length]);

  /** Move by exactly one post plus one gap, so nothing lands half-cut. */
  const step = useCallback((direction: 1 | -1) => {
    const node = track.current;
    if (!node) return;
    const first = node.querySelector<HTMLElement>("[data-ig-item]");
    const gap = Number.parseFloat(getComputedStyle(node).columnGap) || 0;
    const distance = (first?.offsetWidth ?? node.clientWidth / 3) + gap;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    node.scrollBy({ left: distance * direction, behavior: reduce ? "auto" : "smooth" });
  }, []);

  const onKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLUListElement>) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        step(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        step(-1);
      }
    },
    [step],
  );

  return (
    <section aria-labelledby="instagram-label" className="relative isolate py-20 sm:py-24">
      <NeonBackdrop tone="teal" />

      <div className="shell flex flex-wrap items-end justify-between gap-4">
        <h2 id="instagram-label" className="display-md text-ink">
          {/* No account yet: the label stays visible but is not a link. */}
          {profileUrl ? (
            <a
              href={profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="link-underline transition-colors duration-300 hover:text-brass"
            >
              {site.instagram.label}
            </a>
          ) : (
            site.instagram.label
          )}
        </h2>

        {posts.length ? (
          <div className="flex items-center gap-4">
            <p aria-hidden className="text-[0.72rem] font-medium tracking-[0.14em] text-muted">
              {String(posts.length).padStart(2, "0")}
            </p>
            <div className="hidden items-center gap-2 sm:flex">
              <button
                type="button"
                aria-label="Previous posts"
                onClick={() => step(-1)}
                disabled={atStart}
                className="ig-arrow"
              >
                <Chevron direction="left" />
              </button>
              <button
                type="button"
                aria-label="Next posts"
                onClick={() => step(1)}
                disabled={atEnd}
                className="ig-arrow"
              >
                <Chevron direction="right" />
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {posts.length ? (
        <div className="shell mt-8 sm:mt-10">
          <ul
            ref={track}
            tabIndex={0}
            aria-label={`${site.instagram.label} posts`}
            onScroll={syncEdges}
            onKeyDown={onKeyDown}
            className="ig-track"
          >
            {posts.map((post) => (
              <li key={post.slug} data-ig-item className="ig-item">
                <a
                  href={post.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative block aspect-square overflow-hidden bg-panel"
                  aria-label={`${post.label} — Instagram`}
                >
                  <img
                    src={post.image}
                    alt={post.label}
                    width={post.width}
                    height={post.height}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                  />
                  <span
                    aria-hidden
                    className="absolute inset-0 bg-brass/0 transition-colors duration-500 group-hover:bg-brass/10"
                  />
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
