import React, { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Lenis from 'lenis';
import { CV_URL, type ProjectCategory } from './data/content';
import { prefersReducedMotion } from './utils/device';
import {
  isPlaceholderUrl,
  resolveInitialTheme,
  type ThemeMode,
} from './utils/portfolioLogic';
import { AboutSection } from './components/sections/AboutSection';
import { ContactSection } from './components/sections/ContactSection';
import { ExperienceSection } from './components/sections/ExperienceSection';
import { Footer } from './components/sections/Footer';
import { GallerySection } from './components/sections/GallerySection';
import { HeroSection } from './components/sections/HeroSection';
import { Navbar } from './components/sections/Navbar';
import { ProjectsSection } from './components/sections/ProjectsSection';
import { RegionalRolloutSection } from './components/sections/RegionalRolloutSection';
import { ResearchSection } from './components/sections/ResearchSection';
import { ArchitecturalGridBackground } from './components/ui/ArchitecturalGridBackground';
import { LysorngAssistantWidget } from './components/ui/LysorngAssistantWidget';
import { Toast } from './components/ui/Primitives';

const SECTION_IDS = [
  'top',
  'about',
  'projects',
  'regional-rollout',
  'research',
  'experience',
  'gallery',
  'contact',
];

const THEME_STORAGE_KEY = 'sl-portfolio-theme';

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (stored === 'light' || stored === 'dark') {
        return resolveInitialTheme(stored);
      }
      return 'light';
    } catch {
      return 'light';
    }
  });

  const [activeSection, setActiveSection] = useState<string>('top');
  const [projectCategory, setProjectCategory] = useState<ProjectCategory>('All');
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [themeBloom, setThemeBloom] = useState<{
    key: number;
    x: number;
    y: number;
    radius: number;
    targetTheme: ThemeMode;
  } | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const bloomTimerRef = useRef<number | null>(null);

  const notify = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3600);
  }, []);

  const applyThemeToDom = useCallback((mode: ThemeMode) => {
    const root = document.documentElement;
    root.classList.toggle('dark', mode === 'dark');
    root.dataset.theme = mode;
    root.style.colorScheme = mode;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch {
      // Ignore storage errors in sandboxed iframes
    }
  }, []);

  // Sync theme class & attribute on <html>
  useEffect(() => {
    applyThemeToDom(theme);
  }, [theme, applyThemeToDom]);

  useEffect(() => {
    return () => {
      if (bloomTimerRef.current) {
        window.clearTimeout(bloomTimerRef.current);
      }
    };
  }, []);

  const handleToggleTheme = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      const next: ThemeMode = theme === 'dark' ? 'light' : 'dark';
      const rect = e.currentTarget.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      if (prefersReducedMotion()) {
        applyThemeToDom(next);
        setTheme(next);
        return;
      }

      const doc = document as Document & {
        startViewTransition?: (cb: () => void) => { ready: Promise<void> };
      };

      if (typeof doc.startViewTransition === 'function') {
        const root = document.documentElement;
        root.style.setProperty('--tx', `${x}px`);
        root.style.setProperty('--ty', `${y}px`);
        root.style.setProperty('--tr', `${endRadius}px`);

        const transition = doc.startViewTransition(() => {
          applyThemeToDom(next);
          flushSync(() => {
            setTheme(next);
          });
        });

        transition.ready
          .then(() => {
            document.documentElement.animate(
              {
                clipPath: [
                  `circle(0px at ${x}px ${y}px)`,
                  `circle(${endRadius}px at ${x}px ${y}px)`,
                ],
                opacity: [0.28, 1],
                filter: [
                  next === 'dark'
                    ? 'brightness(1.18) saturate(1.18)'
                    : 'brightness(1.12) saturate(1.1)',
                  'brightness(1) saturate(1)',
                ],
              },
              {
                duration: 680,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                pseudoElement: '::view-transition-new(root)',
              }
            );
          })
          .catch(() => {
            // View transition skipped or cancelled — theme already applied
          });
      } else {
        setThemeBloom({ key: Date.now(), x, y, radius: endRadius, targetTheme: next });
        if (bloomTimerRef.current) {
          window.clearTimeout(bloomTimerRef.current);
        }
        bloomTimerRef.current = window.setTimeout(() => {
          setThemeBloom(null);
        }, 720);
        applyThemeToDom(next);
        setTheme(next);
      }
    },
    [theme, applyThemeToDom]
  );

  // Lenis smooth scroll (disabled when reduced motion is preferred)
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const lenis = new Lenis({
      duration: 0.48,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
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

  // Scroll progress + section scroll-spy
  useEffect(() => {
    let ticking = false;
    const update = () => {
      ticking = false;
      const scrollY = window.scrollY;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setScrollProgress(Math.min(1, Math.max(0, scrollY / maxScroll)));

      const offset = 120;
      let current = 'top';
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (el) {
          const top = el.getBoundingClientRect().top + scrollY;
          if (scrollY + offset >= top) {
            current = id;
          }
        }
      }
      setActiveSection(current);
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const navigateToSection = useCallback((id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: -64 });
    } else {
      const y = target.getBoundingClientRect().top + window.scrollY - 64;
      window.scrollTo({ top: Math.max(0, y), behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    }
  }, []);

  const handleDownloadCv = useCallback(() => {
    if (isPlaceholderUrl(CV_URL)) {
      notify(
        'CV PDF placeholder active — place your file in /public/docs/Suon-Lysorng-CV.pdf and update CV_URL in src/data/content.ts.'
      );
      return;
    }
    const link = document.createElement('a');
    link.href = CV_URL;
    if (CV_URL.startsWith('http://') || CV_URL.startsWith('https://')) {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    } else {
      link.download = 'SUON_LYSORNG_CV.pdf';
    }
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [notify]);

  return (
    <div className="relative isolate min-h-screen text-[var(--text)]">
      <ArchitecturalGridBackground />
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      {/* Top Reading Progress Indicator (2px GPU-accelerated scaleX along viewport top edge) */}
      <div
        aria-hidden="true"
        data-testid="top-reading-progress"
        className="fixed top-0 left-0 right-0 z-50 h-[2px] pointer-events-none bg-transparent"
      >
        <div
          className="h-full w-full origin-left bg-[var(--accent)] will-change-transform transition-colors duration-200"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </div>

      <Navbar
        theme={theme}
        onToggleTheme={handleToggleTheme}
        activeSection={activeSection}
        scrollProgress={scrollProgress}
        onNavigate={navigateToSection}
        onDownloadCv={handleDownloadCv}
      />

      <main id="main-content" className="pt-3 sm:pt-4 pb-8">
        <HeroSection
          theme={theme}
          onDownloadCv={handleDownloadCv}
          onViewProjects={() => navigateToSection('projects')}
          onNotify={notify}
        />
        <AboutSection
          onSelectProjectCategory={(category) => {
            setProjectCategory(category);
            navigateToSection('projects');
          }}
        />
        <ProjectsSection
          theme={theme}
          onNotify={notify}
          activeCategory={projectCategory}
          onCategoryChange={setProjectCategory}
        />
        <RegionalRolloutSection theme={theme} />
        <ResearchSection onNotify={notify} />
        <ExperienceSection />
        <GallerySection />
        <ContactSection
          onDownloadCv={handleDownloadCv}
          onNotify={notify}
          onScrollTop={() => navigateToSection('top')}
        />
      </main>

      <Footer onNavigate={navigateToSection} onDownloadCv={handleDownloadCv} />

      {themeBloom && (
        <div
          key={themeBloom.key}
          aria-hidden="true"
          className={`theme-bloom-wave ${
            themeBloom.targetTheme === 'dark' ? 'theme-bloom-wave--dark' : 'theme-bloom-wave--light'
          }`}
          style={
            {
              '--bloom-x': `${themeBloom.x}px`,
              '--bloom-y': `${themeBloom.y}px`,
              '--bloom-size': `${themeBloom.radius * 2.15}px`,
            } as React.CSSProperties
          }
        />
      )}

      <LysorngAssistantWidget onNavigate={navigateToSection} />

      <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />
    </div>
  );
}
