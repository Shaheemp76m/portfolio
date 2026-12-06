import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SOCIAL_LINKS } from '../../config/contact';
import { SITE_COLORS } from '../../config/site';
import { useHeadingReveal } from '../../hooks/useHeadingReveal';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import maskIcon from '../../assets/socials/icon-mask.png';
import coffeeIcon from '../../assets/socials/icon-coffee.png';
import asteriskIcon from '../../assets/socials/icon-asterisk.png';
import androidIcon from '../../assets/socials/icon-android.png';
import linuxIcon from '../../assets/socials/icon-linux.png';
import socialBurpImg from '../../assets/socials/social-card-01-burp.jpg';
import socialTerminalImg from '../../assets/socials/social-card-02-terminal.jpg';
import socialOsintImg from '../../assets/socials/social-card-03-osint.jpg';
import socialGraphCodeImg from '../../assets/socials/social-card-04-graph-code.jpg';
import socialPeaceIdeImg from '../../assets/socials/social-card-05-peace-ide.jpg';
import socialArduinoImg from '../../assets/socials/social-card-06-arduino.jpg';
import socialTalkImg from '../../assets/socials/social-card-07-talk.jpg';

const SOCIALS_MARK_ICONS = [
  { src: maskIcon, alt: 'Hacker mask halftone emblem' },
  { src: coffeeIcon, alt: 'Coffee cup halftone emblem' },
  { src: asteriskIcon, alt: 'Asterisk starburst halftone emblem' },
  { src: androidIcon, alt: 'Android mascot halftone emblem' },
  { src: linuxIcon, alt: 'Linux Tux penguin halftone emblem' },
] as const;

gsap.registerPlugin(ScrollTrigger);

interface CardPose {
  scale: number;
  rotation: number;
  xPercent: number;
  y: number;
  zIndex: number;
}

const DESKTOP_FAN: readonly CardPose[] = [
  { scale: 0.78, rotation: -21, xPercent: -175, y: 74, zIndex: 1 },
  { scale: 0.85, rotation: -14, xPercent: -126, y: 42, zIndex: 2 },
  { scale: 0.935, rotation: -7, xPercent: -66, y: 14, zIndex: 3 },
  { scale: 1, rotation: 0, xPercent: 0, y: 0, zIndex: 10 },
  { scale: 0.935, rotation: 7, xPercent: 66, y: 14, zIndex: 3 },
  { scale: 0.85, rotation: 14, xPercent: 126, y: 42, zIndex: 2 },
  { scale: 0.78, rotation: 21, xPercent: 175, y: 74, zIndex: 1 },
];

const COMPACT_FAN: readonly CardPose[] = [
  { scale: 0.78, rotation: -19, xPercent: -112, y: 48, zIndex: 1 },
  { scale: 0.85, rotation: -13, xPercent: -78, y: 26, zIndex: 2 },
  { scale: 0.935, rotation: -6, xPercent: -40, y: 9, zIndex: 3 },
  { scale: 1, rotation: 0, xPercent: 0, y: 0, zIndex: 10 },
  { scale: 0.935, rotation: 6, xPercent: 40, y: 9, zIndex: 3 },
  { scale: 0.85, rotation: 13, xPercent: 78, y: 26, zIndex: 2 },
  { scale: 0.78, rotation: 19, xPercent: 112, y: 48, zIndex: 1 },
];

const SOCIAL_CARD_ITEMS = [
  {
    src: socialBurpImg,
    alt: 'Burp Suite HTTP proxy and intercepted request inspection',
    objectPosition: 'center center',
  },
  {
    src: socialTerminalImg,
    alt: 'Linux terminal session on dual monitors',
    objectPosition: 'center center',
  },
  {
    src: socialOsintImg,
    alt: 'Security & OSINT CLI tool running alongside Python code',
    objectPosition: 'center center',
  },
  {
    src: socialGraphCodeImg,
    alt: 'Obsidian knowledge graph next to Python automation script',
    objectPosition: 'center center',
  },
  {
    src: socialPeaceIdeImg,
    alt: 'Backlit laptop displaying IDE source code in dark workspace',
    objectPosition: 'center center',
  },
  {
    src: socialArduinoImg,
    alt: 'Arduino Uno hardware setup with VS Code React workspace',
    objectPosition: 'center 55%',
  },
  {
    src: socialTalkImg,
    alt: 'Live systems topology graph displayed during tech presentation',
    objectPosition: 'center 42%',
  },
] as const;

/**
 * Social / Connect section inspired by the interactive 7-card fanned deck:
 * scroll-triggered elastic spread from stacked stack into symmetric arch,
 * interactive card elevation on hover/focus, and configured-only social links.
 */
export function SocialConnectSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const introRef = useRef<HTMLParagraphElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [activeMarkIdx, setActiveMarkIdx] = useState(0);

  useEffect(() => {
    if (reducedMotion) {
      setActiveMarkIdx(0);
      return;
    }
    const id = window.setInterval(() => {
      setActiveMarkIdx((prev) => (prev + 1) % SOCIALS_MARK_ICONS.length);
    }, 650);
    return () => window.clearInterval(id);
  }, [reducedMotion]);

  useHeadingReveal(headingRef, { color: SITE_COLORS.indigo });
  useHeadingReveal(introRef, { color: SITE_COLORS.saffron, delay: 0.08 });

  const configuredSocials = SOCIAL_LINKS.filter(
    (item): item is { id: typeof item.id; label: string; href: string } =>
      Boolean(item.href),
  );

  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    const cards = gsap.utils.toArray<HTMLElement>('[data-social-card]', wrap);
    const masks = gsap.utils.toArray<HTMLElement>('[data-social-mask]', wrap);
    const links = gsap.utils.toArray<HTMLElement>('.socials-link', sectionRef.current);
    if (!cards.length) return;

    const getProfile = () =>
      window.innerWidth >= 1024 ? DESKTOP_FAN : COMPACT_FAN;

    cards.forEach((card, idx) => {
      const pose = getProfile()[idx];
      card.style.zIndex = String(pose.zIndex);
    });

    if (reducedMotion) {
      const profile = getProfile();
      cards.forEach((card, idx) => {
        const pose = profile[idx];
        gsap.set(card, {
          xPercent: pose.xPercent,
          y: pose.y,
          scale: pose.scale,
          rotation: pose.rotation,
          opacity: 1,
        });
      });
      gsap.set(masks, { clipPath: 'none' });
      gsap.set(links, { clipPath: 'none', y: 0, autoAlpha: 1 });
      return;
    }

    let interactiveReady = false;
    let resetTimer: number | null = null;
    let activeIndex: number | null = null;

    const ctx = gsap.context(() => {
      const profile = getProfile();
      gsap.set(cards, {
        xPercent: 0,
        y: 96,
        scale: 0.92,
        rotation: 0,
        transformOrigin: 'center center',
        opacity: 1,
      });
      gsap.set(masks, { clipPath: 'none' });
      if (links.length) {
        gsap.set(links, {
          clipPath: 'inset(0% 100% 0% 0%)',
          y: 8,
          autoAlpha: 0,
        });
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: wrap,
          start: 'top 86%',
          once: true,
          refreshPriority: -2,
          invalidateOnRefresh: true,
        },
        onComplete: () => {
          interactiveReady = true;
        },
      });

      tl.to(cards, {
        y: 0,
        duration: 0.65,
        ease: 'power2.out',
        stagger: { amount: 0.35, from: 'end' },
      }).to(
        cards,
        {
          xPercent: (i: number) => profile[i].xPercent,
          y: (i: number) => profile[i].y,
          scale: (i: number) => profile[i].scale,
          rotation: (i: number) => profile[i].rotation,
          duration: 1.05,
          ease: 'elastic.out(1, 0.78)',
          stagger: { amount: 0.16, from: 'center' },
        },
        '-=0.3',
      );

      if (links.length) {
        tl.to(
          links,
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            y: 0,
            autoAlpha: 1,
            duration: 0.48,
            ease: 'power2.out',
            stagger: 0.09,
          },
          0.68,
        );
      }
    }, sectionRef);

    const rafId = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    const spreadForCard = (targetIdx: number) => {
      if (!interactiveReady) return;
      const profile = getProfile();
      const center = Math.floor(cards.length / 2);

      cards.forEach((card, idx) => {
        const base = profile[idx];
        const dist = Math.abs(idx - targetIdx);
        const factor = Math.max(0.25, 1 - Math.abs(idx - center) / center);

        if (idx === targetIdx) {
          gsap.to(card, {
            xPercent: base.xPercent,
            y: base.y - 26,
            scale: base.scale * 1.08,
            rotation: base.rotation,
            duration: 0.45,
            ease: 'elastic.out(1, 0.75)',
            overwrite: 'auto',
          });
        } else {
          const dir = idx < targetIdx ? -1 : 1;
          const push = dir * (22 * factor * (1 + 0.18 * Math.max(0, 3 - dist)));
          const rotTilt = dir * (2.6 / (dist + 1));
          gsap.to(card, {
            xPercent: base.xPercent + push,
            y: base.y,
            scale: base.scale,
            rotation: base.rotation + rotTilt,
            duration: 0.45,
            ease: 'elastic.out(1, 0.75)',
            overwrite: 'auto',
          });
        }
      });
    };

    const restoreFan = () => {
      if (!interactiveReady) return;
      const profile = getProfile();
      cards.forEach((card, idx) => {
        const base = profile[idx];
        gsap.to(card, {
          xPercent: base.xPercent,
          y: base.y,
          scale: base.scale,
          rotation: base.rotation,
          duration: 0.48,
          ease: 'elastic.out(1, 0.75)',
          overwrite: 'auto',
        });
      });
    };

    const listeners: Array<() => void> = [];
    cards.forEach((card, idx) => {
      const onEnter = () => {
        if (resetTimer !== null) {
          window.clearTimeout(resetTimer);
          resetTimer = null;
        }
        activeIndex = idx;
        spreadForCard(idx);
      };
      const onLeave = () => {
        if (activeIndex === idx) {
          resetTimer = window.setTimeout(() => {
            if (activeIndex === idx) {
              activeIndex = null;
              restoreFan();
            }
          }, 50);
        }
      };
      card.addEventListener('mouseenter', onEnter);
      card.addEventListener('mouseleave', onLeave);
      card.addEventListener('focus', onEnter);
      card.addEventListener('blur', onLeave);
      listeners.push(() => {
        card.removeEventListener('mouseenter', onEnter);
        card.removeEventListener('mouseleave', onLeave);
        card.removeEventListener('focus', onEnter);
        card.removeEventListener('blur', onLeave);
      });
    });

    const onResize = () => {
      if (activeIndex === null) {
        const profile = getProfile();
        cards.forEach((card, idx) => {
          const base = profile[idx];
          gsap.set(card, {
            xPercent: base.xPercent,
            y: base.y,
            scale: base.scale,
            rotation: base.rotation,
          });
        });
      }
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(rafId);
      if (resetTimer !== null) window.clearTimeout(resetTimer);
      window.removeEventListener('resize', onResize);
      listeners.forEach((fn) => fn());
      ctx.revert();
    };
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="socials"
      className="socials-section"
      aria-labelledby="socials-heading"
    >
      <div className="socials-inner">
        <div className="socials-mark">
          {SOCIALS_MARK_ICONS.map((icon, idx) => (
            <img
              key={icon.alt}
              src={icon.src}
              alt={idx === activeMarkIdx ? icon.alt : ''}
              aria-hidden={idx === activeMarkIdx ? undefined : true}
              className={`socials-mark-img ${idx === activeMarkIdx ? 'is-active' : ''}`}
              decoding="async"
              draggable={false}
            />
          ))}
        </div>

        <h2 ref={headingRef} id="socials-heading" className="socials-heading">
          <span className="socials-heading-sans">STAY UPDATED</span>
          <span className="socials-heading-serif">ON SOCIALS</span>
        </h2>

        {/* Interactive overlapping 7-card fanned photo stage */}
        <div
          ref={wrapRef}
          className="socials-fan-stage"
          aria-label="Social highlight gallery cards"
        >
          {SOCIAL_CARD_ITEMS.map((item, idx) => (
            <div
              key={item.alt}
              data-social-card
              tabIndex={0}
              className={`socials-fan-card ${idx === 3 ? 'socials-fan-card--center' : ''}`}
            >
              <div data-social-mask className="socials-card-mask" style={{ width: '100%', height: '100%' }}>
                <img
                  src={item.src}
                  alt={item.alt}
                  className="socials-card-img"
                  style={{ objectPosition: item.objectPosition }}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="socials-footer-block">
          <p ref={introRef} className="socials-intro">
            Follow builds, code, and experiments online
          </p>

          <ul className="socials-links-row">
            {configuredSocials.map((item) => (
              <li key={item.id}>
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="socials-link"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
