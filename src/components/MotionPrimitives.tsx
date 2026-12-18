import React, { useEffect, useRef, useState } from 'react';

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return reduced;
}

// Single shared passive scroll scheduler (zero React re-renders on scroll)
type ScrollSubscriber = () => void;
const scrollSubscribers = new Set<ScrollSubscriber>();
let globalScrollRaf = 0;
let listenersBound = false;

function flushScrollSubscribers() {
  globalScrollRaf = 0;
  scrollSubscribers.forEach((fn) => fn());
}

function handleGlobalScroll() {
  if (!globalScrollRaf) {
    globalScrollRaf = requestAnimationFrame(flushScrollSubscribers);
  }
}

export function subscribeScroll(fn: ScrollSubscriber): () => void {
  scrollSubscribers.add(fn);
  if (!listenersBound && typeof window !== 'undefined') {
    listenersBound = true;
    window.addEventListener('scroll', handleGlobalScroll, { passive: true });
    window.addEventListener('resize', handleGlobalScroll, { passive: true });
  }
  fn();
  return () => {
    scrollSubscribers.delete(fn);
    if (scrollSubscribers.size === 0 && listenersBound) {
      listenersBound = false;
      window.removeEventListener('scroll', handleGlobalScroll);
      window.removeEventListener('resize', handleGlobalScroll);
      if (globalScrollRaf) {
        cancelAnimationFrame(globalScrollRaf);
        globalScrollRaf = 0;
      }
    }
  };
}

interface AnimatedNumberProps {
  value: number;
  durationMs?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  format?: (val: number) => string;
  className?: string;
}

export const AnimatedNumber: React.FC<AnimatedNumberProps> = ({
  value,
  durationMs = 520,
  prefix = '',
  suffix = '',
  decimals = 0,
  format,
  className = '',
}) => {
  const reducedMotion = usePrefersReducedMotion();
  const nodeRef = useRef<HTMLSpanElement | null>(null);
  const hasEnteredRef = useRef(false);
  const currentValRef = useRef<number>(0);

  const renderText = (val: number) => {
    const formatted = format
      ? format(val)
      : decimals > 0
        ? val.toFixed(decimals)
        : Math.round(val).toLocaleString('en-GB');
    return `${prefix}${formatted}${suffix}`;
  };

  useEffect(() => {
    const el = nodeRef.current;
    if (!el) return;

    const animateTo = (target: number) => {
      if (reducedMotion) {
        currentValRef.current = target;
        el.textContent = renderText(target);
        return;
      }

      const from = currentValRef.current;
      if (from === target) {
        el.textContent = renderText(target);
        return;
      }

      let rafId = 0;
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / durationMs);
        const eased = 1 - Math.pow(1 - t, 3);
        const cur = from + (target - from) * eased;
        currentValRef.current = cur;
        el.textContent = renderText(cur);
        if (t < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          currentValRef.current = target;
          el.textContent = renderText(target);
        }
      };
      rafId = requestAnimationFrame(step);
      return () => cancelAnimationFrame(rafId);
    };

    if (hasEnteredRef.current) {
      return animateTo(value);
    }

    let cleanupAnim: (() => void) | undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          hasEnteredRef.current = true;
          observer.disconnect();
          cleanupAnim = animateTo(value);
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      cleanupAnim?.();
    };
  }, [value, durationMs, prefix, suffix, decimals, format, reducedMotion]);

  return (
    <span ref={nodeRef} className={`font-mono-num ${className}`}>
      {renderText(value)}
    </span>
  );
};

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  yOffset?: number;
}

export const Reveal: React.FC<RevealProps> = ({
  children,
  className = '',
  delayMs = 0,
  yOffset = 16,
}) => {
  const reducedMotion = usePrefersReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (reducedMotion) {
      setVisible(true);
      return;
    }
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.05, rootMargin: '0px 0px -16px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [reducedMotion]);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translate3d(0, 0, 0)' : `translate3d(0, ${yOffset}px, 0)`,
        transitionProperty: 'opacity, transform',
        transitionDuration: '480ms',
        transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
        transitionDelay: `${delayMs}ms`,
      }}
    >
      {children}
    </div>
  );
};

/**
 * Direct DOM parallax effect without React setState re-renders on scroll.
 */
export function useDirectParallax(
  containerRef: React.RefObject<HTMLElement | null>,
  targetRef: React.RefObject<HTMLElement | SVGElement | null>,
  amplitudePx: number,
  extraTransform = ''
) {
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;

    return subscribeScroll(() => {
      const container = containerRef.current;
      const target = targetRef.current;
      if (!container || !target) return;

      const rect = container.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      if (rect.bottom < -120 || rect.top > vh + 120) return;

      const total = vh + rect.height;
      const raw = total > 0 ? Math.max(0, Math.min(1, (vh - rect.top) / total)) : 0.5;
      const shiftY = (raw - 0.5) * amplitudePx;
      target.style.transform = `translate3d(0, ${shiftY.toFixed(1)}px, 0)${extraTransform ? ` ${extraTransform}` : ''}`;
    });
  }, [containerRef, targetRef, amplitudePx, extraTransform, reducedMotion]);
}

export const ScrollProgressLine: React.FC = () => {
  const reducedMotion = usePrefersReducedMotion();
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (reducedMotion) return;
    return subscribeScroll(() => {
      const bar = barRef.current;
      if (!bar) return;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = maxScroll > 0 ? Math.max(0, Math.min(1, window.scrollY / maxScroll)) : 0;
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    });
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 right-0 z-50 h-[2px] bg-transparent"
    >
      <div
        ref={barRef}
        className="h-full bg-[#1D4ED8] origin-left"
        style={{ transform: 'scaleX(0)' }}
      />
    </div>
  );
};
