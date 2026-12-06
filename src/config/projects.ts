export interface ProjectEntry {
  id: string;
  title: string;
  year: string;
  /** Primary hover reveal image slot — accepts any CSS color, image URL, or static import */
  imagePrimary: string;
  /** Secondary image slot — kept independently configurable for each project */
  imageSecondary: string;
  /** Destination URL for the project card */
  href: string;
  /** Desktop aspect ratio (width / height) preserving column stagger rhythm */
  aspectRatio: number;
  featured?: boolean;
}

export const GITHUB_REPOS_URL = 'https://github.com/Shaheemp76m?tab=repositories';

/** Default dummy colors — replace per-project `imagePrimary` / `imageSecondary` anytime */
export const DUMMY_PRIMARY_SAFFRON = '#d9a441';
export const DUMMY_SECONDARY_INDIGO = '#2c2a63';

export const SELECTED_PROJECTS: ProjectEntry[] = [
  {
    id: 'cybrplay',
    title: 'CybrPlay',
    year: '2026',
    imagePrimary: DUMMY_PRIMARY_SAFFRON,
    imageSecondary: DUMMY_SECONDARY_INDIGO,
    href: 'https://github.com/Shaheemp76m/CybrPlay',
    aspectRatio: 407 / 382,
    featured: true,
  },
  {
    id: 'aegis-intelligence',
    title: 'Aegis Intelligence',
    year: '2026',
    imagePrimary: DUMMY_PRIMARY_SAFFRON,
    imageSecondary: DUMMY_SECONDARY_INDIGO,
    href: 'https://github.com/Shaheemp76m/aegis-intelligence',
    aspectRatio: 407 / 462,
  },
  {
    id: 'geotherm-x',
    title: 'Geotherm-X',
    year: '2026',
    imagePrimary: DUMMY_PRIMARY_SAFFRON,
    imageSecondary: DUMMY_SECONDARY_INDIGO,
    href: 'https://github.com/Shaheemp76m/geothermal-plant',
    aspectRatio: 407 / 364,
  },
  {
    id: 'hypr-phone-cloud',
    title: 'Hypr Phone Cloud',
    year: '2026',
    imagePrimary: DUMMY_PRIMARY_SAFFRON,
    imageSecondary: DUMMY_SECONDARY_INDIGO,
    href: 'https://github.com/Shaheemp76m/hypr-phone-cloud',
    aspectRatio: 407 / 428,
  },
  {
    id: 'ags-bar',
    title: 'AGS Bar',
    year: '2026',
    imagePrimary: DUMMY_PRIMARY_SAFFRON,
    imageSecondary: DUMMY_SECONDARY_INDIGO,
    href: 'https://github.com/Shaheemp76m/ags-bar',
    aspectRatio: 407 / 404,
  },
  {
    id: 'oracle-cli',
    title: 'Oracle CLI',
    year: '2026',
    imagePrimary: DUMMY_PRIMARY_SAFFRON,
    imageSecondary: DUMMY_SECONDARY_INDIGO,
    href: 'https://github.com/Shaheemp76m/Oracle',
    aspectRatio: 407 / 436,
  },
  {
    id: 'arch-backup',
    title: 'Arch Backup',
    year: '2026',
    imagePrimary: DUMMY_PRIMARY_SAFFRON,
    imageSecondary: DUMMY_SECONDARY_INDIGO,
    href: 'https://github.com/Shaheemp76m/Arch-backup-script',
    aspectRatio: 407 / 372,
  },
  {
    id: 'security-rf-lab',
    title: 'RF & Security Lab',
    year: '2025',
    imagePrimary: DUMMY_PRIMARY_SAFFRON,
    imageSecondary: DUMMY_SECONDARY_INDIGO,
    href: 'https://github.com/Shaheemp76m',
    aspectRatio: 407 / 412,
  },
];
