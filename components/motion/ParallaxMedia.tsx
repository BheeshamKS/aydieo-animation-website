"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger);
}

export default function ParallaxMedia({ src }: { src: string }) {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "[data-parallax-image]",
          { yPercent: -5 },
          {
            yPercent: 5,
            ease: "none",
            scrollTrigger: {
              trigger: scope.current,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      });
      return () => media.revert();
    },
    { scope },
  );

  return (
    <div ref={scope} aria-hidden className="absolute inset-0 overflow-hidden">
      <img
        data-parallax-image
        src={src}
        alt=""
        loading="lazy"
        decoding="async"
        className="h-[112%] w-full -translate-y-[6%] object-cover object-center will-change-transform"
      />
      <div className="absolute inset-0 bg-void/45" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(5,5,5,0.78)_0%,rgba(5,5,5,0.34)_48%,rgba(5,5,5,0.18)_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(5,5,5,0.86)_0%,rgba(5,5,5,0.05)_28%,rgba(5,5,5,0.12)_60%,#050505_100%)]" />
    </div>
  );
}
