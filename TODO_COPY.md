# Copy that is not from the company doc

Everything visible on the site comes from `content/site.ts`, taken verbatim from the approved copy. The items below are functional or placeholder text added to make the page usable. All of it is mark-up level, none of it is marketing copy.

## Project titles (humanised from filenames)

Set in `content/projects.ts`. Change them there and the hover caption, overlay heading and structured data follow.

| File | Displayed title |
| --- | --- |
| `Apple Watch Ultra 2 v2.mp4` | Apple Watch Ultra |
| `Porsche 911 Carrera 45_YT.mp4` | Porsche 911 Carrera |
| `RTX 3080 v3.mp4` | RTX 3080 |
| `airpod product animation v2.mp4` | AirPods |
| `chair animation.mp4` | Chair Study |
| `energy drink 1_YT.mp4` | Energy Drink |
| `lens v2.mp4` | Lens |
| `mechnical Pencil.mp4` | Mechanical Pencil (filename typo corrected) |
| `perfume 1_YT.mp4` | Perfume |
| `scooter.mp4` | Scooter |
| `screws.mp4` | Screws |

The pipeline strips version markers (`v2`, `v3`, `_YT` and its trailing number) before humanising, so these titles stay clean even when a new export is dropped in.

Visible index numbers `01`–`11` are generated from the project order.

## Placeholders that need the owner's input

- **Footer contact, socials and location.** All of these live in `content/footer.ts`, each marked with a TODO. A value left empty shows a "Placeholder" tag and is not a link; filling it in makes the link work with no component change. `lib/settings.ts` reads the email and the Instagram URL from the same file, so the Contact section and the Instagram strip follow it too (an empty Instagram value leaves the strip heading unlinked).
- **Instagram handle / URL.** `NEXT_PUBLIC_INSTAGRAM_URL` defaults to `https://www.instagram.com/`. There is no studio account yet, so the section label ("Instagram"), every tile and the footer link point at that generic URL. Replace it once the account exists. Per-post links can be added in `content/instagram.ts`.
- **Instagram post labels** ("Drifting Car", "Bike", "Car Artwork", "Creature", "Lego Jeep") are humanised from the folder names and used as link labels and alt text.
- **Domain.** `NEXT_PUBLIC_SITE_URL` defaults to `https://aydieo.com` for canonical/OG/sitemap URLs. Confirm the real domain at launch.
- **Sending domain.** `CONTACT_FROM_EMAIL` defaults to Resend's `onboarding@resend.dev`, which can only send to the account owner. Verify the company domain before launch (see README).

## Functional labels (allowed by the brief)

- Contact form: **Name**, **Email**, **Message**, **Send**; button state **Sending**.
- Contact CTA button: **GET IN TOUCH**.
- Form feedback: "Thanks — your message is on its way.", "That didn't send.", "Email us directly at", "This field is required.", "Enter a valid email address.", "Tell us a little more."
- Footer: **© 2026 Aydieo Animation**.
- Hidden honeypot field label: **Company** (never seen by people).

## Accessibility labels (not visible)

- "Skip to content"; "Primary" and "Footer" navigation names; "Aydieo Animation — back to top".
- Project tiles: "{title} — Play"; overlay: "{title} — project player", "{title} — silent animation".
- Player controls: "Close project", "Previous project", "Next project", "Play", "Pause", "Seek", "Toggle full screen", plus the time read-out ("0:12 of 0:18").
- Hero: "Scroll to work"; hero section label "Aydieo Animation"; Work section label "Featured projects".
- Image alt text: project posters are decorative (`alt=""`) because the title sits beside them; Instagram tiles use their post label.

## Derived, not invented

- Canonical title is the brand name; the meta description is the doc's own sentence ("We're an independent animation studio creating characters, crafting visual stories and building worlds from the ground up.").
- Statistic count-up animates the doc's own values (50+, 25+, 15+); 2026 stays static.
- Structured data (`Organization`, `WebSite`, `VideoObject`) reuses the doc's text, the email, and generated project metadata.
