import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { AppSection } from './Footer';

interface NavbarProps {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
}

const NAV_LINKS: { id: AppSection; label: string; path: string }[] = [
  { id: 'overview', label: 'Overview', path: '/' },
  { id: 'packages', label: 'Packages', path: '/packages' },
  { id: 'documentation', label: 'Documentation', path: '/documentation' },
  { id: 'releases', label: 'Releases', path: '/releases' },
];

export function Navbar({ activeSection, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (section: AppSection) => {
    setMobileOpen(false);
    onNavigate(section);
  };

  return (
    <header className="animate-topbar-open sticky top-0 z-40 border-b border-[#222736] bg-[#0B0D12]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleSelect('overview');
          }}
          style={{ animationDelay: '40ms' }}
          className="animate-topbar-item font-display text-lg font-semibold tracking-tight text-[#F3F5F9] whitespace-nowrap shrink-0 transition-opacity duration-150 hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9D3E6] rounded-sm"
        >
          Lunareth OS
        </a>

        {/* Zone 2: 4 single-line text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_LINKS.map((link, idx) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={link.path}
                aria-current={isActive ? 'page' : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  handleSelect(link.id);
                }}
                style={{ animationDelay: `${90 + idx * 45}ms` }}
                className={`animate-topbar-item relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9D3E6] rounded-sm ${
                  isActive
                    ? 'text-[#F3F5F9]'
                    : 'text-[#98A2B3] hover:text-[#F3F5F9]'
                }`}
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-1 h-[1.5px] bg-[#E2E8F0] transition-all duration-200 ease-out ${
                    isActive
                      ? 'scale-x-100 opacity-100'
                      : 'scale-x-0 opacity-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div
          style={{ animationDelay: '270ms' }}
          className="animate-topbar-item flex items-center gap-3 shrink-0"
        >
          <a
            href="/packages"
            onClick={(e) => {
              e.preventDefault();
              handleSelect('packages');
            }}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#E2E8F0] px-4 py-2 text-xs font-semibold text-[#0B0D12] whitespace-nowrap shrink-0 transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#F8FAFC] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9D3E6]"
          >
            Browse Packages
          </a>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex md:hidden items-center justify-center rounded-lg border border-[#262B3A] bg-[#13161F] p-2 text-[#E2E8F0] transition-colors hover:bg-[#191D28] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9D3E6]"
          >
            <span
              className={`inline-flex transition-transform duration-200 ${
                mobileOpen ? 'rotate-90' : 'rotate-0'
              }`}
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </span>
          </button>
        </div>
      </div>

      {/* Smooth expandable mobile menu panel */}
      <div
        aria-hidden={!mobileOpen}
        className={`grid overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] md:hidden ${
          mobileOpen
            ? 'grid-rows-[1fr] border-t border-[#222736] opacity-100'
            : 'grid-rows-[0fr] border-t border-transparent opacity-0'
        }`}
      >
        <div className="min-h-0 bg-[#0B0D12]">
          <nav className="flex flex-col gap-2 px-6 py-4">
            {NAV_LINKS.map((link, idx) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.id}
                  href={link.path}
                  tabIndex={mobileOpen ? 0 : -1}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    handleSelect(link.id);
                  }}
                  style={{
                    transitionDelay: mobileOpen ? `${idx * 45}ms` : '0ms',
                  }}
                  className={`py-1.5 text-sm font-medium transition-all duration-200 ${
                    mobileOpen
                      ? 'translate-y-0 opacity-100'
                      : '-translate-y-1.5 opacity-0'
                  } ${
                    isActive ? 'text-[#F3F5F9]' : 'text-[#98A2B3] hover:text-[#F3F5F9]'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
            <a
              href="/packages"
              tabIndex={mobileOpen ? 0 : -1}
              onClick={(e) => {
                e.preventDefault();
                handleSelect('packages');
              }}
              style={{ transitionDelay: mobileOpen ? '180ms' : '0ms' }}
              className={`mt-2 inline-flex items-center justify-center rounded-lg bg-[#E2E8F0] px-4 py-2.5 text-xs font-semibold text-[#0B0D12] transition-all duration-200 ${
                mobileOpen
                  ? 'translate-y-0 opacity-100'
                  : '-translate-y-1.5 opacity-0'
              }`}
            >
              Browse Packages
            </a>
          </nav>
        </div>
      </div>
    </header>
  );
}
