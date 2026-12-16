import { ArrowRight, BookOpen, Disc, Package, Terminal } from 'lucide-react';
import type { RepoStatus } from '../types/package';
import type { AppSection } from './Footer';
import { WaveReveal } from './WaveReveal';

interface LunarHeroProps {
  repos: RepoStatus[];
  totalPackages: number;
  isLoading: boolean;
  onNavigate: (section: AppSection) => void;
}

export function LunarHero({
  repos,
  totalPackages,
  isLoading,
  onNavigate,
}: LunarHeroProps) {
  const lumina = repos.find((r) => r.id === 'core');
  const vortexa = repos.find((r) => r.id === 'extra');

  return (
    <section
      id="overview"
      className="relative overflow-hidden bg-gradient-to-b from-[#0E1118] via-[#0B0D12] to-[#0B0D12]"
    >
      <div className="mx-auto max-w-6xl px-6 py-16 lg:py-20">
        <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12">
          {/* Left Column: Proposition & Primary Action */}
          <div className="flex flex-col justify-center lg:col-span-7">
            <p className="mb-4 text-xs font-medium tracking-wide text-[#98A2B3]">
              Independent Linux From Scratch · x86_64 · Native RPM &amp; Luna
            </p>

            <h1
              className="font-display text-[clamp(2.25rem,4vw,3.5rem)] font-semibold leading-[1.08] tracking-tight text-[#F3F5F9]"
              style={{ textWrap: 'balance' }}
            >
              Calm, independent Linux built from scratch around Luna.
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#A6B0C2]">
              Lunareth OS maintains its own GNU/LFS userspace, Linux 7.3.8 kernel,
              RPM package infrastructure, and the{' '}
              <code className="text-[#E2E8F0]">luna</code> package manager powered
              by <code className="text-[#E2E8F0]">libeclipse</code>. Browse live{' '}
              <code className="text-[#E2E8F0]">repodata</code> across the Lumina
              and Vortexa repositories.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <WaveReveal delayMs={40}>
                <button
                  type="button"
                  onClick={() => onNavigate('packages')}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#E2E8F0] px-5 py-2.5 text-sm font-semibold text-[#0B0D12] whitespace-nowrap shrink-0 transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#F8FAFC] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9D3E6]"
                >
                  <span>Search Packages</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </WaveReveal>

              <WaveReveal delayMs={120}>
                <button
                  type="button"
                  onClick={() => onNavigate('documentation')}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#262B3A] bg-[#13161F] px-5 py-2.5 text-sm font-medium text-[#E2E8F0] whitespace-nowrap shrink-0 transition-all duration-150 hover:-translate-y-0.5 hover:border-[#384056] hover:bg-[#191D28] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9D3E6]"
                >
                  <BookOpen className="h-4 w-4 text-[#98A2B3]" />
                  <span>Read Documentation</span>
                </button>
              </WaveReveal>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#1E2330] pt-6 text-xs text-[#98A2B3]">
              <span className="inline-flex items-center gap-1.5 font-mono text-[#CBD5E1]">
                <Terminal className="h-3.5 w-3.5 text-[#98A2B3]" />
                luna install NetworkManager
              </span>
              <span aria-hidden="true">·</span>
              <span>Kernel 7.3.8</span>
              <span aria-hidden="true">·</span>
              <span>KDE Plasma 6.8.4</span>
              <span aria-hidden="true">·</span>
              <span>systemd-boot &amp; UKI</span>
            </div>
          </div>

          {/* Right Column: Cozy Monochrome Lunar Illustration & Live Repo Summary */}
          <div className="lg:col-span-5">
            <div className="flex h-full flex-col justify-between rounded-2xl border border-[#222736] bg-[#11141C] p-6 sm:p-8">
              <div className="relative flex flex-1 items-center justify-center py-4">
                <svg
                  viewBox="0 0 240 240"
                  className="h-48 w-48 sm:h-52 sm:w-52 text-[#E2E8F0]"
                  role="img"
                  aria-label="Lunareth crescent moon phase emblem"
                >
                  <defs>
                    <radialGradient id="lunarGlow" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#E2E8F0" stopOpacity="0.16" />
                      <stop offset="65%" stopColor="#94A3B8" stopOpacity="0.05" />
                      <stop offset="100%" stopColor="#0B0D12" stopOpacity="0" />
                    </radialGradient>
                    <linearGradient id="moonDisc" x1="20%" y1="15%" x2="85%" y2="85%">
                      <stop offset="0%" stopColor="#F8FAFC" />
                      <stop offset="55%" stopColor="#CBD5E1" />
                      <stop offset="100%" stopColor="#64748B" />
                    </linearGradient>
                    <mask id="crescentMask">
                      <rect x="0" y="0" width="240" height="240" fill="white" />
                      <circle cx="144" cy="102" r="50" fill="black" />
                    </mask>
                  </defs>

                  <circle cx="120" cy="120" r="108" fill="url(#lunarGlow)" />

                  <g
                    className="animate-lunar-orbit"
                    style={{ transformOrigin: '120px 120px' }}
                  >
                    <circle
                      cx="120"
                      cy="120"
                      r="94"
                      fill="none"
                      stroke="#2A3142"
                      strokeWidth="1"
                      strokeDasharray="3 6"
                    />
                    <circle cx="120" cy="26" r="2.8" fill="#CBD5E1" />
                  </g>

                  <circle
                    cx="120"
                    cy="120"
                    r="72"
                    fill="none"
                    stroke="#222837"
                    strokeWidth="1"
                  />

                  <g className="animate-lunar-float">
                    <circle
                      cx="120"
                      cy="120"
                      r="54"
                      fill="url(#moonDisc)"
                      mask="url(#crescentMask)"
                    />
                    <circle
                      cx="98"
                      cy="132"
                      r="6"
                      fill="#94A3B8"
                      fillOpacity="0.22"
                    />
                    <circle
                      cx="112"
                      cy="150"
                      r="3.5"
                      fill="#94A3B8"
                      fillOpacity="0.2"
                    />
                    <circle
                      cx="84"
                      cy="108"
                      r="4"
                      fill="#F8FAFC"
                      fillOpacity="0.25"
                    />
                  </g>

                  <circle cx="52" cy="70" r="1.4" fill="#CBD5E1" fillOpacity="0.65" />
                  <circle cx="186" cy="64" r="1.2" fill="#94A3B8" fillOpacity="0.55" />
                  <circle cx="176" cy="178" r="1.5" fill="#CBD5E1" fillOpacity="0.6" />
                  <circle cx="66" cy="182" r="1.1" fill="#94A3B8" fillOpacity="0.45" />
                </svg>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-4 border-t border-[#1E2330] pt-5">
                <div>
                  <p className="text-xs text-[#98A2B3]">Lumina (Core)</p>
                  <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#F3F5F9]">
                    {isLoading ? '---' : lumina?.packageCount ?? 0}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#98A2B3]">Vortexa (Extra)</p>
                  <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#F3F5F9]">
                    {isLoading ? '---' : vortexa?.packageCount ?? 0}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#98A2B3]">Indexed RPMs</p>
                  <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#F3F5F9]">
                    {isLoading ? '---' : totalPackages}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Overview Section Cards: Direct Jump to the 3 Sub-Sections */}
        <div className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-3">
          <WaveReveal delayMs={0} className="h-full">
            <button
              type="button"
              onClick={() => onNavigate('packages')}
              className="group flex h-full w-full flex-col justify-between rounded-2xl border border-[#222736] bg-[#11141C] p-6 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-[#384056] hover:bg-[#151924] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9D3E6]"
            >
              <div>
                <div className="flex items-center justify-between text-[#98A2B3]">
                  <Package className="h-5 w-5 text-[#CBD5E1]" />
                  <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#F3F5F9]" />
                </div>
                <h2 className="mt-4 font-display text-lg font-semibold text-[#F3F5F9]">
                  Packages
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#98A2B3]">
                  Search all {isLoading ? '' : `${totalPackages} `}live RPM packages
                  across Lumina and Vortexa, inspect dependencies, and download
                  archives.
                </p>
              </div>
              <p className="mt-5 font-mono text-xs text-[#CBD5E1]">
                Lumina · Vortexa · repodata
              </p>
            </button>
          </WaveReveal>

          <WaveReveal delayMs={90} className="h-full">
            <button
              type="button"
              onClick={() => onNavigate('documentation')}
              className="group flex h-full w-full flex-col justify-between rounded-2xl border border-[#222736] bg-[#11141C] p-6 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-[#384056] hover:bg-[#151924] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9D3E6]"
            >
              <div>
                <div className="flex items-center justify-between text-[#98A2B3]">
                  <BookOpen className="h-5 w-5 text-[#CBD5E1]" />
                  <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#F3F5F9]" />
                </div>
                <h2 className="mt-4 font-display text-lg font-semibold text-[#F3F5F9]">
                  Documentation
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#98A2B3]">
                  Explore the LFS userspace layout, Linux 7.3.8 UKI boot chain, Luna
                  3.x &amp; libeclipse architecture, and KDE Plasma 6.8.4 stack.
                </p>
              </div>
              <p className="mt-5 font-mono text-xs text-[#CBD5E1]">
                8 Chapters · CLI · Security
              </p>
            </button>
          </WaveReveal>

          <WaveReveal delayMs={180} className="h-full">
            <button
              type="button"
              onClick={() => onNavigate('releases')}
              className="group flex h-full w-full flex-col justify-between rounded-2xl border border-[#222736] bg-[#11141C] p-6 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-[#384056] hover:bg-[#151924] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9D3E6]"
            >
              <div>
                <div className="flex items-center justify-between text-[#98A2B3]">
                  <Disc className="h-5 w-5 text-[#CBD5E1]" />
                  <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#F3F5F9]" />
                </div>
                <h2 className="mt-4 font-display text-lg font-semibold text-[#F3F5F9]">
                  Releases
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#98A2B3]">
                  View QEMU BIOS &amp; UEFI ISO verification details, Solaris
                  installer progress, and the December 16, 2026 milestone snapshot.
                </p>
              </div>
              <p className="mt-5 font-mono text-xs text-[#CBD5E1]">
                ISO · Milestones · Status
              </p>
            </button>
          </WaveReveal>
        </div>
      </div>
    </section>
  );
}
