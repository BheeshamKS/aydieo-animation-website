import Reveal from "@/components/motion/Reveal";
import { site } from "@/content/site";

const services = site.services;

export default function Services() {
  return (
    <section id="services" className="relative border-t border-line-soft py-24 sm:py-32 lg:py-40">
      <div className="shell">
        <Reveal>
          <p className="text-[0.72rem] font-medium tracking-[0.18em] text-brass">{services.label}</p>
        </Reveal>
        <Reveal clip className="mt-6">
          <h2 className="display-lg max-w-[17ch] text-ink">{services.headline}</h2>
        </Reveal>

        <div className="mt-14 grid gap-px bg-line sm:mt-20 sm:grid-cols-2 lg:grid-cols-3">
          {services.items.map((item) => (
            <Reveal key={item.number} className="group bg-void">
              <article className="flex h-full min-h-[15rem] flex-col justify-between p-6 transition-colors duration-500 group-hover:bg-panel sm:min-h-[17rem] sm:p-8">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="font-display text-[0.72rem] font-bold tracking-[0.16em] text-brass">
                    {item.number} —
                  </span>
                  <span aria-hidden className="h-px flex-1 bg-line transition-colors duration-500 group-hover:bg-brass/40" />
                </div>
                <div className="mt-12">
                  <h3 className="display-sm max-w-[18ch] text-ink transition-transform duration-500 group-hover:translate-x-1">
                    {item.title}
                  </h3>
                  <p className="body-copy mt-4 max-w-[36ch]">{item.body}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal stagger className="mt-16 sm:mt-24">
          <ol className="columns-1 gap-x-12 sm:columns-2">
            {services.industries.map((industry, index) => (
              <li
                key={industry}
                data-reveal-item
                className="break-inside-avoid border-b border-line-soft transition-colors duration-300 hover:border-line"
              >
                <span className="flex items-baseline gap-4 py-3.5 transition-colors duration-300 hover:text-brass sm:py-4">
                  <span className="w-7 shrink-0 font-display text-[0.7rem] font-bold tracking-[0.08em] text-brass/80">
                    {index + 1}.
                  </span>
                  <span className="font-display text-[0.95rem] leading-snug font-semibold sm:text-[1.05rem]">
                    {industry}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}
