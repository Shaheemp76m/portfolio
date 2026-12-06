import { useLayoutEffect, type RefObject } from 'react';
import {
  attachHeadingReveal,
  type HeadingRevealOptions,
} from '../animations/headingReveal';
import { useReducedMotion } from './useReducedMotion';

export type UseHeadingRevealOptions = Omit<HeadingRevealOptions, 'reducedMotion'> & {
  triggerRef?: RefObject<HTMLElement | null>;
};

/**
 * Reusable React hook attaching the block-wipe text reveal to any heading or copy ref.
 */
export function useHeadingReveal(
  headingRef: RefObject<HTMLElement | null>,
  optionsOrTrigger?: RefObject<HTMLElement | null> | UseHeadingRevealOptions,
): void {
  const reducedMotion = useReducedMotion();

  const isRef =
    optionsOrTrigger !== undefined &&
    'current' in optionsOrTrigger;

  const opts: UseHeadingRevealOptions = isRef
    ? { triggerRef: optionsOrTrigger }
    : optionsOrTrigger ?? {};

  useLayoutEffect(() => {
    return attachHeadingReveal(headingRef.current, {
      ...opts,
      triggerEl: opts.triggerRef?.current ?? opts.triggerEl ?? headingRef.current,
      reducedMotion,
    });
  }, [
    headingRef,
    opts.triggerRef,
    opts.triggerEl,
    opts.color,
    opts.direction,
    opts.start,
    opts.delay,
    reducedMotion,
  ]);
}
