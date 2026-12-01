/**
 * Every visible string on the site lives here. Components only render from this
 * file, so copy can be edited without touching a component.
 *
 * The text below is the approved company copy — do not reword it.
 */

export type NavItem = { label: string; href: string };

export const site = {
  name: "Aydieo Animation",
  email: "aydieoanimation@gmail.com",

  nav: [
    { label: "Work", href: "#work" },
    { label: "About", href: "#about" },
    { label: "Services", href: "#services" },
    { label: "Contact", href: "#contact" },
  ] satisfies NavItem[],

  hero: {
    tag: "AVAILABLE WORLDWIDE.",
    headline: "SKETCH. SHAPE. ANIMATE.",
    sub: "Character pieces. Visual experiments. Fully imagined worlds. Animation made for entertainment, advertising and everything in between.",
    scrollLabel: "Scroll to work",
  },

  about: {
    headline: "THE WORLD, FRAME BY FRAME.",
    intro: [
      "We're an independent animation studio creating characters, crafting visual stories and building worlds from the ground up. From the first rough sketch to the final frame, we make animation with personality, purpose and an eye for the details.",
      "For brands with stories to tell, agencies with ideas to explore and creative teams looking for a different perspective. We create animation across character-driven content, commercial films, 2D, 3D and imaginative visual worlds.",
      "We believe the best work happens when a good idea meets the freedom to make it something unexpected.",
    ],
    stats: [
      { label: "Founded", value: "2026", static: true },
      { label: "Projects", value: "50+" },
      { label: "Clients", value: "25+" },
      { label: "Collaborations", value: "15+" },
    ],
    statementOne: {
      headline: "WHAT THE MIND CAN IMAGINE, THE EYE CAN EXPERIENCE.",
      body: "We turn abstract thoughts into tangible visuals, building characters, environments and moving images that make ideas easier to see and experience. Every project is an opportunity to give imagination a new dimension.",
    },
    statementTwo: {
      headline: "NOT ONE WAY OF SEEING THINGS.",
      body: "There is no single look, technique or formula behind what we do. Some ideas call for simplicity; others need depth, detail or a world that doesn't exist yet. We choose the visual approach around the idea, creating animation that feels considered, distinctive and true to its purpose.",
    },
    pillars: [
      {
        number: "01",
        title: "Visual Exploration",
        body: "Finding the look and language that suit each project.",
      },
      {
        number: "02",
        title: "Character & Personality",
        body: "Creating characters and movement with a recognisable point of view.",
      },
      {
        number: "03",
        title: "Digital Craft",
        body: "Using 2D, 3D and CGI to explore different visual possibilities.",
      },
      {
        number: "04",
        title: "Creative Collaboration",
        body: "Working alongside clients and creative teams to shape the strongest outcome.",
      },
    ],
  },

  work: {
    // Functional label for screen readers only — the section has no visible heading in the doc.
    ariaLabel: "Featured projects",
    openLabel: "Play",
  },

  services: {
    label: "THE THINGS WE CREATE",
    headline: "SIX CREATIVE WORLDS. NO FIXED FORMULA.",
    items: [
      {
        number: "01",
        title: "THE ART OF THE FRAME",
        body: "Illustration-led 2D animation, frame-by-frame movement and distinctive visual sequences.",
      },
      {
        number: "02",
        title: "THE THIRD DIMENSION",
        body: "3D animation, digital characters, object performances and environments built from imagination.",
      },
      {
        number: "03",
        title: "THE CHARACTER STUDY",
        body: "Character concepts, personality development, sculpting, modelling, rigging and animated performance.",
      },
      {
        number: "04",
        title: "TYPE WITH A PULSE",
        body: "Kinetic typography, animated graphic systems, logo animation and design in motion.",
      },
      {
        number: "05",
        title: "THE CGI LAB",
        body: "Photorealistic product imagery, 3D modelling, texturing, materials, lighting and rendering.",
      },
      {
        number: "06",
        title: "THE BRAND PLAYGROUND",
        body: "Animated campaigns, advertising concepts, product showcases and brand-led storytelling.",
      },
    ],
    industries: [
      "Automotive & Transportation",
      "Food & Beverage",
      "Cosmetics & Skincare",
      "Consumer Electronics & Gadgets",
      "FMCG (Fast-Moving Consumer Goods)",
      "Luxury Jewelry & Watches",
      "Furniture & Home Appliances",
      "Fashion, Footwear & Apparel",
      "LEGO & Toy Visualization",
      "Character Animation & Mascots",
      "Gaming & Game Trailers",
      "Music Visualizers & Stage Visuals",
      "Architectural Visualization (ArchViz)",
      "Medical, Biotech & Pharma",
      "Industrial & Engineering",
      "Aerospace & Defense",
      "FOOH (Fake Out-Of-Home) & Mixed Reality",
      "Anamorphic 3D Billboards",
      "Abstract Motion Design & Satisfying Loops",
      "Interactive Web 3D & AR",
    ],
  },

  instagram: {
    // Functional label — the studio has no account yet, so this is a placeholder section.
    label: "Instagram",
  },

  contact: {
    eyebrow: "NEW PROJECTS · COLLABORATIONS · ENQUIRIES",
    headline: "GOT A FRAME OF MIND?",
    body: "A character, a concept, a product, a strange little world — whatever you're building, bring it over. We’ll figure out how it should move.",
    cta: "GET IN TOUCH",
    form: {
      labels: { name: "Name", email: "Email", message: "Message" },
      submit: "Send",
      sending: "Sending",
      success: "Thanks — your message is on its way.",
      error: "That didn't send.",
      errorHint: "Email us directly at",
      required: "This field is required.",
      invalidEmail: "Enter a valid email address.",
      shortMessage: "Tell us a little more.",
    },
  },

  footer: {
    copyright: "© 2026 Aydieo Animation",
  },
} as const;
