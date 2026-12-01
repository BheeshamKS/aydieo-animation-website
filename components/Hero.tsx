"use client";

import { useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";

import { site } from "@/content/site";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP);
}

type Props = {
  poster: string;
  desktopSrc: string;
  mobileSrc: string;
};

export default function Hero({ poster, desktopSrc, mobileSrc }: Props) {
  const scope = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);

  /**
   * The poster is the first paint and the LCP. The video is attached after
   * mount, never eagerly, and is skipped entirely for reduced motion and
   * Save-Data visitors.
   */
  useEffect(() => {
    const node = video.current;
    if (!node) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const connection = (
      navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }
    ).connection;
    const saveData = Boolean(connection?.saveData) || /(^|-)2g$/.test(connection?.effectiveType ?? "");
    if (reduce || saveData) return;

    let timer = 0;
    let idleHandle = 0;

    const attach = () => {
      node.src = window.matchMedia("(max-width: 900px)").matches ? mobileSrc : desktopSrc;
      node.load();
      const playback = node.play();
      if (playback) playback.catch(() => undefined);
    };

    // Wait for the page to finish loading before spending bandwidth on the clip:
    // the poster is already the LCP, and this keeps CSS/JS clear of a 15 MB download.
    const schedule = () => {
      const idle = (window as Window & { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number })
        .requestIdleCallback;
      if (idle) idleHandle = idle(attach, { timeout: 1800 });
      else timer = window.setTimeout(attach, 700);
    };

    if (document.readyState === "complete") schedule();
    else window.addEventListener("load", schedule, { once: true });

    return () => {
      window.removeEventListener("load", schedule);
      window.clearTimeout(timer);
      const cancel = (window as Window & { cancelIdleCallback?: (handle: number) => void }).cancelIdleCallback;
      if (idleHandle && cancel) cancel(idleHandle);
    };
  }, [desktopSrc, mobileSrc]);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const lines = scope.current?.querySelectorAll("[data-hero-line]");
        const sub = scope.current?.querySelector("[data-hero-sub]");
        if (!lines?.length) return;

        gsap.set(lines, { yPercent: 112 });
        if (sub) gsap.set(sub, { autoAlpha: 0, y: 18 });

        const timeline = gsap.timeline({ delay: 0.15 });
        timeline.to(lines, { yPercent: 0, duration: 1.25, ease: "expo.out", stagger: 0.085 });
        if (sub) timeline.to(sub, { autoAlpha: 1, y: 0, duration: 0.9, ease: "power2.out" }, 0.55);
      });

      return () => media.revert();
    },
    { scope },
  );

  // One word per line, stacked against the left edge — as written in the doc.
  const lines = site.hero.headline.split(" ");

  return (
    <section
      id="top"
      ref={scope}
      aria-label={site.name}
      className="relative isolate flex min-h-[100svh] w-full flex-col overflow-hidden bg-void"
    >
      <link rel="preload" as="image" href={poster} fetchPriority="high" />

      <img
        src={poster}
        alt=""
        width={1920}
        height={1080}
        fetchPriority="high"
        decoding="async"
        className="absolute inset-0 -z-10 h-full w-full object-cover"
      />

      <video
        ref={video}
        poster={poster}
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
        tabIndex={-1}
        disablePictureInPicture
        disableRemotePlayback
        onPlaying={() => setReady(true)}
        className={[
          "absolute inset-0 -z-10 h-full w-full object-cover transition-opacity duration-1000",
          ready ? "opacity-100" : "opacity-0",
        ].join(" ")}
      />

      {/* Scrims: a light top wash and a left-side falloff for the headline, with the
          bottom fade kept shallow so it no longer swallows the clip. */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,rgba(5,5,5,0.38)_0%,rgba(5,5,5,0.03)_20%,rgba(5,5,5,0.02)_56%,rgba(5,5,5,0.14)_80%,rgba(5,5,5,0.5)_93%,rgba(5,5,5,0.92)_100%)]"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgba(5,5,5,0.66)_0%,rgba(5,5,5,0.34)_30%,rgba(5,5,5,0.1)_52%,rgba(5,5,5,0)_68%)]"
      />

      <div className="shell relative z-10 flex flex-1 flex-col justify-end pt-[calc(var(--header)+2.5rem)] pb-8 sm:pb-12">
        <h1 className="hero-headline text-ink">
          {lines.map((line, index) => (
            <span key={`${line}-${index}`} className="block overflow-hidden">
              <span data-hero-line className="block will-change-transform">
                {line}
              </span>
            </span>
          ))}
        </h1>

        <div className="mt-8 flex flex-col gap-6 border-t border-line pt-6 sm:mt-10 sm:flex-row sm:items-end sm:justify-between sm:gap-10">
          <p data-hero-sub className="lede max-w-[46ch] text-[0.95rem] text-ink/80 sm:text-[1.02rem]">
            {site.hero.sub}
          </p>

          <a
            href="#work"
            aria-label={site.hero.scrollLabel}
            className="group hidden shrink-0 flex-col items-center gap-3 self-end sm:flex"
          >
            <span className="h-14 w-px bg-gradient-to-b from-transparent via-ink/40 to-brass transition-all duration-500 group-hover:h-20" />
            <span aria-hidden className="size-1.5 rounded-full bg-brass" />
          </a>
        </div>
      </div>
    </section>
  );
}
