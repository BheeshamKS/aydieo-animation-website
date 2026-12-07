/**
 * A purely decorative neon backdrop: a deep tinted wash plus a handful of soft
 * glowing circles that drift slowly like a lava lamp. Everything is CSS —
 * radial gradients instead of blur filters, transforms instead of layout — so
 * it costs one compositor layer per section and nothing on the main thread.
 *
 * Bubbles keep drifting only when the visitor has not asked for reduced motion;
 * with reduced motion they render in place, still visible.
 */
export type NeonTone = "violet" | "teal" | "blue";

type Props = {
  tone: NeonTone;
  /** Sits above an existing image instead of below section content. */
  overlay?: boolean;
};

const BUBBLES = 6;

export default function NeonBackdrop({ tone, overlay = false }: Props) {
  return (
    <div
      aria-hidden
      className={overlay ? "neon-backdrop neon-backdrop--overlay" : "neon-backdrop"}
      data-tone={tone}
    >
      <div className="neon-tint" />
      <div className="neon-bubbles">
        {Array.from({ length: BUBBLES }, (_, index) => (
          <span key={index} className="neon-bubble" />
        ))}
      </div>
    </div>
  );
}
