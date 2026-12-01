"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Counts a value like "50+" up once when it scrolls into view. The final value
 * is already in the HTML, so nothing depends on JavaScript or motion.
 */
export default function Counter({ value }: { value: string }) {
  const node = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = node.current;
    const match = value.match(/^(\d+)(.*)$/);
    if (!element || !match) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const target = Number(match[1]);
    const suffix = match[2];
    const state = { value: 0 };

    const context = gsap.context(() => {
      gsap.to(state, {
        value: target,
        duration: 1.9,
        ease: "power2.out",
        onUpdate: () => {
          element.textContent = `${Math.round(state.value)}${suffix}`;
        },
        scrollTrigger: { trigger: element, start: "top 92%", once: true },
      });
    }, element);

    return () => context.revert();
  }, [value]);

  return <span ref={node}>{value}</span>;
}
