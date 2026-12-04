"use client";

import { useEffect, useState } from "react";

import { site } from "@/content/site";

export default function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string>("");

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
      if (window.scrollY < 80) setActive("");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = site.nav
      .map((item) => document.querySelector<HTMLElement>(item.href))
      .filter((el): el is HTMLElement => Boolean(el));
    if (!sections.length || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(`#${visible.target.id}`);
      },
      { rootMargin: "-42% 0px -48% 0px", threshold: [0, 0.25, 0.6] },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <header
      className={[
        "fixed inset-x-0 top-0 z-50 transition-[background-color,backdrop-filter,border-color] duration-500",
        scrolled
          ? "border-b border-line-soft bg-void/72 backdrop-blur-md"
          : "border-b border-transparent bg-transparent",
      ].join(" ")}
    >
      <div className="shell flex h-(--header) items-center justify-between gap-4 sm:gap-6">
        <a
          href="#top"
          className="font-display text-[1.05rem] font-bold leading-none tracking-[-0.02em] whitespace-nowrap text-ink transition-colors duration-300 hover:text-brass sm:text-[1.5rem]"
          aria-label={`${site.name} — back to top`}
        >
          {site.name}
        </a>

        <nav aria-label="Primary">
          <ul className="flex items-center gap-2.5 sm:gap-7 lg:gap-9">
            {site.nav.map((item) => {
              const isActive = active === item.href;
              return (
                <li key={item.href}>
                  <a
                    href={item.href}
                    aria-current={isActive ? "true" : undefined}
                    className="group relative inline-flex items-center gap-1.5 py-2 text-[0.68rem] font-medium tracking-[0.01em] whitespace-nowrap text-muted transition-colors duration-300 hover:text-ink aria-[current]:text-ink sm:gap-2 sm:text-[0.85rem]"
                  >
                    <span
                      aria-hidden
                      className={[
                        "size-1 rounded-full bg-brass transition-opacity duration-300",
                        isActive ? "opacity-100" : "opacity-0 group-hover:opacity-40",
                      ].join(" ")}
                    />
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
