import ContactForm from "@/components/ContactForm";
import StickyArtwork from "@/components/motion/StickyArtwork";
import { site } from "@/content/site";

const contact = site.contact;

export default function Contact({ email, artwork }: { email: string; artwork: string }) {
  return (
    <section id="contact" className="relative isolate overflow-clip border-t border-line-soft">
      <StickyArtwork src={artwork} />

      {/* Pulled up over the sticky plate: the artwork holds still while this
          block — the only thing that moves — scrolls across it. */}
      <div className="shell relative z-10 -mt-[100svh] flex min-h-[100svh] items-center py-24 sm:py-32 lg:min-h-[135svh] lg:py-40">
        <div className="grid w-full gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <p className="text-[0.72rem] font-medium tracking-[0.18em] text-brass">{contact.eyebrow}</p>
            <h2 className="mt-6 max-w-[14ch] font-display text-[clamp(2.7rem,7.4vw,7.6rem)] leading-[0.85] font-extrabold tracking-[-0.03em] uppercase">
              {contact.headline}
            </h2>
            <p className="lede mt-8">{contact.body}</p>

            <div className="mt-10 flex flex-wrap items-center gap-6">
              <a href="#contact-form" className="btn">
                {contact.cta}
              </a>
              <a
                href={`mailto:${email}`}
                className="link-underline text-[0.95rem] text-ink/80 transition-colors duration-300 hover:text-brass"
              >
                {email}
              </a>
            </div>
          </div>

          <div id="contact-form" className="scroll-mt-28 lg:col-span-5 lg:col-start-8">
            <ContactForm email={email} />
          </div>
        </div>
      </div>
    </section>
  );
}
