import About from "@/components/About";
import Contact from "@/components/Contact";
import Hero from "@/components/Hero";
import InstagramSection from "@/components/InstagramSection";
import Services from "@/components/Services";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import SmoothScroll from "@/components/SmoothScroll";
import WorkGrid from "@/components/work/WorkGrid";
import { site } from "@/content/site";
import { getInstagramPosts } from "@/lib/instagram";
import { getProjects } from "@/lib/projects";
import { media, settings } from "@/lib/settings";

const absolute = (value: string) => (/^https?:\/\//.test(value) ? value : `${settings.siteUrl}${value}`);

export default function HomePage() {
  const projects = getProjects();
  const posts = getInstagramPosts();

  const heroPoster = media("/media/hero/hero-poster.webp");
  const heroVideo = media("/media/hero/hero-1080.mp4");

  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${settings.siteUrl}/#organization`,
        name: site.name,
        url: settings.siteUrl,
        email: settings.email,
        sameAs: [settings.instagramUrl],
      },
      {
        "@type": "WebSite",
        "@id": `${settings.siteUrl}/#website`,
        name: site.name,
        url: settings.siteUrl,
        publisher: { "@id": `${settings.siteUrl}/#organization` },
      },
      {
        "@type": "VideoObject",
        name: site.hero.headline,
        description: site.hero.sub,
        contentUrl: absolute(heroVideo),
        thumbnailUrl: absolute(heroPoster),
        publisher: { "@id": `${settings.siteUrl}/#organization` },
      },
      ...projects.map((project) => ({
        "@type": "VideoObject",
        name: project.title,
        description: `${project.title} — ${site.name}`,
        contentUrl: absolute(project.full.src),
        thumbnailUrl: absolute(project.poster.src),
        duration: `PT${Math.max(1, Math.round(project.duration))}S`,
        width: project.width,
        height: project.height,
        publisher: { "@id": `${settings.siteUrl}/#organization` },
      })),
    ],
  };

  return (
    <>
      <SiteHeader />
      <SmoothScroll />

      <main id="main">
        <Hero
          poster={heroPoster}
          desktopSrc={heroVideo}
          mobileSrc={media("/media/hero/hero-720.mp4")}
        />
        <WorkGrid projects={projects} />
        <About />
        <Services />
        <InstagramSection posts={posts} profileUrl={settings.instagramUrl} />
        <Contact email={settings.email} artwork={media("/media/artwork.webp")} />
      </main>

      <SiteFooter email={settings.email} instagramUrl={settings.instagramUrl} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }}
      />
    </>
  );
}
