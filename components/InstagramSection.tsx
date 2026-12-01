import { site } from "@/content/site";
import type { InstagramPost } from "@/lib/instagram";

type Props = {
  posts: InstagramPost[];
  profileUrl: string;
};

export default function InstagramSection({ posts, profileUrl }: Props) {
  return (
    <section aria-labelledby="instagram-label" className="relative border-t border-line-soft py-20 sm:py-24">
      <div className="shell flex flex-wrap items-end justify-between gap-4">
        <h2 id="instagram-label" className="display-md text-ink">
          <a
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="link-underline transition-colors duration-300 hover:text-brass"
          >
            {site.instagram.label}
          </a>
        </h2>
        {posts.length ? (
          <p aria-hidden className="text-[0.72rem] font-medium tracking-[0.14em] text-muted">
            {String(posts.length).padStart(2, "0")}
          </p>
        ) : null}
      </div>

      {posts.length ? (
        <ul className="mt-8 flex snap-x snap-mandatory gap-2 overflow-x-auto px-(--gutter) pb-3 sm:mt-10 lg:grid lg:grid-cols-5 lg:overflow-visible">
          {posts.map((post) => (
            <li key={post.slug} className="w-[68vw] shrink-0 snap-start sm:w-[38vw] lg:w-auto">
              <a
                href={post.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative block aspect-square overflow-hidden bg-panel"
                aria-label={`${post.label} — Instagram`}
              >
                <img
                  src={post.image}
                  alt={post.label}
                  width={post.width}
                  height={post.height}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                />
                <span
                  aria-hidden
                  className="absolute inset-0 bg-brass/0 transition-colors duration-500 group-hover:bg-brass/10"
                />
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
