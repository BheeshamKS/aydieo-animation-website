import NeonBackdrop from "@/components/NeonBackdrop";
import Counter from "@/components/motion/Counter";
import Reveal from "@/components/motion/Reveal";
import { site } from "@/content/site";

const about = site.about;

export default function About() {
  return (
    <section id="about" className="relative isolate py-24 sm:py-32 lg:py-40">
      <NeonBackdrop tone="violet" />
      <div className="shell">
        <Reveal clip>
          <h2 className="display-lg max-w-[13ch] text-ink">{about.headline}</h2>
        </Reveal>

        <div className="mt-14 grid gap-x-10 gap-y-8 sm:mt-20 md:grid-cols-2 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <p className="body-copy">{about.intro[0]}</p>
          </Reveal>
          <Reveal className="lg:col-span-4 lg:col-start-6" delay={0.05}>
            <p className="body-copy">{about.intro[1]}</p>
          </Reveal>
          <Reveal className="md:col-span-2 lg:col-span-3 lg:col-start-10" delay={0.1}>
            <p className="text-[1.02rem] leading-[1.6] text-ink/90 sm:text-[1.08rem]">{about.intro[2]}</p>
          </Reveal>
        </div>

        <div className="mt-20 grid grid-cols-2 gap-x-6 gap-y-10 border-t border-line pt-10 sm:mt-24 sm:grid-cols-4">
          {about.stats.map((stat) => (
            <div key={stat.label}>
              <p className="font-display text-[clamp(2.4rem,5.2vw,4.6rem)] leading-[0.9] tracking-[-0.03em] text-ink">
                {"static" in stat && stat.static ? stat.value : <Counter value={stat.value} />}
              </p>
              <p className="mt-3 text-[0.74rem] font-medium tracking-[0.14em] text-muted">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-24 grid gap-y-8 sm:mt-32 md:grid-cols-12 md:gap-x-10">
          <Reveal clip className="md:col-span-7">
            <h3 className="display-md max-w-[20ch] text-ink">{about.statementOne.headline}</h3>
          </Reveal>
          <Reveal className="md:col-span-4 md:col-start-9 md:pt-2">
            <p className="body-copy">{about.statementOne.body}</p>
          </Reveal>
        </div>

        <div className="mt-20 grid gap-y-8 sm:mt-24 md:grid-cols-12 md:gap-x-10">
          <Reveal clip className="md:col-span-7 md:col-start-6 md:row-start-1">
            <h3 className="display-md max-w-[18ch] text-ink">{about.statementTwo.headline}</h3>
          </Reveal>
          <Reveal className="md:col-span-4 md:col-start-1 md:row-start-1 md:pt-2">
            <p className="body-copy">{about.statementTwo.body}</p>
          </Reveal>
        </div>

        <ul className="mt-20 border-t border-line sm:mt-28">
          {about.pillars.map((pillar) => (
            <li key={pillar.number} className="group border-b border-line">
              <div className="grid gap-2 py-6 md:grid-cols-12 md:items-baseline md:gap-6 md:py-7">
                <p className="font-display text-[0.72rem] font-bold tracking-[0.14em] text-brass md:col-span-1">
                  {pillar.number}
                </p>
                <h3 className="display-sm flex items-baseline gap-2 md:col-span-5">
                  <span aria-hidden className="text-muted/50">
                    —
                  </span>
                  {pillar.title}
                </h3>
                <p className="body-copy transition-colors duration-500 group-hover:text-ink/80 md:col-span-5 md:col-start-8">
                  {pillar.body}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
