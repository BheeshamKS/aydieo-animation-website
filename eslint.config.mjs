import nextVitals from "eslint-config-next/core-web-vitals";

const config = [
  {
    ignores: [".next/**", "node_modules/**", "public/media/**", "next-env.d.ts"],
  },
  ...nextVitals,
  {
    // Media is pre-encoded by scripts/compress_media.py and served from
    // NEXT_PUBLIC_MEDIA_BASE_URL, so next/image's runtime optimiser would add a
    // proxy hop and an extra remote-domain restriction for no gain.
    files: ["components/**/*.tsx"],
    rules: { "@next/next/no-img-element": "off" },
  },
];

export default config;
