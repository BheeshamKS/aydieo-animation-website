"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import type { ReactNode } from "react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger);
  // Web fonts land after first paint and shift every trigger below them, so
  // recalculate once they are ready rather than revealing at the wrong moment.
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}

type Props = {
  children: ReactNode;
  className?: string;
  /** Seconds of hold before the reveal starts. */
  delay?: number;
  /** Stagger direct children marked with data-reveal-item instead of the wrapper. */
  stagger?: boolean;
  /** Wipe the block up from a mask rather than fading it. */
  clip?: boolean;
  distance?: number;
};

/**
 * One deliberate entrance per block: a masked wipe for headlines, a short rise
 * for text. It replays every time the block comes back into view — the rewind
 * happens past the viewport edges, so what you ever see is the entrance itself.
 */
export default function Reveal({ children, className, delay = 0, stagger = false, clip = false, distance = 26 }: Props) {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;

      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const items = stagger
          ? Array.from(root.querySelectorAll<HTMLElement>("[data-reveal-item]"))
          : [root];
        if (!items.length) return;

        const timeline = gsap.timeline({ paused: true });

        // The hold is part of the timeline, so a replay keeps the same beat.
        if (delay > 0) timeline.to({}, { duration: delay });

        if (clip) {
          timeline.fromTo(
            items,
            { clipPath: "inset(0% 0% 100% 0%)", yPercent: 6 },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              yPercent: 0,
              duration: 1.35,
              ease: "expo.out",
              stagger: stagger ? 0.08 : 0,
              force3D: true,
              clearProps: "clipPath,transform",
            },
          );
        } else {
          // Opacity lands quickly while the travel keeps easing for another
          // half second: one curve for both would stop dead and read stiff.
          timeline
            .fromTo(
              items,
              { autoAlpha: 0, y: distance },
              {
                autoAlpha: 1,
                duration: 0.75,
                ease: "power1.out",
                stagger: stagger ? 0.06 : 0,
                force3D: true,
              },
            )
            .to(
              items,
              {
                y: 0,
                duration: 1.2,
                ease: "expo.out",
                stagger: stagger ? 0.06 : 0,
                force3D: true,
              },
              0,
            );
        }

        ScrollTrigger.create({
          trigger: root,
          start: "top 90%",
          end: "bottom 10%",
          // Replay on every entry, from either direction. Leaving reverses the
          // entrance, and both leaves happen off screen.
          onEnter: () => timeline.restart(),
          onEnterBack: () => timeline.restart(),
          onLeave: () => timeline.reverse(),
          onLeaveBack: () => timeline.reverse(),
        });
      });

      return () => media.revert();
    },
    { scope },
  );

  return (
    <div ref={scope} className={className}>
      {children}
    </div>
  );
}
