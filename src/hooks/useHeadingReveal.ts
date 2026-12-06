import { useLayoutEffect, type RefObject } from 'react';
import { attachHeadingReveal } from '../animations/headingReveal';
import { useReducedMotion } from './useReducedMotion';

/**
 * Reusable React hook attaching the one-shot viewport heading reveal
 * to any major editorial heading ref.
 */
export function useHeadingReveal(
  headingRef: RefObject<HTMLElement | null>,
  triggerRef?: RefObject<HTMLElement | null>,
): void {
  const reducedMotion = useReducedMotion();

  useLayoutEffect(() => {
    return attachHeadingReveal(headingRef.current, {
      triggerEl: triggerRef?.current ?? headingRef.current,
      reducedMotion,
    });
  }, [headingRef, triggerRef, reducedMotion]);
}
