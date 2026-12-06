import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import workspaceBannerImg from '../../assets/projects/workspace-banner.jpg';

gsap.registerPlugin(ScrollTrigger);

/**
 * Full-viewport checkerboard transition scene that scrolls up over the sticky
 * DualProfileSection (#perspectives) before handing off seamlessly into #projects.
 */
export function ProjectsBannerScene() {
  const sceneRef = useRef<HTMLDivElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useLayoutEffect(() => {
    const scene = sceneRef.current;
    const media = mediaRef.current;
    if (!scene || !media || reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        media,
        { yPercent: 0, scale: 1 },
        {
          yPercent: -12,
          scale: 1.12,
          ease: 'none',
          scrollTrigger: {
            trigger: scene,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
            invalidateOnRefresh: true,
            refreshPriority: -2,
          },
        },
      );
    }, sceneRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div
      ref={sceneRef}
      className="proj-banner-scene"
      aria-label="Projects visual transition scene"
    >
      <div ref={mediaRef} className="proj-banner-scene-media">
        <img
          src={workspaceBannerImg}
          alt="Laptop displaying Python notebook code beside two coffee cups on a dark table"
          className="proj-banner-scene-img"
          loading="lazy"
          decoding="async"
          draggable={false}
        />
      </div>
    </div>
  );
}
