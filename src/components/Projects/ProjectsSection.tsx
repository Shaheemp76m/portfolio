import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import bannerImg from '../../assets/projects/workspace-banner.webp';
import { GITHUB_REPOS_URL, SELECTED_PROJECTS, type ProjectEntry } from '../../config/projects';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { ProjectCard } from './ProjectCard';

gsap.registerPlugin(ScrollTrigger);

/** Splits projects into 4 balanced vertical column stacks on desktop. */
function splitIntoColumns(
  projects: ProjectEntry[],
  columnCount: number,
): Array<Array<{ project: ProjectEntry; index: number }>> {
  const columns: Array<Array<{ project: ProjectEntry; index: number }>> = Array.from(
    { length: columnCount },
    () => [],
  );
  projects.forEach((project, index) => {
    columns[index % columnCount].push({ project, index });
  });
  return columns;
}

/**
 * Editorial Selected Work gallery inspired by the asymmetric 4-column showcase:
 * full-width dark workspace banner, dual sans/serif heading + supporting copy,
 * staggered 4-column outlined gallery cards with bottom-right notched captions,
 * centered closing serif statement, and compact Saffron CTA.
 */
export function ProjectsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const columns = splitIntoColumns(SELECTED_PROJECTS, 4);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;

    const ctx = gsap.context(() => {
      const header = section.querySelector<HTMLElement>('.proj-header');
      const cards = gsap.utils.toArray<HTMLElement>('[data-proj-card]', section);
      const closing = section.querySelector<HTMLElement>('.proj-closing');

      if (header) {
        gsap.from(header.children, {
          y: 26,
          opacity: 0,
          duration: 0.72,
          stagger: 0.12,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: header,
            start: 'top 86%',
            once: true,
            refreshPriority: -2,
          },
        });
      }

      if (cards.length > 0) {
        gsap.from(cards, {
          y: 28,
          opacity: 0,
          duration: 0.58,
          stagger: 0.05,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.proj-grid',
            start: 'top 86%',
            once: true,
            refreshPriority: -2,
          },
        });
      }

      if (closing) {
        gsap.from(closing.children, {
          y: 22,
          opacity: 0,
          duration: 0.68,
          stagger: 0.12,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: closing,
            start: 'top 88%',
            once: true,
            refreshPriority: -2,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="proj-section"
      aria-labelledby="projects-heading"
    >
      {/* Full-width photographic transition banner above heading block */}
      <div className="proj-banner-wrap">
        <img
          src={bannerImg}
          alt="Arch Linux and Hyprland dual-pane Neovim development environment displaying CybrPlay renderer and window bindings"
          loading="eager"
          decoding="async"
          className="proj-banner-img"
        />
        <div className="proj-banner-fade-top" aria-hidden="true" />
        <div className="proj-banner-fade-bottom" aria-hidden="true" />
      </div>

      {/* Main dark architectural gallery surface */}
      <div className="proj-container">
        <header className="proj-header">
          <div className="proj-heading-group">
            <h2 id="projects-heading" className="proj-heading">
              <span className="proj-heading-sans">PROJECTS</span>
              <span className="proj-heading-serif">SELECTED WORK</span>
            </h2>
          </div>

          <div className="proj-intro-wrap">
            <p className="proj-intro">
              A collection of systems, experiments and tools built through
              curiosity, technical exploration and hands-on engineering.
            </p>
          </div>
        </header>

        <div className="proj-grid" role="list" aria-label="Selected projects">
          {columns.map((colProjects, colIdx) => (
            <div
              key={colIdx}
              className={`proj-col proj-col--${colIdx + 1}`}
              role="presentation"
            >
              {colProjects.map(({ project, index }) => (
                <div
                  key={project.id}
                  role="listitem"
                  className={`proj-grid-item ${index % 2 === 1 ? 'proj-grid-item--mobile-col2' : ''}`}
                  style={{ '--proj-order': index } as React.CSSProperties}
                >
                  <ProjectCard project={project} columnIndex={colIdx} />
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Closing centered statement + compact Saffron CTA */}
        <div className="proj-closing">
          <p className="proj-closing-statement">
            MORE IDEAS. MORE EXPERIMENTS. MORE TO BUILD.
          </p>
          <a
            href={GITHUB_REPOS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="proj-closing-cta"
          >
            <span>EXPLORE MY WORK</span>
            <span className="proj-closing-arrow" aria-hidden="true">
              &#8599;
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
