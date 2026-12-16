import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownToLine,
  Check,
  Copy,
  ExternalLink,
  Package,
  Shield,
  Terminal,
  X,
} from 'lucide-react';
import type { LunarethPackage } from '../types/package';
import { copyText, formatBytes, formatUnixDate } from '../utils/format';

interface PackageDrawerProps {
  pkg: LunarethPackage | null;
  onClose: () => void;
}

type DrawerTab = 'overview' | 'requires' | 'provides';

export function PackageDrawer({ pkg, onClose }: PackageDrawerProps) {
  const [renderedPkg, setRenderedPkg] = useState<LunarethPackage | null>(pkg);
  const [isClosing, setIsClosing] = useState(false);
  const closeTimerRef = useRef<number | null>(null);

  const [activeTab, setActiveTab] = useState<DrawerTab>('overview');
  const [depFilter, setDepFilter] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }

    if (pkg) {
      setRenderedPkg(pkg);
      setIsClosing(false);
    } else if (renderedPkg) {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setRenderedPkg(null);
        setIsClosing(false);
        return;
      }
      setIsClosing(true);
      closeTimerRef.current = window.setTimeout(() => {
        setRenderedPkg(null);
        setIsClosing(false);
        closeTimerRef.current = null;
      }, 200);
    }

    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, [pkg]);

  useEffect(() => {
    setActiveTab('overview');
    setDepFilter('');
  }, [pkg?.id]);

  const requestClose = useCallback(() => {
    if (!isClosing) {
      onClose();
    }
  }, [isClosing, onClose]);

  useEffect(() => {
    if (!renderedPkg) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        requestClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [renderedPkg, requestClose]);

  const handleCopy = async (id: string, value: string) => {
    const ok = await copyText(value);
    if (ok) {
      setCopiedId(id);
      setTimeout(() => {
        setCopiedId((cur) => (cur === id ? null : cur));
      }, 1600);
    }
  };

  const filteredRequires = useMemo(() => {
    if (!renderedPkg) return [];
    const q = depFilter.trim().toLowerCase();
    if (!q) return renderedPkg.requires;
    return renderedPkg.requires.filter((d) => d.name.toLowerCase().includes(q));
  }, [renderedPkg, depFilter]);

  const filteredProvides = useMemo(() => {
    if (!renderedPkg) return [];
    const q = depFilter.trim().toLowerCase();
    if (!q) return renderedPkg.provides;
    return renderedPkg.provides.filter((d) => d.name.toLowerCase().includes(q));
  }, [renderedPkg, depFilter]);

  if (!renderedPkg) return null;

  const activePkg = renderedPkg;
  const installCmd = `luna install ${activePkg.name}`;
  const infoCmd = `luna info ${activePkg.name}`;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-package-title"
    >
      {/* Backdrop */}
      <div
        onClick={requestClose}
        className={`fixed inset-0 bg-black/70 backdrop-blur-[2px] ${
          isClosing ? 'animate-backdrop-out' : 'animate-backdrop-in'
        }`}
      />

      {/* Drawer Panel */}
      <aside
        className={`relative z-10 flex h-full w-full max-w-xl flex-col border-l border-[#262B3A] bg-[#0F1219] text-[#F3F5F9] ${
          isClosing ? 'animate-drawer-out' : 'animate-drawer-in'
        }`}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#1E2330] px-6 py-5">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-[#98A2B3]">
              <span>{activePkg.repoName}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{activePkg.repo}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{activePkg.arch}</span>
            </div>
            <h2
              id="drawer-package-title"
              className="mt-1 truncate font-display text-2xl font-semibold tracking-tight text-[#F3F5F9]"
            >
              {activePkg.name}
            </h2>
            <p className="mt-0.5 font-mono text-xs text-[#CBD5E1] tabular-nums">
              {activePkg.version}-{activePkg.release} · {formatBytes(activePkg.packageSize)}
            </p>
          </div>

          <button
            type="button"
            onClick={requestClose}
            aria-label="Close package details"
            className="rounded-lg border border-[#262B3A] bg-[#13161F] p-2 text-[#CBD5E1] transition-colors hover:bg-[#191D28] hover:text-[#F3F5F9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9D3E6]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          {/* Protected Notice */}
          {activePkg.isProtected && (
            <div className="flex items-start gap-3 rounded-xl border border-[#2D3446] bg-[#151924] p-4 text-xs leading-relaxed text-[#CBD5E1]">
              <Shield className="mt-0.5 h-4 w-4 shrink-0 text-[#E2E8F0]" />
              <div>
                <p className="font-semibold text-[#F3F5F9]">
                  Protected Core Package
                </p>
                <p className="mt-0.5 text-[#98A2B3]">
                  <code className="text-[#E2E8F0]">{activePkg.name}</code> is protected
                  against accidental removal in Luna to preserve Lunareth OS
                  system integrity.
                </p>
              </div>
            </div>
          )}

          {/* Primary Download & Direct URL */}
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={activePkg.proxyDownloadUrl}
              download={activePkg.filename}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#E2E8F0] px-4 py-2.5 text-sm font-semibold text-[#0B0D12] whitespace-nowrap transition-colors hover:bg-[#F8FAFC]"
            >
              <ArrowDownToLine className="h-4 w-4" />
              <span>Download {activePkg.filename}</span>
            </a>

            <a
              href={activePkg.downloadUrl}
              target="_blank"
              rel="noreferrer"
              title="Open direct Worker URL"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#262B3A] bg-[#13161F] px-3.5 py-2.5 text-xs font-medium text-[#CBD5E1] whitespace-nowrap transition-colors hover:border-[#384056] hover:text-[#F3F5F9]"
            >
              <span>Direct URL</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          {/* Luna CLI Commands */}
          <div className="space-y-2.5">
            <p className="flex items-center gap-2 text-xs font-medium text-[#98A2B3]">
              <Terminal className="h-3.5 w-3.5" />
              <span>Install or inspect with Luna</span>
            </p>

            {[
              { id: 'install', cmd: installCmd },
              { id: 'info', cmd: infoCmd },
            ].map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#222736] bg-[#0B0D12] px-4 py-2.5"
              >
                <code className="truncate font-mono text-xs text-[#E2E8F0]">
                  $ {item.cmd}
                </code>
                <button
                  type="button"
                  onClick={() => handleCopy(item.id, item.cmd)}
                  className="inline-flex items-center gap-1 rounded-md border border-[#262B3A] bg-[#13161F] px-2.5 py-1 text-[11px] font-medium text-[#CBD5E1] whitespace-nowrap shrink-0 transition-colors hover:bg-[#191D28] hover:text-[#F3F5F9]"
                >
                  {copiedId === item.id ? (
                    <>
                      <Check className="h-3 w-3 text-[#E2E8F0]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>

          {/* Drawer Tabs */}
          <div className="flex items-center gap-1 rounded-xl border border-[#222736] bg-[#13161F] p-1">
            {[
              { id: 'overview' as DrawerTab, label: 'Overview & Checksum' },
              {
                id: 'requires' as DrawerTab,
                label: `Requires (${activePkg.requires.length})`,
              },
              {
                id: 'provides' as DrawerTab,
                label: `Provides (${activePkg.provides.length})`,
              },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setDepFilter('');
                  }}
                  className={`flex-1 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors tabular-nums ${
                    active
                      ? 'bg-[#E2E8F0] text-[#0B0D12]'
                      : 'text-[#98A2B3] hover:text-[#F3F5F9]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Tab Panel: Overview */}
          {activeTab === 'overview' && (
            <div className="space-y-5">
              <div>
                <h3 className="text-xs font-medium text-[#98A2B3]">
                  Description
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#CBD5E1]">
                  {activePkg.description || activePkg.summary || 'No description available.'}
                </p>
              </div>

              {/* Metadata Grid */}
              <div className="divide-y divide-[#1E2330] rounded-xl border border-[#222736] bg-[#13161F]">
                {[
                  { label: 'Repository', value: `${activePkg.repoName} (${activePkg.repo})` },
                  { label: 'Version / Release', value: `${activePkg.version}-${activePkg.release}`, mono: true },
                  { label: 'Architecture', value: activePkg.arch, mono: true },
                  { label: 'Package Size', value: formatBytes(activePkg.packageSize), mono: true },
                  { label: 'Installed Size', value: formatBytes(activePkg.installedSize), mono: true },
                  { label: 'License', value: activePkg.license },
                  { label: 'Build Date', value: formatUnixDate(activePkg.buildTime) },
                  { label: 'Source RPM', value: activePkg.sourceRpm || 'N/A', mono: true },
                  { label: 'Build Host', value: activePkg.buildHost || 'N/A', mono: true },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between gap-4 px-4 py-2.5 text-xs"
                  >
                    <span className="text-[#8C96A8]">{row.label}</span>
                    <span
                      className={`truncate text-right text-[#E2E8F0] ${
                        row.mono ? 'font-mono tabular-nums' : ''
                      }`}
                    >
                      {row.value}
                    </span>
                  </div>
                ))}

                {activePkg.url && (
                  <div className="flex items-center justify-between gap-4 px-4 py-2.5 text-xs">
                    <span className="text-[#8C96A8]">Upstream Project</span>
                    <a
                      href={activePkg.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 truncate text-[#E2E8F0] underline decoration-[#475569] underline-offset-4 hover:decoration-[#E2E8F0]"
                    >
                      <span className="truncate">{activePkg.url}</span>
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                  </div>
                )}
              </div>

              {/* SHA-256 Verification */}
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#98A2B3]">
                    SHA-256 Checksum
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy('sha256', activePkg.sha256)}
                    className="inline-flex items-center gap-1 text-xs text-[#CBD5E1] hover:text-[#F3F5F9]"
                  >
                    {copiedId === 'sha256' ? (
                      <>
                        <Check className="h-3 w-3" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>Copy Hash</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="mt-1.5 break-all rounded-xl border border-[#222736] bg-[#0B0D12] p-3 font-mono text-xs leading-relaxed text-[#CBD5E1]">
                  {activePkg.sha256 || 'Unavailable'}
                </p>
              </div>

              {/* Conflicts if any */}
              {activePkg.conflicts.length > 0 && (
                <div>
                  <h3 className="text-xs font-medium text-[#98A2B3]">
                    Conflicts ({activePkg.conflicts.length})
                  </h3>
                  <ul className="mt-2 divide-y divide-[#1E2330] rounded-xl border border-[#222736] bg-[#13161F]">
                    {activePkg.conflicts.map((c, idx) => (
                      <li
                        key={`${c.name}-${idx}`}
                        className="flex items-center justify-between px-4 py-2 font-mono text-xs text-[#CBD5E1]"
                      >
                        <span>{c.name}</span>
                        {c.constraint && (
                          <span className="text-[#8C96A8]">{c.constraint}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* Tab Panel: Requires or Provides */}
          {(activeTab === 'requires' || activeTab === 'provides') && (
            <div className="space-y-3">
              <input
                type="text"
                value={depFilter}
                onChange={(e) => setDepFilter(e.target.value)}
                placeholder={`Filter ${activeTab === 'requires' ? 'dependencies' : 'provided capabilities'}...`}
                className="w-full rounded-xl border border-[#262B3A] bg-[#13161F] px-3.5 py-2 text-xs text-[#F3F5F9] placeholder-[#6B7589] focus:border-[#94A3B8] focus:outline-none"
              />

              {(() => {
                const items =
                  activeTab === 'requires' ? filteredRequires : filteredProvides;
                if (items.length === 0) {
                  return (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-[#222736] bg-[#13161F] py-10 text-center">
                      <Package className="h-6 w-6 text-[#6B7589]" />
                      <p className="mt-2 text-xs text-[#98A2B3]">
                        No matching {activeTab === 'requires' ? 'dependencies' : 'entries'} found.
                      </p>
                    </div>
                  );
                }

                return (
                  <ul className="divide-y divide-[#1E2330] rounded-xl border border-[#222736] bg-[#13161F]">
                    {items.map((dep, idx) => (
                      <li
                        key={`${dep.name}-${idx}`}
                        className="flex items-center justify-between gap-4 px-4 py-2.5 font-mono text-xs"
                      >
                        <span className="break-all text-[#E2E8F0]">{dep.name}</span>
                        {dep.constraint && (
                          <span className="shrink-0 text-[#8C96A8] tabular-nums">
                            {dep.constraint}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                );
              })()}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
