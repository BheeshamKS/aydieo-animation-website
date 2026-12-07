/**
 * The contact artwork is a still plate: it holds one place on screen while the
 * headline, copy and form scroll over it. Pure CSS sticky — no scroll maths, so
 * it behaves the same with Lenis, native scroll and reduced motion.
 *
 * The plate is 100svh tall inside a section that is taller, so it stays put for
 * as long as the section is on screen and is released with it.
 */
import NeonBackdrop from "@/components/NeonBackdrop";

export default function StickyArtwork({ src, bubbles = false }: { src: string; bubbles?: boolean }) {
  return (
    <div aria-hidden className="pointer-events-none sticky top-0 h-[100svh] overflow-hidden">
      <img
        src={src}
        alt=""
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover object-center"
      />
      <div className="absolute inset-0 bg-void/40" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(5,5,5,0.8)_0%,rgba(5,5,5,0.36)_48%,rgba(5,5,5,0.16)_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(5,5,5,0.86)_0%,rgba(5,5,5,0.05)_28%,rgba(5,5,5,0.12)_60%,#050505_100%)]" />
      {/* A faint blue glow over the plate — the artwork stays clearly readable. */}
      {bubbles ? <NeonBackdrop tone="blue" overlay /> : null}
    </div>
  );
}
