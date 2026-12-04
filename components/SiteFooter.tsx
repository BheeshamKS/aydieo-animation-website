import type { ReactNode } from "react";

import Reveal from "@/components/motion/Reveal";
import { footer } from "@/content/footer";
import { site } from "@/content/site";

/** wa.me takes digits only: "+44 7700 900123" -> "447700900123". */
function whatsappHref(number: string) {
  const digits = number.replace(/\D/g, "");
  return digits.length >= 8 ? `https://wa.me/${digits}` : null;
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" className="size-full">
      <rect x="3" y="5.5" width="18" height="13" rx="2" />
      <path d="m3.6 7 7.3 5.3a2 2 0 0 0 2.2 0L20.4 7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" className="size-full">
      <path
        d="M20.4 11.7a8.4 8.4 0 0 1-12.5 7.4l-4.4 1.4 1.5-4.3A8.4 8.4 0 1 1 20.4 11.7Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9 8.2c.35-.62 1.4.2 1.66 1.02.18.57-.6.86-.5 1.4.2.72 1.3 1.9 2 2.1.54.16.83-.66 1.4-.48.82.26 1.64 1.3 1.02 1.66-1.36.8-3.2-.2-4.46-1.5C8.9 11.1 8.2 9.56 9 8.2Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" className="size-full">
      <rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5" />
      <circle cx="12" cy="12" r="4.1" />
      <circle cx="17.1" cy="6.9" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="size-full">
      <path d="M13.4 21v-7.2h2.42l.36-2.8H13.4V9.3c0-.81.22-1.36 1.38-1.36h1.48V5.43c-.26-.03-1.14-.11-2.17-.11-2.15 0-3.62 1.31-3.62 3.72V11H8.06v2.8h2.41V21h2.93Z" />
    </svg>
  );
}

function YouTubeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" className="size-full">
      <rect x="2.6" y="5.6" width="18.8" height="12.8" rx="4" />
      <path d="m10.3 9.3 4.9 2.7-4.9 2.7V9.3Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" className="size-full">
      <path
        d="M12 21s6.6-5.5 6.6-11A6.6 6.6 0 0 0 5.4 10c0 5.5 6.6 11 6.6 11Z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="9.9" r="2.3" />
    </svg>
  );
}

function ArrowUpIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-full">
      <path d="M12 19V5M6.5 10.5 12 5l5.5 5.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function PlaceholderTag() {
  return (
    <span className="inline-flex shrink-0 items-center rounded-full border border-line px-2.5 py-[0.15rem] text-[0.84rem] font-medium tracking-[0.16em] text-brass/80 uppercase">
      Placeholder
    </span>
  );
}

type RowProps = {
  name: string;
  detail?: string;
  href: string | null;
  external?: boolean;
  icon: ReactNode;
};

/**
 * One footer entry. With a real href it is a link; without one it stays visible
 * as plain text, so a placeholder never becomes a dead link.
 */
function FooterRow({ name, detail, href, external, icon }: RowProps) {
  const content = (
    <>
      <span aria-hidden className="mt-0.5 size-6 shrink-0 text-muted transition-colors duration-300 group-hover:text-brass">
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block text-[1.35rem] leading-snug whitespace-pre-line text-ink/85 transition-colors duration-300 group-hover:text-brass">
          {name}
        </span>
        {detail || !href ? (
          <span className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1.5">
            {detail ? (
              <span className="text-[1.17rem] leading-snug break-words text-muted">{detail}</span>
            ) : null}
            {href ? null : <PlaceholderTag />}
          </span>
        ) : null}
      </span>
    </>
  );

  const className = "group flex min-h-11 items-start gap-3 py-1.5";

  return (
    <li>
      {href ? (
        <a
          href={href}
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          className={className}
        >
          {content}
          {external ? <span className="sr-only"> (opens in a new tab)</span> : null}
        </a>
      ) : (
        <span className={className}>{content}</span>
      )}
    </li>
  );
}

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div data-reveal-item>
      <h2 className="text-[0.99rem] font-medium tracking-[0.22em] text-brass uppercase">{title}</h2>
      <ul className="mt-3">{children}</ul>
    </div>
  );
}

export default function SiteFooter() {
  const { contact, socials, location } = footer;

  return (
    <footer className="border-t border-line-soft bg-void pt-16 pb-8 sm:pt-20 lg:pt-24">
      <div className="shell">
        <Reveal stagger>
          <div className="grid gap-14 lg:grid-cols-12 lg:items-start lg:gap-10">
            <div data-reveal-item className="lg:col-span-4">
              <a
                href="#top"
                aria-label={`${site.name} — back to top`}
                className="group inline-block max-w-[12ch] font-display text-[clamp(2.35rem,6.4vw,4.3rem)] leading-[0.88] font-extrabold tracking-[-0.035em] text-balance text-ink transition-colors duration-500 hover:text-brass"
              >
                {site.name}
              </a>

              <nav aria-label="Footer" className="mt-8">
                <ul className="flex flex-wrap gap-x-6 gap-y-1 sm:gap-x-8">
                  {site.nav.map((item) => (
                    <li key={item.href}>
                      <a
                        href={item.href}
                        className="inline-flex min-h-10 items-center text-[1.23rem] text-muted transition-colors duration-300 hover:text-brass"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>

            <div className="grid gap-10 sm:grid-cols-3 lg:col-span-8 lg:grid-cols-[1.42fr_0.72fr_1.4fr] lg:gap-8">
              <Column title="Contact">
                <FooterRow
                  name="Email"
                  detail={contact.email}
                  href={`mailto:${contact.email}`}
                  icon={<MailIcon />}
                />
                <FooterRow
                  name="WhatsApp"
                  detail={contact.whatsapp || contact.whatsappPlaceholder}
                  href={whatsappHref(contact.whatsapp)}
                  external
                  icon={<WhatsAppIcon />}
                />
              </Column>

              <Column title="Socials">
                <FooterRow
                  name="Instagram"
                  href={socials.instagram || null}
                  external
                  icon={<InstagramIcon />}
                />
                <FooterRow
                  name="Facebook"
                  href={socials.facebook || null}
                  external
                  icon={<FacebookIcon />}
                />
                <FooterRow
                  name="YouTube"
                  href={socials.youtube || null}
                  external
                  icon={<YouTubeIcon />}
                />
              </Column>

              <Column title="Location">
                <li className="flex min-h-11 items-start gap-3 py-1.5">
                  <span aria-hidden className="mt-0.5 size-6 shrink-0 text-muted">
                    <PinIcon />
                  </span>
                  <p className="whitespace-pre-line text-[1.17rem] leading-snug text-ink/85">
                    {location || "Location coming soon"}
                  </p>
                </li>
              </Column>
            </div>
          </div>

          <div
            data-reveal-item
            className="mt-14 flex flex-col gap-4 border-t border-line-soft pt-6 text-[1.125rem] text-muted sm:mt-16 sm:flex-row sm:items-center sm:justify-between"
          >
            <p>{site.footer.copyright}</p>

            <a
              href="#top"
              className="group inline-flex min-h-10 w-fit items-center gap-2 transition-colors duration-300 hover:text-brass"
            >
              Back to top
              <span aria-hidden className="size-[1.3rem] transition-transform duration-300 group-hover:-translate-y-0.5">
                <ArrowUpIcon />
              </span>
            </a>
          </div>
        </Reveal>
      </div>
    </footer>
  );
}
