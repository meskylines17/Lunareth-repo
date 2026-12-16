import { Moon } from 'lucide-react';
import { WaveReveal } from './WaveReveal';

export type AppSection = 'overview' | 'packages' | 'documentation' | 'releases';

interface FooterProps {
  onNavigate: (section: AppSection) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-[#1E2330] bg-[#090B0F] py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-6 text-xs text-[#7E889B] sm:flex-row sm:items-center">
        <WaveReveal delayMs={0}>
          <div className="flex items-center gap-2.5 text-[#CBD5E1]">
            <Moon className="h-4 w-4 text-[#98A2B3]" />
            <span className="font-display text-sm font-semibold">Lunareth OS</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#7E889B]">Luna Package Repository</span>
          </div>
        </WaveReveal>

        <div className="flex flex-wrap items-center gap-6">
          <WaveReveal delayMs={50}>
            <a
              href="/packages"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('packages');
              }}
              className="hover:text-[#E2E8F0] transition-colors"
            >
              Packages
            </a>
          </WaveReveal>
          <WaveReveal delayMs={100}>
            <a
              href="/documentation"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('documentation');
              }}
              className="hover:text-[#E2E8F0] transition-colors"
            >
              Documentation
            </a>
          </WaveReveal>
          <WaveReveal delayMs={150}>
            <a
              href="/releases"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('releases');
              }}
              className="hover:text-[#E2E8F0] transition-colors"
            >
              Releases
            </a>
          </WaveReveal>
          <WaveReveal delayMs={200}>
            <a
              href="https://lunareth-proxy.meskylines17.workers.dev/repo/core/repodata/repomd.xml"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#E2E8F0] transition-colors"
            >
              Lumina Repodata
            </a>
          </WaveReveal>
          <WaveReveal delayMs={250}>
            <a
              href="https://lunareth-proxy.meskylines17.workers.dev/repo/extra/repodata/repomd.xml"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#E2E8F0] transition-colors"
            >
              Vortexa Repodata
            </a>
          </WaveReveal>
        </div>
      </div>
    </footer>
  );
}
