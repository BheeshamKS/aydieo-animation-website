/**
 * A purely decorative neon backdrop. Every bloom is a radial gradient that is
 * brightest at its centre and fades to nothing at the rim, screened over a deep
 * tinted wash so overlapping light adds up instead of covering up. A fine grain
 * removes colour banding. All CSS: transforms and opacity on the compositor,
 * no WebGL and no layout work on the main thread.
 *
 * The blooms sit at the edges of the frame, leaving the middle clear for body
 * copy and stats. With reduced motion they render in place, still visible.
 */
import type { CSSProperties } from "react";

export type NeonTone = "violet" | "teal" | "blue";

type Props = {
  tone: NeonTone;
  /** Sits above an existing image instead of below section content. */
  overlay?: boolean;
};

/** Related neon triples per section; `0` is the lead colour. */
const TONE_COLORS: Record<NeonTone, [string, string, string]> = {
  violet: ["160 92 255", "255 62 186", "86 128 255"],
  teal: ["44 236 208", "74 178 255", "44 255 170"],
  blue: ["86 122 255", "148 92 255", "64 198 255"],
};

type Bloom = {
  /** Centre position, in % of the section. Negative values sit off the edge. */
  left: number;
  top: number;
  /** Diameter in vmin. */
  size: number;
  /** 0–2 index into the section palette. */
  color: 0 | 1 | 2;
  blur: number;
  opacity: number;
  dx: number;
  dy: number;
  duration: number;
  delay: number;
  scale: number;
  /** Keep this bloom on small screens. */
  mobile?: boolean;
};

/** Uneven, hand-placed composition: big corner blooms carry the mood, medium
 *  ones hug the gutters, small crisp ones add depth. Nothing bright sits over
 *  the reading column in the middle. */
const BLOOMS: Bloom[] = [
  { left: -6, top: 0, size: 74, color: 0, blur: 16, opacity: 0.72, dx: 6, dy: 6, duration: 48, delay: -12, scale: 1.1, mobile: true },
  { left: 69, top: -6, size: 48, color: 1, blur: 10, opacity: 0.62, dx: -5, dy: 7, duration: 41, delay: -8, scale: 0.94, mobile: true },
  { left: 92, top: 12, size: 22, color: 2, blur: 6, opacity: 0.55, dx: -3.5, dy: 4.5, duration: 30, delay: -4, scale: 1.08 },
  { left: 58, top: 9, size: 14, color: 2, blur: 2.5, opacity: 0.58, dx: 3, dy: 4, duration: 26, delay: -7, scale: 1.14, mobile: true },
  { left: 99, top: 32, size: 11, color: 1, blur: 2, opacity: 0.55, dx: -4, dy: 3, duration: 25, delay: -16, scale: 1.18 },
  { left: -12, top: 30, size: 32, color: 1, blur: 8, opacity: 0.5, dx: 5, dy: -4.5, duration: 44, delay: -20, scale: 1.06, mobile: true },
  { left: 98, top: 44, size: 30, color: 0, blur: 7, opacity: 0.5, dx: -6, dy: 5, duration: 38, delay: -14, scale: 0.92, mobile: true },
  { left: -8, top: 72, size: 66, color: 2, blur: 16, opacity: 0.66, dx: 7, dy: -5, duration: 52, delay: -26, scale: 1.12, mobile: true },
  { left: 88, top: 98, size: 56, color: 1, blur: 12, opacity: 0.6, dx: -5, dy: -6, duration: 45, delay: -18, scale: 0.96, mobile: true },
  { left: 36, top: -4, size: 13, color: 2, blur: 2, opacity: 0.6, dx: 3, dy: 5, duration: 27, delay: -6, scale: 1.16 },
  { left: 28, top: 99, size: 12, color: 0, blur: 2, opacity: 0.56, dx: -4, dy: -7, duration: 29, delay: -11, scale: 1.14 },
  { left: 94, top: 88, size: 15, color: 2, blur: 3, opacity: 0.56, dx: -5, dy: -4, duration: 24, delay: -3, scale: 1.1 },
  { left: 95, top: 54, size: 10, color: 1, blur: 2, opacity: 0.52, dx: -4, dy: 4, duration: 22, delay: -9, scale: 1.2 },
];

export default function NeonBackdrop({ tone, overlay = false }: Props) {
  // Mirror the composition for the Instagram band so the page does not repeat
  // the same constellation twice.
  const blooms =
    tone === "teal" ? BLOOMS.map((bloom) => ({ ...bloom, left: 100 - bloom.left })) : BLOOMS;

  const colors = TONE_COLORS[tone];

  return (
    <div
      aria-hidden
      className={overlay ? "neon-backdrop neon-backdrop--overlay" : "neon-backdrop"}
      data-tone={tone}
    >
      <div className="neon-tint" />
      <div className="neon-bubbles">
        {blooms.map((bloom, index) => (
          <span
            key={index}
            className={
              bloom.mobile === false ? "neon-bubble neon-bubble--sm-hide" : "neon-bubble"
            }
            style={
              {
                "--nb-left": `${bloom.left}%`,
                "--nb-top": `${bloom.top}%`,
                "--nb-size": `${bloom.size}vmin`,
                "--nb-c": colors[bloom.color],
                "--nb-blur": `${bloom.blur}px`,
                "--nb-o": bloom.opacity,
                "--nb-dx": `${bloom.dx}vmin`,
                "--nb-dy": `${bloom.dy}vmin`,
                "--nb-dur": `${bloom.duration}s`,
                "--nb-delay": `${bloom.delay}s`,
                "--nb-scale": bloom.scale,
              } as CSSProperties
            }
          />
        ))}
      </div>
      {/* Keeps the reading column dark enough for small text. */}
      <div className="neon-veil" />
      {/* Fine grain: hides colour banding in the wide gradients. */}
      <div className="neon-grain" />
    </div>
  );
}
