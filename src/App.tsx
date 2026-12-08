import React, { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { CV_URL } from './data/content';
import { prefersReducedMotion } from './utils/device';
import {
  isPlaceholderUrl,
  resolveInitialTheme,
  type ThemeMode,
} from './utils/portfolioLogic';
import { AboutSection } from './components/sections/AboutSection';
import { ContactSection } from './components/sections/ContactSection';
import { ExperienceSection } from './components/sections/ExperienceSection';
import { ExpertiseSection } from './components/sections/ExpertiseSection';
import { GallerySection } from './components/sections/GallerySection';
import { HeroSection } from './components/sections/HeroSection';
import { Navbar } from './components/sections/Navbar';
import { ProjectsSection } from './components/sections/ProjectsSection';
import { ResearchSection } from './components/sections/ResearchSection';
import { Toast } from './components/ui/Primitives';

const SECTION_IDS = [
  'top',
  'about',
  'skills',
  'research',
  'projects',
  'experience',
  'gallery',
  'contact',
];

const THEME_STORAGE_KEY = 'sl-portfolio-theme';

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
      return resolveInitialTheme(stored);
    } catch {
      return 'dark';
    }
  });

  const [activeSection, setActiveSection] = useState<string>('top');
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const notify = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3600);
  }, []);

  // Sync theme class & attribute on <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors in sandboxed iframes
    }
  }, [theme]);

  const handleToggleTheme = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      const next: ThemeMode = theme === 'dark' ? 'light' : 'dark';
      const doc = document as Document & {
        startViewTransition?: (cb: () => void) => void;
      };

      if (doc.startViewTransition && !prefersReducedMotion()) {
        const rect = e.currentTarget.getBoundingClientRect();
        document.documentElement.style.setProperty('--tx', `${rect.left + rect.width / 2}px`);
        document.documentElement.style.setProperty('--ty', `${rect.top + rect.height / 2}px`);
        doc.startViewTransition(() => {
          setTheme(next);
        });
      } else {
        setTheme(next);
      }
    },
    [theme]
  );

  // Lenis smooth scroll (disabled when reduced motion is preferred)
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const lenis = new Lenis({
      duration: 0.9,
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
    link.download = 'SUON_LYSORNG_CV.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [notify]);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <Navbar
        theme={theme}
        onToggleTheme={handleToggleTheme}
        activeSection={activeSection}
        scrollProgress={scrollProgress}
        onNavigate={navigateToSection}
        onDownloadCv={handleDownloadCv}
      />

      <main id="main-content">
        <HeroSection
          theme={theme}
          onDownloadCv={handleDownloadCv}
          onViewProjects={() => navigateToSection('projects')}
        />
        <AboutSection />
        <ExpertiseSection />
        <ResearchSection onNotify={notify} />
        <ProjectsSection theme={theme} onNotify={notify} />
        <ExperienceSection />
        <GallerySection />
        <ContactSection
          onDownloadCv={handleDownloadCv}
          onNotify={notify}
          onScrollTop={() => navigateToSection('top')}
        />
      </main>

      <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />
    </div>
  );
}
