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
        const words = scope.current?.querySelectorAll("[data-hero-word]");
        if (!words?.length) return;

        gsap.set(words, { yPercent: 118 });
        gsap.set("[data-hero-tag], [data-hero-sub]", { autoAlpha: 0, y: 16 });

        const timeline = gsap.timeline({ delay: 0.2 });
        timeline
          .to(words, { yPercent: 0, duration: 1.25, ease: "expo.out", stagger: 0.075 })
          .to("[data-hero-tag]", { autoAlpha: 1, y: 0, duration: 0.8, ease: "power2.out" }, 0.15)
          .to("[data-hero-sub]", { autoAlpha: 1, y: 0, duration: 0.95, ease: "power2.out" }, 0.62);
      });

      return () => media.revert();
    },
    { scope },
  );

  const words = site.hero.headline.split(" ");

  return (
    <section
      id="top"
      ref={scope}
      aria-label={site.name}
      className="relative isolate flex h-[100svh] min-h-[620px] w-full flex-col overflow-hidden bg-void"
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

      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,rgba(5,5,5,0.72)_0%,rgba(5,5,5,0.12)_26%,rgba(5,5,5,0.15)_52%,rgba(5,5,5,0.86)_82%,#050505_100%)]"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(120%_90%_at_15%_100%,rgba(5,5,5,0.72)_0%,rgba(5,5,5,0)_60%)]"
      />

      <div className="shell relative z-10 flex flex-1 flex-col justify-between pt-[calc(var(--header)+2.25rem)] pb-8 sm:pb-10">
        <p
          data-hero-tag
          className="flex items-center gap-3 text-[0.7rem] font-medium tracking-[0.22em] text-ink/85 sm:text-[0.75rem]"
        >
          <span aria-hidden className="size-1.5 rounded-full bg-brass shadow-[0_0_18px_rgba(217,166,90,0.7)]" />
          {site.hero.tag}
        </p>

        <div>
          <h1 className="display-xl text-ink">
            {words.map((word, index) => (
              <span key={`${word}-${index}`}>
                <span className="inline-block overflow-hidden align-bottom">
                  <span data-hero-word className="inline-block will-change-transform">
                    {word}
                  </span>
                </span>
                {index < words.length - 1 ? " " : ""}
              </span>
            ))}
          </h1>

          <div className="mt-8 flex flex-col gap-6 border-t border-line pt-6 sm:mt-10 sm:flex-row sm:items-end sm:justify-between sm:gap-10">
            <p data-hero-sub className="lede max-w-[52ch] text-[0.98rem] text-ink/80 sm:text-[1.05rem]">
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
      </div>
    </section>
  );
}
