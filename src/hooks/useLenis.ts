import { useCallback, useEffect, useRef } from 'react';
import Lenis from 'lenis';
import { prefersReducedMotion } from '../utils/device';

export function useLenis() {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollToSection = useCallback((id: string) => {
    const target = id === 'top' ? document.body : document.getElementById(id);
    if (!target) return;

    const reduced = prefersReducedMotion();
    if (id !== 'top' && window.history?.pushState) {
      window.history.pushState(null, '', `#${id}`);
    } else if (id === 'top' && window.history?.pushState) {
      window.history.pushState(null, '', window.location.pathname);
    }

    if (lenisRef.current && !reduced) {
      lenisRef.current.scrollTo(id === 'top' ? 0 : target, {
        offset: id === 'top' ? 0 : -82,
      });
    } else {
      const top =
        id === 'top'
          ? 0
          : target.getBoundingClientRect().top + window.scrollY - 82;
      window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
    }
  }, []);

  return { scrollToSection };
}
