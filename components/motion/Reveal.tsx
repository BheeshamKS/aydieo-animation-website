"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import type { ReactNode } from "react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger);
}

type Props = {
  children: ReactNode;
  className?: string;
  /** Seconds of delay before the reveal starts. */
  delay?: number;
  /** Stagger direct children marked with data-reveal-item instead of the wrapper. */
  stagger?: boolean;
  /** Wipe the block up from a mask rather than fading it. */
  clip?: boolean;
  distance?: number;
};

/**
 * One deliberate entrance per block: a masked wipe for headlines, a short rise
 * for text. Nothing is hidden in CSS, so the content is always there without JS.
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

        gsap.from(items, {
          ...(clip ? { clipPath: "inset(0% 0% 100% 0%)", y: 0 } : { y: distance, autoAlpha: 0 }),
          duration: clip ? 1.15 : 0.95,
          ease: clip ? "expo.out" : "power3.out",
          stagger: stagger ? 0.06 : 0,
          delay,
          scrollTrigger: {
            trigger: root,
            start: "top 88%",
            once: true,
          },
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
