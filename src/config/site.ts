/**
 * Central Design & Content Configuration for Shaheem's Portfolio.
 * Edit colors, typography tokens, section copy, image paths, layout scales,
 * and animation parameters here without touching component structure.
 */

export const SITE_COLORS = {
  heroYellow: '#fdd500',
  obsidian: '#0f0f0c',
  obsidianSurface: '#141518',
  obsidianPanel: '#1a1b1f',
  warmIvory: '#f4efdf',
  creamSurface: '#f6f2e4',
  saffron: '#d9a441',
  saffronDeep: '#c98f2d',
  indigo: '#2c2a63',
  charcoal: '#242326',
  charcoalMuted: 'rgba(36, 35, 38, 0.82)',
  ivoryMuted: 'rgba(244, 239, 223, 0.72)',
  white: '#ffffff',
  cyan: '#00e5ff',
  magenta: '#ff1ed2',
} as const;

export const SITE_TYPOGRAPHY = {
  families: {
    display: "'Space Grotesk', system-ui, -apple-system, sans-serif",
    condensed: "'Barlow Semi Condensed', 'Space Grotesk', sans-serif",
    serif: "'Bodoni Moda', 'Bodoni 72', 'Playfair Display', Georgia, serif",
    mono: "'Space Mono', ui-monospace, SFMono-Regular, monospace",
  },
  weights: {
    serif: 500,
    body: 400,
    label: 600,
    display: 800,
  },
} as const;

export const SITE_LAYOUT = {
  containerMaxWidth: '1480px',
  pageGutter: 'clamp(1rem, 3.2vw, 3rem)',
  projectCardGridGapDesktop: 'clamp(1.25rem, 2.2vw, 2.35rem)',
  projectCardGridGapMobile: '1rem',
  buttonRadius: '0.54rem',
  cardNotchRadius: '16px',
} as const;

export const SITE_ANIMATIONS = {
  headingReveal: {
    duration: 0.6,
    overlayDuration: 0.6,
    stagger: 0.15,
    overlayDelay: 0.24,
    ease: 'power2.out',
    overlayEase: 'power2.inOut',
    start: 'top 88%',
    accentColor: SITE_COLORS.saffron,
  },
  helmetHover: {
    duration: 0.48,
    ease: 'power2.out',
  },
  projectsParallax: {
    desktopOffsetPx: 52,
    mobileOffsetPx: 22,
  },
} as const;

export const SITE_ASSETS = {
  heroDeck: '/assets/cybrdeck.webp',
  flipperHardware: '/assets/flipper-zero-orange.webp',
  footerPortrait: '/assets/shaheem-cutout.png',
  maskedProfile: '/assets/shaheem-with-mask.png',
  unmaskedProfile: '/assets/shaheem-cutout.png',
} as const;

export const SITE_CONTENT = {
  identity: {
    brandName: 'SHAHEEM',
    fullName: 'Muhammed Shaheem',
    roleLine: 'CYBERDECK / SYSTEMS / AI WORKFLOWS',
    location: 'Kerala, India',
  },
  aboutClimax: {
    lines: [
      { text: 'REDEFINING WORKFLOWS,', accent: false },
      { text: 'SECURING SYSTEMS,', accent: false },
      { text: 'BUILDING LINUX TOOLS,', accent: true },
      { text: 'CRAFTING FAST INTERFACES.', accent: false },
    ],
  },
  dualProfile: {
    left: {
      serifWord: 'ON',
      sansWord: 'SYSTEMS',
      description: 'Low-level Linux tooling, automation scripts, and hardware-driven workflows.',
      targetHref: '#projects',
      ariaLabel: 'Jump to Systems & Selected Work',
    },
    right: {
      serifWord: 'BEYOND THE',
      sansWord: 'SURFACE',
      description: 'Cybersecurity exploration, intelligent assistants, and creative software craft.',
      targetHref: '#featured',
      ariaLabel: 'Jump to Featured Work',
    },
  },
  projects: {
    bannerEyebrow: 'PROJECTS',
    headingPrefix: 'SELECTED',
    headingAccent: 'WORK',
    introCopy:
      'Systems, automation, security experiments, and custom developer tools built across Linux, Python, TypeScript, and modern web interfaces.',
    closingStatement:
      'EACH PROJECT SOLVES A REAL PROBLEM AND EXPLORES A NEW SYSTEM BOUNDARY.',
    ctaLabel: 'VIEW ALL REPOS',
  },
  featured: {
    eyebrow: 'FEATURED',
    headingTop: 'NEXT GEN',
    headingAccent: 'SYSTEMS',
    body: 'A closer look at CybrPlay, Linux desktop tooling, AI developer pipelines, and creative engineering systems crafted with speed and precision.',
  },
  domains: {
    headingTop: 'CORE',
    headingAccent: 'DOMAINS',
    subtitle: 'FOCUS AREAS ACROSS HARDWARE, LINUX, SECURITY, AND FULL-STACK SYSTEMS.',
  },
  socials: {
    headingLine1: 'WHAT AM I',
    headingLine2: 'BUILDING NEXT',
    sublabel: '@SHAHEEMP76M // SYSTEMS, LAB NOTES & OPEN SOURCE',
  },
  footer: {
    headlineLine1: 'ALWAYS CRAFTING',
    headlineLine2: 'BETTER SYSTEMS.',
    tagline: 'LINING UP CODE, LINUX, AND HARDWARE WITH PRECISION.',
    credits: 'PORTFOLIO // MUHAMMED SHAHEEM',
    backToTopLabel: 'BACK TO TOP',
  },
} as const;
