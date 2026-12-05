export interface SocialLinkConfig {
  id: 'github' | 'linkedin' | 'instagram' | 'youtube';
  label: string;
  href: string | null;
}

/**
 * Isolated contact & social configuration.
 * Add your email and social profile URLs here when ready;
 * entries with `null` are omitted until configured.
 */
export const CONTACT_EMAIL: string | null = null;

export const SOCIAL_LINKS: readonly SocialLinkConfig[] = [
  {
    id: 'github',
    label: 'GITHUB',
    href: 'https://github.com/Shaheemp76m',
  },
  {
    id: 'linkedin',
    label: 'LINKEDIN',
    href: null,
  },
  {
    id: 'instagram',
    label: 'INSTAGRAM',
    href: null,
  },
  {
    id: 'youtube',
    label: 'YOUTUBE',
    href: null,
  },
] as const;

export const TECH_IDENTITY = [
  'LINUX',
  'PYTHON',
  'GIT',
  'GITHUB',
  'NETWORKING',
  'CYBERSECURITY',
] as const;
