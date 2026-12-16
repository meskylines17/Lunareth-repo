import { useCallback, useEffect, useRef, useState } from 'react';
import { Navbar } from './components/Navbar';
import { LunarHero } from './components/LunarHero';
import { PackageBrowser } from './components/PackageBrowser';
import { PackageDrawer } from './components/PackageDrawer';
import { DocumentationHub } from './components/DocumentationHub';
import { ReleaseOverview } from './components/ReleaseOverview';
import { Footer } from './components/Footer';
import type { AppSection } from './components/Footer';
import type { LunarethPackage, RepoCatalogResponse } from './types/package';
import { DOC_CHAPTERS } from './data/lunarethDocs';
import { fetchCatalogWithFallback } from './utils/repodataClient';

const SECTION_PATHS: Record<AppSection, string> = {
  overview: '/',
  packages: '/packages',
  documentation: '/documentation',
  releases: '/releases',
};

const SECTION_TITLES: Record<AppSection, string> = {
  overview: 'Lunareth OS — Luna Package Repository & Documentation',
  packages: 'Packages — Lunareth OS',
  documentation: 'Documentation — Lunareth OS',
  releases: 'Releases — Lunareth OS',
};

const EXIT_DURATION_MS = 180;
const VALID_CHAPTER_IDS = new Set(DOC_CHAPTERS.map((c) => c.id));

function parseRouteFromLocation(): { section: AppSection; docChapter?: string } {
  const rawPath = window.location.pathname.replace(/\/+$/, '') || '/';
  const segments = rawPath
    .split('/')
    .filter(Boolean)
    .map((s) => s.toLowerCase());

  if (segments[0] === 'packages') return { section: 'packages' };
  if (segments[0] === 'documentation') {
    const ch = segments[1];
    return {
      section: 'documentation',
      docChapter: ch && VALID_CHAPTER_IDS.has(ch) ? ch : undefined,
    };
  }
  if (segments[0] === 'releases') return { section: 'releases' };

  const hash = window.location.hash.replace(/^#/, '').toLowerCase();
  if (hash === 'packages' || hash === 'documentation' || hash === 'releases') {
    return { section: hash };
  }
  return { section: 'overview' };
}

export default function App() {
  const initialRoute = parseRouteFromLocation();
  const [activeSection, setActiveSection] = useState<AppSection>(
    initialRoute.section
  );
  const [displayedSection, setDisplayedSection] = useState<AppSection>(
    initialRoute.section
  );
  const [docChapter, setDocChapter] = useState<string>(
    initialRoute.docChapter ?? 'intro'
  );
  const [transitionStage, setTransitionStage] = useState<'enter' | 'exit'>(
    'enter'
  );

  const displayedSectionRef = useRef<AppSection>(initialRoute.section);
  const transitionStageRef = useRef<'enter' | 'exit'>('enter');
  const exitTimerRef = useRef<number | null>(null);

  const [catalog, setCatalog] = useState<RepoCatalogResponse>({
    packages: [],
    repos: [],
    syncedAt: '',
    totalPackages: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedPackage, setSelectedPackage] = useState<LunarethPackage | null>(
    null
  );

  const loadCatalog = useCallback(async (forceRefresh = false) => {
    if (forceRefresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    setError(null);

    try {
      const data = await fetchCatalogWithFallback(forceRefresh);
      setCatalog(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to fetch Lumina and Vortexa repodata.'
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const rawPath = window.location.pathname;
    if (rawPath === '/core' || rawPath.startsWith('/core/')) {
      const sub = rawPath.slice('/core'.length);
      window.location.replace(
        `https://lunareth-proxy.meskylines17.workers.dev/repo/core${sub}`
      );
      return;
    }
    if (rawPath === '/extra' || rawPath.startsWith('/extra/')) {
      const sub = rawPath.slice('/extra'.length);
      window.location.replace(
        `https://lunareth-proxy.meskylines17.workers.dev/repo/extra${sub}`
      );
      return;
    }
    loadCatalog(false);
  }, [loadCatalog]);

  useEffect(() => {
    document.title = SECTION_TITLES[activeSection];
  }, [activeSection]);

  const startSectionTransition = useCallback((nextSection: AppSection) => {
    if (
      nextSection === displayedSectionRef.current &&
      transitionStageRef.current === 'enter'
    ) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }

    setActiveSection(nextSection);

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      displayedSectionRef.current = nextSection;
      transitionStageRef.current = 'enter';
      setDisplayedSection(nextSection);
      setTransitionStage('enter');
      window.scrollTo({ top: 0 });
      return;
    }

    transitionStageRef.current = 'exit';
    setTransitionStage('exit');

    exitTimerRef.current = window.setTimeout(() => {
      displayedSectionRef.current = nextSection;
      transitionStageRef.current = 'enter';
      setDisplayedSection(nextSection);
      setTransitionStage('enter');
      window.scrollTo({ top: 0, behavior: 'auto' });
      exitTimerRef.current = null;
    }, EXIT_DURATION_MS);
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const route = parseRouteFromLocation();
      if (route.docChapter) {
        setDocChapter(route.docChapter);
      } else if (route.section === 'documentation') {
        setDocChapter('intro');
      }
      startSectionTransition(route.section);
    };
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
    };
  }, [startSectionTransition]);

  useEffect(() => {
    return () => {
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
      }
    };
  }, []);

  const navigateToSection = useCallback(
    (section: AppSection) => {
      const targetPath = SECTION_PATHS[section];
      if (section === 'documentation') {
        setDocChapter('intro');
      }
      if (window.location.pathname !== targetPath || window.location.hash) {
        window.history.pushState(null, '', targetPath);
      }
      startSectionTransition(section);
    },
    [startSectionTransition]
  );

  const handleDocChapterChange = useCallback((chapterId: string) => {
    setDocChapter(chapterId);
    const targetPath =
      chapterId === 'intro' ? '/documentation' : `/documentation/${chapterId}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
  }, []);

  const stageClass =
    transitionStage === 'exit' ? 'animate-page-exit' : 'animate-page-enter';

  return (
    <div className="flex min-h-screen flex-col bg-[#0B0D12] text-[#F3F5F9]">
      <Navbar activeSection={activeSection} onNavigate={navigateToSection} />

      <main className="flex-1">
        <div key={`${displayedSection}-${transitionStage}`} className={stageClass}>
          {displayedSection === 'overview' && (
            <LunarHero
              repos={catalog.repos}
              totalPackages={catalog.totalPackages}
              isLoading={isLoading}
              onNavigate={navigateToSection}
            />
          )}

          {displayedSection === 'packages' && (
            <PackageBrowser
              packages={catalog.packages}
              repos={catalog.repos}
              syncedAt={catalog.syncedAt}
              isLoading={isLoading}
              isRefreshing={isRefreshing}
              error={error}
              onRefresh={() => loadCatalog(true)}
              onSelectPackage={(pkg) => setSelectedPackage(pkg)}
            />
          )}

          {displayedSection === 'documentation' && (
            <DocumentationHub
              activeChapter={docChapter}
              onChapterChange={handleDocChapterChange}
            />
          )}

          {displayedSection === 'releases' && <ReleaseOverview />}
        </div>
      </main>

      <Footer onNavigate={navigateToSection} />

      <PackageDrawer
        pkg={selectedPackage}
        onClose={() => setSelectedPackage(null)}
      />
    </div>
  );
}
