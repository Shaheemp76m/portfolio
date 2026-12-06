import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { attachHeadingReveal } from '../../animations/headingReveal';
import { attachImageReveal } from '../../animations/imageReveal';
import { SITE_COLORS } from '../../config/site';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { CollagePlaceholder } from './CollagePlaceholder';
import systemsLabImg from '../../assets/collage/retro-crt-terminal-desk.jpg';
import architectureImg from '../../assets/collage/php-mysql-code-macro.jpg';
import selectedBuildImg from '../../assets/collage/hacking-art-of-exploitation-keyboard.jpg';
import prototypeImg from '../../assets/collage/nano-editor-backlit-keyboard.jpg';
import interfaceStudyImg from '../../assets/collage/raspberry-pi-adafruit-touchscreen.jpg';
import fieldNotesImg from '../../assets/collage/wireframe-hand-crt-artwork.jpg';
import hardwareLabImg from '../../assets/collage/esp32-breadboard-health-monitor.jpg';
import explorationImg from '../../assets/collage/geolocation-json-silhouette.jpg';
import experimentImg from '../../assets/collage/termux-mobile-linux-terminal.jpg';

gsap.registerPlugin(ScrollTrigger);

/**
 * Editorial image-and-text collage following the oversized statement section.
 * Desktop/tablet: pinned horizontal drift scrubbed by vertical scroll while transitioning
 * from deep charcoal (#1D1E19) into Warm Ivory (#F4EFDF).
 * Mobile: recomposed into an asymmetric vertical editorial layout without horizontal pinning.
 */
export function EditorialCollage() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;

    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      if (reducedMotion) {
        gsap.set(section, {
          backgroundColor: '#f4efdf',
          color: '#242326',
          '--collage-label': '#2c2a63',
          '--collage-contour': 'rgba(170, 164, 151, 0.32)',
        } as gsap.TweenVars);
        return;
      }

      // Desktop & Tablet (>= 768px): Horizontal scroll-driven collage + light background shift
      mm.add('(min-width: 768px)', () => {
        gsap.set(section, {
          backgroundColor: '#1d1e19',
          color: '#f4efdf',
          '--collage-label': '#aaa497',
          '--collage-contour': 'rgba(170, 164, 151, 0.14)',
        } as gsap.TweenVars);

        const getScrollWidth = () =>
          Math.max(0, track.scrollWidth - window.innerWidth);

        const items = Array.from(
          track.querySelectorAll<HTMLElement>('.collage-item, .collage-quote-block'),
        );

        const horizontalTl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: () => `+=${Math.max(1600, getScrollWidth() * 1.15)}`,
            pin: true,
            pinSpacing: true,
            scrub: 0.7,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            refreshPriority: -1,
          },
        });

        horizontalTl
          .to(
            track,
            {
              x: () => -getScrollWidth(),
              ease: 'none',
              duration: 1,
            },
            0,
          )
          .to(
            section,
            {
              backgroundColor: '#f4efdf',
              color: '#242326',
              '--collage-label': '#2c2a63',
              '--collage-contour': 'rgba(170, 164, 151, 0.32)',
              ease: 'power1.inOut',
              duration: 0.34,
            } as gsap.TweenVars,
            0.08,
          );

        // Subtle vertical parallax offsets tied to horizontal progress
        items.forEach((item, index) => {
          const offset = index % 2 === 0 ? -18 : 18;
          horizontalTl.fromTo(
            item,
            { y: offset },
            { y: -offset, ease: 'none', duration: 1 },
            0,
          );
        });
      });

      // Mobile (< 768px): Asymmetric vertical composition with smooth dark-to-ivory transition
      mm.add('(max-width: 767px)', () => {
        gsap.set(section, {
          backgroundColor: '#1d1e19',
          color: '#f4efdf',
          '--collage-label': '#aaa497',
          '--collage-contour': 'rgba(170, 164, 151, 0.16)',
        } as gsap.TweenVars);

        gsap.to(section, {
          backgroundColor: '#f4efdf',
          color: '#242326',
          '--collage-label': '#2c2a63',
          '--collage-contour': 'rgba(170, 164, 151, 0.32)',
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top 75%',
            end: 'top 15%',
            scrub: 0.5,
          },
        } as gsap.TweenVars);

        const mobileItems = Array.from(
          track.querySelectorAll<HTMLElement>('.collage-item-surface'),
        );
        mobileItems.forEach((surface) => {
          attachImageReveal(surface, {
            color: SITE_COLORS.saffron,
            reducedMotion,
          });
        });
      });

      // Block-wipe reveals on editorial quote texts across all viewports
      const quoteCleanups = Array.from(
        track.querySelectorAll<HTMLElement>('.collage-quote-text'),
      ).map((quoteEl) =>
        attachHeadingReveal(quoteEl, {
          color: SITE_COLORS.saffron,
          reducedMotion,
        }),
      );

      // Clean elliptical image reveal for opening frames on desktop horizontal entry
      const surfaceCleanups = Array.from(
        track.querySelectorAll<HTMLElement>('.collage-item-surface'),
      )
        .slice(0, 3)
        .map((surface, idx) =>
          attachImageReveal(surface, {
            triggerEl: section,
            color: SITE_COLORS.saffron,
            delay: idx * 0.1,
            reducedMotion,
          }),
        );

      return () => {
        quoteCleanups.forEach((fn) => fn());
        surfaceCleanups.forEach((fn) => fn());
      };
    }, sectionRef);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      className="editorial-collage-section"
      id="collage"
      aria-label="Editorial visual archive"
    >
      {/* Subtle architectural contour lines across the collage backdrop */}
      <svg
        className="editorial-collage-contours"
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M -60,210 C 260,80 510,370 840,220 C 1140,85 1380,320 1680,190"
          stroke="var(--collage-contour)"
          strokeWidth="1.1"
        />
        <path
          d="M 140,860 C 310,560 680,690 890,460 C 1120,210 1350,520 1620,420"
          stroke="var(--collage-contour)"
          strokeWidth="1.1"
        />
        <ellipse
          cx="460"
          cy="520"
          rx="230"
          ry="150"
          transform="rotate(-18 460 520)"
          stroke="var(--collage-contour)"
          strokeWidth="1.1"
        />
        <ellipse
          cx="1210"
          cy="660"
          rx="260"
          ry="170"
          transform="rotate(14 1210 660)"
          stroke="var(--collage-contour)"
          strokeWidth="1.1"
        />
      </svg>

      <div ref={trackRef} className="editorial-collage-track">
        {/* Opening portrait placeholder */}
        <CollagePlaceholder
          label="SYSTEMS LAB, 2024"
          aspectRatio="4 / 5"
          className="collage-pos--1"
          imageSrc={systemsLabImg}
          imageAlt="Vintage CRT terminal running diagnostic output alongside mechanical keyboards"
          objectPosition="center 45%"
        />

        {/* Staggered lower-left square */}
        <CollagePlaceholder
          label="ARCHITECTURE, 2024"
          aspectRatio="1 / 1"
          className="collage-pos--2"
          imageSrc={architectureImg}
          imageAlt="Close-up of PHP and SQL source code on a dark editor screen"
          objectPosition="center center"
        />

        {/* Editorial serif quote #1 */}
        <div className="collage-quote-block collage-pos--quote-1">
          <p className="collage-quote-text">
            Curiosity begins by asking how systems behave beneath the surface, and
            grows by building them from scratch.
          </p>
          <span className="collage-quote-accent" aria-hidden="true" />
        </div>

        {/* Central large square showcase placeholder */}
        <CollagePlaceholder
          label="SELECTED BUILD, 2025"
          aspectRatio="1 / 1.04"
          className="collage-pos--3"
          imageSrc={selectedBuildImg}
          imageAlt="Hacking: The Art of Exploitation book resting on an amber backlit keyboard"
          objectPosition="center center"
        />

        {/* Upper-right compact square */}
        <CollagePlaceholder
          label="PROTOTYPE 04, 2024"
          aspectRatio="1 / 1"
          className="collage-pos--4"
          imageSrc={prototypeImg}
          imageAlt="Terminal code open in nano above a backlit laptop keyboard"
          objectPosition="center center"
        />

        {/* Lower-middle landscape study */}
        <CollagePlaceholder
          label="INTERFACE STUDY, 2025"
          aspectRatio="5 / 4"
          className="collage-pos--5"
          imageSrc={interfaceStudyImg}
          imageAlt="Raspberry Pi with Adafruit touchscreen inside an acrylic enclosure"
          objectPosition="center center"
        />

        {/* Mid-right staggered vertical */}
        <CollagePlaceholder
          label="FIELD NOTES, 2024"
          aspectRatio="1 / 1.08"
          className="collage-pos--6"
          imageSrc={fieldNotesImg}
          imageAlt="Wireframe hand reaching out of a retro monitor toward a human hand"
          objectPosition="center 50%"
        />

        {/* Lower-right compact portrait */}
        <CollagePlaceholder
          label="HARDWARE LAB, 2024"
          aspectRatio="4 / 5"
          className="collage-pos--7"
          imageSrc={hardwareLabImg}
          imageAlt="Breadboard sensor prototype in front of embedded C++ and TensorFlow code"
          objectPosition="center 72%"
        />

        {/* Far-right large vertical portrait */}
        <CollagePlaceholder
          label="EXPLORATION, 2025"
          aspectRatio="3 / 4"
          className="collage-pos--8"
          imageSrc={explorationImg}
          imageAlt="Silhouette standing before projected JSON geolocation investigation data"
          objectPosition="center 35%"
        />

        {/* Editorial serif quote #2 */}
        <div className="collage-quote-block collage-pos--quote-2">
          <p className="collage-quote-text">
            Every interface is an experiment in clarity, structure, and deliberate
            visual rhythm.
          </p>
          <span className="collage-quote-accent" aria-hidden="true" />
        </div>

        {/* Closing square placeholder */}
        <CollagePlaceholder
          label="EXPERIMENT 07, 2025"
          aspectRatio="1 / 1"
          className="collage-pos--9"
          imageSrc={experimentImg}
          imageAlt="Mobile Linux Termux session installing packages on an Android device"
          objectPosition="center 26%"
        />
      </div>
    </section>
  );
}
