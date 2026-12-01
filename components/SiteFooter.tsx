import { site } from "@/content/site";

export default function SiteFooter({ email, instagramUrl }: { email: string; instagramUrl: string }) {
  return (
    <footer className="border-t border-line-soft pt-16 pb-10">
      <div className="shell">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <a
            href="#top"
            className="font-display text-[clamp(2.2rem,5.2vw,4.6rem)] font-extrabold leading-none tracking-[-0.03em] text-ink transition-colors duration-300 hover:text-brass"
          >
            {site.name}
          </a>

          <nav aria-label="Footer">
            <ul className="flex flex-wrap items-center gap-x-7 gap-y-3">
              {site.nav.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="text-[0.85rem] text-muted transition-colors duration-300 hover:text-ink"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-line pt-6 text-[0.8rem] text-muted sm:flex-row sm:items-center sm:justify-between">
          <a href={`mailto:${email}`} className="link-underline w-fit transition-colors hover:text-ink">
            {email}
          </a>
          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="link-underline w-fit transition-colors hover:text-ink"
          >
            {site.instagram.label}
          </a>
          <p>{site.footer.copyright}</p>
        </div>
      </div>
    </footer>
  );
}
