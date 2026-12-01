import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";

import { site } from "@/content/site";
import { settings } from "@/lib/settings";

import "./globals.css";

const archivo = localFont({
  src: "./fonts/archivo-display.woff2",
  variable: "--font-archivo",
  weight: "500 900",
  display: "swap",
  fallback: ["Arial Black", "Helvetica Neue", "Arial", "sans-serif"],
  preload: true,
});

const wordmark = localFont({
  src: "./fonts/archivo-wordmark.woff2",
  variable: "--font-wordmark",
  weight: "600",
  display: "swap",
  fallback: ["Arial Narrow", "Helvetica Neue", "Arial", "sans-serif"],
  preload: false,
});

const instrument = localFont({
  src: "./fonts/instrument-sans.woff2",
  variable: "--font-instrument",
  weight: "400 700",
  display: "swap",
  fallback: ["system-ui", "Helvetica Neue", "Arial", "sans-serif"],
  preload: true,
});

const description =
  "We're an independent animation studio creating characters, crafting visual stories and building worlds from the ground up.";

export const metadata: Metadata = {
  metadataBase: new URL(settings.siteUrl),
  title: {
    default: site.name,
    template: `%s — ${site.name}`,
  },
  description,
  applicationName: site.name,
  alternates: { canonical: "/" },
  keywords: ["animation studio", "3D animation", "2D animation", "character animation", "CGI", "motion design"],
  authors: [{ name: site.name, url: settings.siteUrl }],
  openGraph: {
    type: "website",
    url: settings.siteUrl,
    siteName: site.name,
    title: site.name,
    description,
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: `${site.name} showreel still` }],
  },
  twitter: {
    card: "summary_large_image",
    title: site.name,
    description,
    images: ["/og.jpg"],
  },
  robots: settings.indexable
    ? { index: true, follow: true }
    : { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export const viewport: Viewport = {
  themeColor: "#050505",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${wordmark.variable} ${instrument.variable}`}>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
