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

export const CONTACT_SUBJECT = "Portfolio Contact — Let's Build Something";

/**
 * Builds a properly encoded mailto URL using CONTACT_EMAIL when configured,
 * without inventing any placeholder recipient if CONTACT_EMAIL is null.
 */
export function buildContactMailtoHref(email: string | null = CONTACT_EMAIL): string {
  const recipient = email?.trim() ?? '';
  return `mailto:${recipient}?subject=${encodeURIComponent(CONTACT_SUBJECT)}`;
}

export const SOCIAL_LINKS: readonly SocialLinkConfig[] = [
  {
    id: 'github',
    label: 'GITHUB',
    href: 'https://github.com/Shaheemp76m',
  },
  {
    id: 'linkedin',
    label: 'LINKEDIN',
    href: 'https://www.linkedin.com/in/shaheem-muhammed-p-b4b298270F',
  },
  {
    id: 'instagram',
    label: 'INSTAGRAM',
    href: 'https://www.instagram.com/sh4.h.eem?gwpx=bHF4ZWdubW1iNWd0',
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
