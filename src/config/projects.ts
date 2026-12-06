import cybrplayHoverImg from '../assets/projects/cybrplay-hover.webp';
import geothermHoverImg from '../assets/projects/geotherm-x.webp';
import agsBarHoverImg from '../assets/projects/ags-bar.webp';
import archBackupHoverImg from '../assets/projects/arch-backup.webp';
import aegisHoverImg from '../assets/collage/multi-crt-glitch-workstation.jpg';
import hyprCloudHoverImg from '../assets/collage/laptop-phone-code-grain.jpg';
import oracleCliHoverImg from '../assets/collage/green-code-monitor-glasses.jpg';
import rfLabHoverImg from '../assets/collage/vulnerability-exploit-crt-screen.jpg';

export interface ProjectEntry {
  id: string;
  title: string;
  year: string;
  summary: string;
  repoUrl: string;
  /** Transparent-alpha helmet asset displayed at rest inside the notched frame */
  helmetImage: string;
  /** Full-bleed project visual revealed organically via top-down bubble clip on hover */
  hoverImage: string;
  /** Desktop aspect ratio (width / height) for natural irregular column rhythm */
  aspectRatio: number;
  featured?: boolean;
}

export const GITHUB_REPOS_URL = 'https://github.com/Shaheemp76m?tab=repositories';

export const SELECTED_PROJECTS: ProjectEntry[] = [
  {
    id: 'cybrplay',
    title: 'CybrPlay',
    year: '2026',
    summary: 'Cyber-themed Linux audio visualizer powered by Python, Raylib, CAVA, and MPRIS.',
    repoUrl: 'https://github.com/Shaheemp76m/CybrPlay',
    helmetImage: '/assets/helmets/cybrplay.png',
    hoverImage: cybrplayHoverImg,
    aspectRatio: 407 / 382,
    featured: true,
  },
  {
    id: 'aegis-intelligence',
    title: 'Aegis Intelligence',
    year: '2026',
    summary: 'Local-first Python AI development operations backend integrating CLI tooling, n8n, and Telegram.',
    repoUrl: 'https://github.com/Shaheemp76m/aegis-intelligence',
    helmetImage: '/assets/helmets/aegis-intelligence.png',
    hoverImage: aegisHoverImg,
    aspectRatio: 407 / 462,
  },
  {
    id: 'geotherm-x',
    title: 'Geotherm-X',
    year: '2026',
    summary: 'Interactive scroll-controlled web exploration of geothermal energy extraction and turbine engineering.',
    repoUrl: 'https://github.com/Shaheemp76m/geothermal-plant',
    helmetImage: '/assets/helmets/geotherm-x.png',
    hoverImage: geothermHoverImg,
    aspectRatio: 407 / 364,
  },
  {
    id: 'hypr-phone-cloud',
    title: 'Hypr Phone Cloud',
    year: '2026',
    summary: 'Toggleable SSHFS Android storage mounting on Hyprland via Rofi prompt and hotspot IP detection.',
    repoUrl: 'https://github.com/Shaheemp76m/hypr-phone-cloud',
    helmetImage: '/assets/helmets/hypr-phone-cloud.png',
    hoverImage: hyprCloudHoverImg,
    aspectRatio: 407 / 428,
  },
  {
    id: 'ags-bar',
    title: 'AGS Bar',
    year: '2026',
    summary: 'Custom TypeScript and SCSS desktop status bar built with AGS for Arch Linux and Hyprland.',
    repoUrl: 'https://github.com/Shaheemp76m/ags-bar',
    helmetImage: '/assets/helmets/ags-bar.png',
    hoverImage: agsBarHoverImg,
    aspectRatio: 407 / 404,
  },
  {
    id: 'oracle-cli',
    title: 'Oracle CLI',
    year: '2026',
    summary: 'Minimal shell-native AI assistant rendering Glow-formatted Markdown directly inside the terminal.',
    repoUrl: 'https://github.com/Shaheemp76m/Oracle',
    helmetImage: '/assets/helmets/oracle-cli.png',
    hoverImage: oracleCliHoverImg,
    aspectRatio: 407 / 436,
  },
  {
    id: 'arch-backup',
    title: 'Arch Backup',
    year: '2026',
    summary: 'Timestamped Arch Linux snapshot utility archiving dotfiles, package lists, and systemd states.',
    repoUrl: 'https://github.com/Shaheemp76m/Arch-backup-script',
    helmetImage: '/assets/helmets/arch-backup.png',
    hoverImage: archBackupHoverImg,
    aspectRatio: 407 / 372,
  },
  {
    id: 'security-rf-lab',
    title: 'RF & Security Lab',
    year: '2025',
    summary: 'Hands-on hardware tooling, wireless experiments, and low-level security exploration.',
    repoUrl: 'https://github.com/Shaheemp76m',
    helmetImage: '/assets/helmets/security-rf-lab.png',
    hoverImage: rfLabHoverImg,
    aspectRatio: 407 / 412,
  },
];
