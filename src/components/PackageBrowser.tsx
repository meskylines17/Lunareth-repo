import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowDownToLine,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Moon,
  Package,
  RefreshCw,
  Search,
  Shield,
  X,
} from 'lucide-react';
import type { LunarethPackage, RepoId, RepoStatus } from '../types/package';
import { formatBytes } from '../utils/format';
import { WaveReveal } from './WaveReveal';

interface PackageBrowserProps {
  packages: LunarethPackage[];
  repos: RepoStatus[];
  syncedAt: string;
  isLoading: boolean;
  isRefreshing: boolean;
  error: string | null;
  onRefresh: () => void;
  onSelectPackage: (pkg: LunarethPackage) => void;
}

type RepoFilter = 'all' | RepoId;
type SortKey = 'name' | 'size-desc' | 'size-asc' | 'recent';

const PAGE_SIZE = 24;

export function PackageBrowser({
  packages,
  repos,
  syncedAt,
  isLoading,
  isRefreshing,
  error,
  onRefresh,
  onSelectPackage,
}: PackageBrowserProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [repoFilter, setRepoFilter] = useState<RepoFilter>('all');
  const [sortKey, setSortKey] = useState<SortKey>('name');
  const [page, setPage] = useState(1);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const luminaRepo = repos.find((r) => r.id === 'core');
  const vortexaRepo = repos.find((r) => r.id === 'extra');

  const filteredPackages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = packages;

    if (repoFilter !== 'all') {
      list = list.filter((p) => p.repo === repoFilter);
    }

    if (q) {
      list = list.filter((p) => {
        if (p.name.toLowerCase().includes(q)) return true;
        if (p.summary.toLowerCase().includes(q)) return true;
        if (p.license.toLowerCase().includes(q)) return true;
        if (p.version.toLowerCase().includes(q)) return true;
        return p.provides.some((prov) => prov.name.toLowerCase().includes(q));
      });
    }

    const sorted = [...list];
    if (sortKey === 'name') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortKey === 'size-desc') {
      sorted.sort((a, b) => b.packageSize - a.packageSize);
    } else if (sortKey === 'size-asc') {
      sorted.sort((a, b) => a.packageSize - b.packageSize);
    } else if (sortKey === 'recent') {
      sorted.sort((a, b) => b.buildTime - a.buildTime);
    }

    return sorted;
  }, [packages, repoFilter, searchQuery, sortKey]);

  const totalPages = Math.max(1, Math.ceil(filteredPackages.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const pagedPackages = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredPackages.slice(start, start + PAGE_SIZE);
  }, [filteredPackages, safePage]);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setPage(1);
  };

  const handleRepoChange = (next: RepoFilter) => {
    setRepoFilter(next);
    setPage(1);
  };

  const handleSortChange = (next: SortKey) => {
    setSortKey(next);
    setPage(1);
  };

  const resetFilters = () => {
    setSearchQuery('');
    setRepoFilter('all');
    setSortKey('name');
    setPage(1);
  };

  const failedRepos = repos.filter((r) => !r.ok);

  return (
    <section id="packages" className="py-16">
      <div className="mx-auto max-w-6xl px-6">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium text-[#98A2B3]">
              Live RPM Repodata Browser
            </p>
            <h2
              className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-[#F3F5F9]"
              style={{ textWrap: 'balance' }}
            >
              Lumina &amp; Vortexa Repositories
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#98A2B3]">
              Parsed directly from{' '}
              <code className="text-[#CBD5E1]">repodata/repomd.xml</code> on both
              Lunareth repository endpoints. Select any package to inspect
              dependencies, checksums, or download its{' '}
              <code className="text-[#CBD5E1]">.rpm</code> archive.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {syncedAt && (
              <span className="font-mono text-xs text-[#7E889B] tabular-nums">
                Synced {new Date(syncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            )}
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing || isLoading}
              className="inline-flex items-center gap-2 rounded-lg border border-[#262B3A] bg-[#13161F] px-3.5 py-2 text-xs font-medium text-[#E2E8F0] whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-[#384056] hover:bg-[#191D28] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9D3E6]"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`}
              />
              <span>{isRefreshing ? 'Syncing...' : 'Refresh Repodata'}</span>
            </button>
          </div>
        </div>

        {/* Upstream Endpoint Strip */}
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {[
            {
              id: 'core',
              title: 'Lumina (core)',
              url: 'https://lunareth-proxy.meskylines17.workers.dev/repo/core/',
              status: luminaRepo,
            },
            {
              id: 'extra',
              title: 'Vortexa (extra)',
              url: 'https://lunareth-proxy.meskylines17.workers.dev/repo/extra/',
              status: vortexaRepo,
            },
          ].map((item, idx) => (
            <WaveReveal key={item.id} delayMs={idx * 80}>
              <div className="flex items-center justify-between gap-4 rounded-xl border border-[#222736] bg-[#11141C] px-4 py-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs text-[#98A2B3]">
                    <span className="font-medium text-[#E2E8F0]">{item.title}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {isLoading ? '...' : `${item.status?.packageCount ?? 0} packages`}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate font-mono text-xs text-[#7E889B]">
                    {item.url}
                  </p>
                </div>
                <a
                  href={`${item.url}repodata/repomd.xml`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-md border border-[#262B3A] px-2.5 py-1.5 text-xs text-[#CBD5E1] whitespace-nowrap shrink-0 transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#191D28] hover:text-[#F3F5F9]"
                >
                  <span>repomd.xml</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </WaveReveal>
          ))}
        </div>

        {/* Warning / Error Banner */}
        {(error || failedRepos.length > 0) && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#473338] bg-[#1A1316] px-4 py-3 text-sm text-[#F3D2D8]">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0 text-[#E5A3AF]" />
              <span>
                {error
                  ? error
                  : `Could not sync ${failedRepos.map((r) => r.name).join(', ')} repodata.`}
              </span>
            </div>
            <button
              type="button"
              onClick={onRefresh}
              className="rounded-lg border border-[#5B4046] px-3 py-1.5 text-xs font-medium text-[#F8E7EA] transition-colors hover:bg-[#2A1D21]"
            >
              Retry Sync
            </button>
          </div>
        )}

        {/* Search & Filter Toolbar */}
        <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7E889B]" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search packages by name, description, license, or shared library..."
              aria-label="Search Lunareth packages"
              className="w-full rounded-xl border border-[#262B3A] bg-[#13161F] py-2.5 pl-10 pr-20 text-sm text-[#F3F5F9] placeholder-[#6B7589] transition-colors duration-150 focus:border-[#94A3B8] focus:outline-none"
            />
            <div className="absolute right-3 top-1/2 flex -translate-y-1/2 items-center gap-2">
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => handleSearchChange('')}
                  aria-label="Clear search query"
                  className="rounded p-1 text-[#98A2B3] hover:bg-[#1E2330] hover:text-[#F3F5F9]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : (
                <kbd className="hidden sm:inline-block rounded border border-[#262B3A] bg-[#0E1118] px-1.5 py-0.5 font-mono text-[11px] text-[#7E889B]">
                  /
                </kbd>
              )}
            </div>
          </div>

          {/* Segmented Repo Filter + Sort */}
          <div className="flex flex-wrap items-center gap-3">
            <div
              role="group"
              aria-label="Filter by repository"
              className="flex items-center gap-1 rounded-xl border border-[#222736] bg-[#11141C] p-1"
            >
              {[
                { id: 'all' as RepoFilter, label: `All (${packages.length})` },
                {
                  id: 'core' as RepoFilter,
                  label: `Lumina (${luminaRepo?.packageCount ?? 0})`,
                },
                {
                  id: 'extra' as RepoFilter,
                  label: `Vortexa (${vortexaRepo?.packageCount ?? 0})`,
                },
              ].map((tab, idx) => {
                const active = repoFilter === tab.id;
                return (
                  <WaveReveal key={tab.id} delayMs={idx * 65}>
                    <button
                      type="button"
                      onClick={() => handleRepoChange(tab.id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-all duration-150 tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9D3E6] ${
                        active
                          ? 'bg-[#E2E8F0] text-[#0B0D12]'
                          : 'text-[#98A2B3] hover:text-[#F3F5F9]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  </WaveReveal>
                );
              })}
            </div>

            <label className="sr-only" htmlFor="sort-packages">
              Sort packages
            </label>
            <select
              id="sort-packages"
              value={sortKey}
              onChange={(e) => handleSortChange(e.target.value as SortKey)}
              className="rounded-xl border border-[#262B3A] bg-[#13161F] px-3 py-2 text-xs font-medium text-[#CBD5E1] focus:border-[#94A3B8] focus:outline-none"
            >
              <option value="name">Sort: Name (A–Z)</option>
              <option value="size-desc">Sort: Largest Size</option>
              <option value="size-asc">Sort: Smallest Size</option>
              <option value="recent">Sort: Latest Build</option>
            </select>
          </div>
        </div>

        {/* Package Table */}
        <div className="mt-5 overflow-hidden rounded-xl border border-[#222736] bg-[#11141C]">
          {/* Table Header */}
          <div className="hidden grid-cols-12 gap-4 border-b border-[#1E2330] bg-[#13161F] px-5 py-3 text-xs font-medium text-[#8C96A8] md:grid">
            <div className="col-span-4">Package</div>
            <div className="col-span-3">Version · Repository</div>
            <div className="col-span-2">License</div>
            <div className="col-span-1 text-right">Size</div>
            <div className="col-span-2 text-right">Actions</div>
          </div>

          {isLoading ? (
            <div className="divide-y divide-[#1A1F2B]">
              {Array.from({ length: 8 }).map((_, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-12 items-center gap-4 px-5 py-3.5"
                >
                  <div className="col-span-5 space-y-2">
                    <div className="h-4 w-36 rounded bg-[#1C212E]" />
                    <div className="h-3 w-56 rounded bg-[#171B26]" />
                  </div>
                  <div className="col-span-3">
                    <div className="h-3.5 w-28 rounded bg-[#1C212E]" />
                  </div>
                  <div className="col-span-2">
                    <div className="h-3.5 w-20 rounded bg-[#171B26]" />
                  </div>
                  <div className="col-span-2 flex justify-end">
                    <div className="h-7 w-20 rounded bg-[#1C212E]" />
                  </div>
                </div>
              ))}
            </div>
          ) : pagedPackages.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <Moon className="h-8 w-8 text-[#6B7589]" />
              <h3 className="mt-4 font-display text-lg font-medium text-[#F3F5F9]">
                No matching packages found
              </h3>
              <p className="mt-1.5 max-w-md text-sm text-[#98A2B3]">
                No RPM packages in {repoFilter === 'all' ? 'Lumina or Vortexa' : repoFilter === 'core' ? 'Lumina' : 'Vortexa'} matched{' '}
                {searchQuery ? `"${searchQuery}"` : 'your current filter'}.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 rounded-lg bg-[#E2E8F0] px-4 py-2 text-xs font-semibold text-[#0B0D12] transition-colors hover:bg-[#F8FAFC]"
              >
                Reset Search &amp; Filters
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#1A1F2B]">
              {pagedPackages.map((pkg, idx) => (
                <WaveReveal
                  key={`${safePage}-${pkg.id}`}
                  delayMs={Math.min((idx % 8) * 45, 315)}
                >
                  <div
                    onClick={() => onSelectPackage(pkg)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectPackage(pkg);
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    className="group grid cursor-pointer grid-cols-1 items-center gap-3 px-5 py-3.5 transition-colors duration-150 hover:bg-[#161A25] focus-visible:bg-[#161A25] focus-visible:outline-none md:grid-cols-12 md:gap-4"
                  >
                    {/* Name & Summary */}
                    <div className="min-w-0 md:col-span-4">
                      <div className="flex items-center gap-2">
                        <Package className="h-3.5 w-3.5 shrink-0 text-[#7E889B] transition-colors group-hover:text-[#CBD5E1]" />
                        <span className="truncate font-mono text-sm font-medium text-[#F3F5F9]">
                          {pkg.name}
                        </span>
                        {pkg.isProtected && (
                          <span
                            title="Protected core package in Luna"
                            className="inline-flex items-center gap-1 text-[11px] text-[#98A2B3] shrink-0"
                          >
                            <Shield className="h-3 w-3 text-[#CBD5E1]" />
                            <span>Protected</span>
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-xs text-[#8C96A8]">
                        {pkg.summary || 'No summary provided'}
                      </p>
                    </div>

                    {/* Version & Repo (Zero-Pill Unboxed Metadata) */}
                    <div className="flex items-center gap-2 text-xs text-[#98A2B3] md:col-span-3 min-w-0">
                      <span className="truncate font-mono text-[#CBD5E1] tabular-nums">
                        {pkg.version}-{pkg.release}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="shrink-0">{pkg.repoName}</span>
                      <span aria-hidden="true">·</span>
                      <span className="shrink-0 font-mono">{pkg.arch}</span>
                    </div>

                    {/* License */}
                    <div className="truncate text-xs text-[#8C96A8] md:col-span-2">
                      {pkg.license}
                    </div>

                    {/* Size */}
                    <div className="font-mono text-xs tabular-nums text-[#CBD5E1] md:col-span-1 md:text-right">
                      {formatBytes(pkg.packageSize)}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 md:col-span-2 md:justify-end">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectPackage(pkg);
                        }}
                        className="rounded-lg border border-[#262B3A] bg-[#13161F] px-2.5 py-1.5 text-xs font-medium text-[#CBD5E1] whitespace-nowrap shrink-0 transition-all duration-150 hover:-translate-y-0.5 hover:border-[#384056] hover:text-[#F3F5F9]"
                      >
                        Inspect
                      </button>
                      <a
                        href={pkg.proxyDownloadUrl}
                        download={pkg.filename}
                        onClick={(e) => e.stopPropagation()}
                        title={`Download ${pkg.filename}`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#E2E8F0] px-2.5 py-1.5 text-xs font-semibold text-[#0B0D12] whitespace-nowrap shrink-0 transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#F8FAFC]"
                      >
                        <ArrowDownToLine className="h-3.5 w-3.5" />
                        <span>RPM</span>
                      </a>
                    </div>
                  </div>
                </WaveReveal>
              ))}
            </div>
          )}
        </div>

        {/* Pagination Footer */}
        {!isLoading && filteredPackages.length > 0 && (
          <div className="mt-4 flex flex-col items-center justify-between gap-4 text-xs text-[#98A2B3] sm:flex-row">
            <p className="tabular-nums">
              Showing{' '}
              <span className="font-mono text-[#E2E8F0]">
                {(safePage - 1) * PAGE_SIZE + 1}–
                {Math.min(safePage * PAGE_SIZE, filteredPackages.length)}
              </span>{' '}
              of{' '}
              <span className="font-mono text-[#E2E8F0]">
                {filteredPackages.length}
              </span>{' '}
              packages
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-[#262B3A] bg-[#13161F] px-3 py-1.5 text-xs font-medium text-[#CBD5E1] transition-colors hover:bg-[#191D28] disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Previous</span>
              </button>

              <span className="px-2 font-mono tabular-nums text-[#E2E8F0]">
                {safePage} / {totalPages}
              </span>

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-[#262B3A] bg-[#13161F] px-3 py-1.5 text-xs font-medium text-[#CBD5E1] transition-colors hover:bg-[#191D28] disabled:opacity-40"
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
