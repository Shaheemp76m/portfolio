import cybrplayImg from '../assets/projects/cybrplay.webp';
import cybrplayHoverImg from '../assets/projects/cybrplay-hover.webp';
import aegisImg from '../assets/collage/multi-crt-glitch-workstation.jpg';
import geothermImg from '../assets/projects/geotherm-x.webp';
import hyprCloudImg from '../assets/collage/laptop-phone-code-grain.jpg';
import agsBarImg from '../assets/projects/ags-bar.webp';
import oracleImg from '../assets/collage/green-code-monitor-glasses.jpg';
import archBackupImg from '../assets/projects/arch-backup.webp';

export interface ProjectEntry {
  id: string;
  title: string;
  year: string;
  summary: string;
  imageSrc: string;
  hoverImageSrc?: string;
  imageAlt: string;
  repoUrl: string;
  /** Desktop aspect ratio (width / height) for natural irregular column rhythm */
  aspectRatio: number;
  fit: 'cover' | 'contain';
  objectPosition?: string;
  featured?: boolean;
  editorialVisual?: boolean;
}

export const GITHUB_REPOS_URL = 'https://github.com/Shaheemp76m?tab=repositories';

export const SELECTED_PROJECTS: ProjectEntry[] = [
  {
    id: 'cybrplay',
    title: 'CybrPlay',
    year: '2026',
    summary: 'Cyber-themed Linux audio visualizer powered by Python, Raylib, CAVA, and MPRIS.',
    imageSrc: cybrplayImg,
    hoverImageSrc: cybrplayHoverImg,
    imageAlt: 'CybrPlay real-time CAVA audio spectrum visualizer window running on Linux',
    repoUrl: 'https://github.com/Shaheemp76m/CybrPlay',
    aspectRatio: 407 / 382,
    fit: 'cover',
    objectPosition: 'center center',
    featured: true,
  },
  {
    id: 'aegis-intelligence',
    title: 'Aegis Intelligence',
    year: '2026',
    summary: 'Local-first Python AI development operations backend integrating CLI tooling, n8n, and Telegram.',
    imageSrc: aegisImg,
    imageAlt: 'Multi-monitor systems operator workstation visualizing live telemetry data streams',
    repoUrl: 'https://github.com/Shaheemp76m/aegis-intelligence',
    aspectRatio: 407 / 446,
    fit: 'cover',
    objectPosition: 'center 42%',
    editorialVisual: true,
  },
  {
    id: 'geotherm-x',
    title: 'Geotherm-X',
    year: '2026',
    summary: 'Interactive scroll-controlled web exploration of geothermal energy extraction and turbine engineering.',
    imageSrc: geothermImg,
    imageAlt: 'Exploded mechanical 3D render of the Geotherm-X geothermal turbine assembly',
    repoUrl: 'https://github.com/Shaheemp76m/geothermal-plant',
    aspectRatio: 407 / 374,
    fit: 'cover',
    objectPosition: 'center center',
  },
  {
    id: 'hypr-phone-cloud',
    title: 'Hypr Phone Cloud',
    year: '2026',
    summary: 'Toggleable SSHFS Android storage mounting on Hyprland via Rofi prompt and hotspot IP detection.',
    imageSrc: hyprCloudImg,
    imageAlt: 'Mobile device held beside a Linux laptop displaying shell and web code',
    repoUrl: 'https://github.com/Shaheemp76m/hypr-phone-cloud',
    aspectRatio: 407 / 411,
    fit: 'cover',
    objectPosition: 'center center',
    editorialVisual: true,
  },
  {
    id: 'ags-bar',
    title: 'AGS Bar',
    year: '2026',
    summary: 'Custom TypeScript and SCSS desktop status bar built with AGS for Arch Linux and Hyprland.',
    imageSrc: agsBarImg,
    imageAlt: 'Arch Linux Hyprland desktop featuring custom top AGS bar status pills and telemetry widgets',
    repoUrl: 'https://github.com/Shaheemp76m/ags-bar',
    aspectRatio: 407 / 394,
    fit: 'cover',
    objectPosition: 'center top',
  },
  {
    id: 'oracle-cli',
    title: 'Oracle CLI',
    year: '2026',
    summary: 'Minimal shell-native AI assistant rendering Glow-formatted Markdown directly inside the terminal.',
    imageSrc: oracleImg,
    imageAlt: 'Dark workstation monitor streaming terminal output behind backlit keyboard and glasses',
    repoUrl: 'https://github.com/Shaheemp76m/Oracle',
    aspectRatio: 407 / 436,
    fit: 'cover',
    objectPosition: 'center 35%',
    editorialVisual: true,
  },
  {
    id: 'arch-backup',
    title: 'Arch Backup',
    year: '2026',
    summary: 'Timestamped Arch Linux snapshot utility archiving dotfiles, package lists, and systemd states.',
    imageSrc: archBackupImg,
    imageAlt: 'Terminal workflow scripting automated Arch Linux dotfiles and backup paths in Neovim',
    repoUrl: 'https://github.com/Shaheemp76m/Arch-backup-script',
    aspectRatio: 407 / 368,
    fit: 'cover',
    objectPosition: 'left 22%',
  },
  {
    id: 'security-rf-lab',
    title: 'RF & Security Lab',
    year: '2025',
    summary: 'Hands-on hardware tooling, wireless experiments, and low-level security exploration.',
    imageSrc: '/assets/flipper-zero-orange.webp',
    imageAlt: 'Orange Flipper Zero portable hardware multi-tool for wireless and RF security research',
    repoUrl: 'https://github.com/Shaheemp76m',
    aspectRatio: 407 / 408,
    fit: 'contain',
    objectPosition: 'center center',
    editorialVisual: true,
  },
];
