import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import bannerImg from '../../assets/projects/workspace-banner.webp';
import { useReducedMotion } from '../../hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

/**
 * Full-viewport photographic curtain scene that scrolls up over the sticky
 * DualProfileSection (#perspectives) before handing off seamlessly into the
 * dark #projects gallery below.
 */
export function ProjectsBannerScene() {
  const sceneRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const reducedMotion = useReducedMotion();

  useLayoutEffect(() => {
    const scene = sceneRef.current;
    const img = imgRef.current;
    if (!scene || !img || reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        img,
        { yPercent: 6, scale: 1.12 },
        {
          yPercent: -10,
          scale: 1.02,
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
      aria-label="Engineering workspace transition scene"
    >
      <img
        ref={imgRef}
        src={bannerImg}
        alt="Arch Linux and Hyprland dual-pane Neovim development environment displaying CybrPlay renderer and window bindings"
        loading="eager"
        decoding="async"
        className="proj-banner-scene-img"
      />
      <div className="proj-banner-scene-fade" aria-hidden="true" />
    </div>
  );
}
