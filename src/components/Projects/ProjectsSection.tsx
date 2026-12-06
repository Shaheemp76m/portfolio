import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { GITHUB_REPOS_URL, SELECTED_PROJECTS, type ProjectEntry } from '../../config/projects';
import { SITE_CONTENT } from '../../config/site';
import { useHeadingReveal } from '../../hooks/useHeadingReveal';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { ProjectCard } from './ProjectCard';

gsap.registerPlugin(ScrollTrigger);

interface ColumnMotionProfile {
  fromY: number;
  toY: number;
  start: string;
  end: string;
}

const DESKTOP_COLUMN_MOTION: readonly ColumnMotionProfile[] = [
  // Odd columns move slower
  { fromY: 18, toY: -18, start: 'top 96%', end: 'bottom 18%' },
  // Even columns move noticeably faster
  { fromY: 196, toY: -36, start: 'top bottom', end: 'bottom 12%' },
  // Odd column 3 slower with slight phase variation
  { fromY: 42, toY: -18, start: 'top 92%', end: 'bottom 20%' },
  // Even column 4 noticeably faster with distinct phase
  { fromY: 168, toY: -30, start: 'top 98%', end: 'bottom 14%' },
];

const COMPACT_COLUMN_MOTION: readonly ColumnMotionProfile[] = [
  { fromY: 12, toY: -12, start: 'top 96%', end: 'bottom 20%' },
  { fromY: 108, toY: -24, start: 'top bottom', end: 'bottom 14%' },
];

/** Splits projects cleanly into `columnCount` vertical column stacks preserving odd/even rhythm. */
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
 * Editorial Selected Work gallery featuring scroll-scrubbed staggered vertical
 * parallax (odd columns slow, even columns noticeably faster), SVG notched
 * card frames, centered closing statement, and compact Saffron CTA.
 */
export function ProjectsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useHeadingReveal(headingRef);

  const [columnCount, setColumnCount] = useState<number>(() =>
    typeof window !== 'undefined' && window.innerWidth >= 1024 ? 4 : 2,
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const syncCols = () => setColumnCount(mq.matches ? 4 : 2);
    syncCols();
    mq.addEventListener('change', syncCols);
    return () => mq.removeEventListener('change', syncCols);
  }, []);

  const columns = splitIntoColumns(SELECTED_PROJECTS, columnCount);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const grid = gridRef.current;
    if (!section || !grid) return;

    const colNodes = gsap.utils.toArray<HTMLElement>('[data-proj-col]', grid);

    if (reducedMotion) {
      gsap.set(colNodes, { clearProps: 'transform' });
      return;
    }

    const ctx = gsap.context(() => {
      const profiles =
        columnCount === 4 ? DESKTOP_COLUMN_MOTION : COMPACT_COLUMN_MOTION;

      colNodes.forEach((colEl, colIdx) => {
        const profile = profiles[colIdx] ?? profiles[colIdx % 2];
        gsap.fromTo(
          colEl,
          { y: profile.fromY },
          {
            y: profile.toY,
            ease: 'none',
            scrollTrigger: {
              trigger: grid,
              start: profile.start,
              end: profile.end,
              scrub: true,
              invalidateOnRefresh: true,
              refreshPriority: -2,
            },
          },
        );
      });

      const introWrap = section.querySelector<HTMLElement>('.proj-intro-wrap');
      if (introWrap) {
        gsap.from(introWrap, {
          y: 18,
          opacity: 0,
          duration: 0.6,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: introWrap,
            start: 'top 90%',
            once: true,
            refreshPriority: -2,
          },
        });
      }

      const closing = section.querySelector<HTMLElement>('.proj-closing');
      if (closing) {
        gsap.from(closing.children, {
          y: 20,
          opacity: 0,
          duration: 0.62,
          stagger: 0.1,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: closing,
            start: 'top 90%',
            once: true,
            refreshPriority: -2,
          },
        });
      }
    }, sectionRef);

    const rafId = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      cancelAnimationFrame(rafId);
      ctx.revert();
    };
  }, [columnCount, reducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="projects"
      className={`proj-section ${reducedMotion ? 'proj-section--reduced' : ''}`}
      aria-labelledby="projects-heading"
    >
      <div className="proj-container">
        <header className="proj-header">
          <div className="proj-heading-group">
            <h2 ref={headingRef} id="projects-heading" className="proj-heading">
              <span className="proj-heading-sans">{SITE_CONTENT.projects.headingPrefix}</span>
              <span className="proj-heading-serif">{SITE_CONTENT.projects.headingAccent}</span>
            </h2>
          </div>

          <div className="proj-intro-wrap">
            <p className="proj-intro">{SITE_CONTENT.projects.introCopy}</p>
          </div>
        </header>

        <div
          ref={gridRef}
          className={`proj-grid proj-grid--cols-${columnCount}`}
          role="list"
          aria-label="Selected projects"
        >
          {columns.map((colProjects, colIdx) => (
            <div
              key={`${columnCount}-${colIdx}`}
              data-proj-col
              className={`proj-col proj-col--${colIdx + 1}`}
              role="presentation"
            >
              {colProjects.map(({ project }) => (
                <div key={project.id} role="listitem" className="proj-grid-item">
                  <ProjectCard project={project} />
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Closing centered statement + supporting line + compact Saffron CTA */}
        <div className="proj-closing">
          <p className="proj-closing-statement">
            MORE IDEAS. MORE EXPERIMENTS. MORE TO BUILD.
          </p>
          <p className="proj-closing-support">
            Explore source repositories, system scripts, and ongoing technical work.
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
