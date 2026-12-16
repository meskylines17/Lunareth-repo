import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Cpu,
  FolderTree,
  Globe,
  HardDrive,
  Layers,
  Monitor,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import {
  ARCHITECTURE_SUPPORT,
  DESKTOP_STACK,
  DOC_CHAPTERS,
  ECOSYSTEM_PROJECTS,
  FILESYSTEM_LAYOUT,
  LUNA_3_MODULES,
  LUNA_COMMANDS,
  LUNA_OPTIONS,
  PROTECTED_PACKAGES,
  ROADMAP_ITEMS,
} from '../data/lunarethDocs';
import { copyText } from '../utils/format';
import { WaveReveal } from './WaveReveal';

interface DocumentationHubProps {
  activeChapter: string;
  onChapterChange: (chapterId: string) => void;
}

export function DocumentationHub({
  activeChapter,
  onChapterChange,
}: DocumentationHubProps) {
  const [displayedChapter, setDisplayedChapter] = useState<string>(activeChapter);
  const [chapterStage, setChapterStage] = useState<'enter' | 'exit'>('enter');
  const chapterTimerRef = useRef<number | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (chapterTimerRef.current !== null) {
        window.clearTimeout(chapterTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (activeChapter === displayedChapter && chapterStage === 'enter') return;

    if (chapterTimerRef.current !== null) {
      window.clearTimeout(chapterTimerRef.current);
      chapterTimerRef.current = null;
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplayedChapter(activeChapter);
      setChapterStage('enter');
      return;
    }

    setChapterStage('exit');
    chapterTimerRef.current = window.setTimeout(() => {
      setDisplayedChapter(activeChapter);
      setChapterStage('enter');
      chapterTimerRef.current = null;
    }, 150);
  }, [activeChapter]);

  const handleSelectChapter = (nextId: string) => {
    if (nextId === activeChapter) return;
    onChapterChange(nextId);
  };

  const handleCopy = async (id: string, value: string) => {
    const ok = await copyText(value);
    if (ok) {
      setCopiedId(id);
      setTimeout(() => {
        setCopiedId((cur) => (cur === id ? null : cur));
      }, 1600);
    }
  };

  const repoConfSnippet = `[lumina]
name = Lumina Core Repository
baseurl = https://lunareth-proxy.meskylines17.workers.dev/repo/core/
mirror = https://lunareth.pages.dev/core/
enabled = true
gpgcheck = true

[vortexa]
name = Vortexa Extra Repository
baseurl = https://lunareth-proxy.meskylines17.workers.dev/repo/extra/
mirror = https://lunareth.pages.dev/extra/
enabled = true
gpgcheck = true`;

  return (
    <section id="documentation" className="py-16">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#98A2B3]">
            Official System Reference
          </p>
          <h2
            className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-[#F3F5F9]"
            style={{ textWrap: 'balance' }}
          >
            Lunareth OS &amp; Luna Documentation
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#98A2B3]">
            Complete architectural documentation covering the Linux From Scratch
            userspace, Linux 7.3.8 kernel and UKI boot chain, Luna package manager,
            libeclipse engine, and repository infrastructure.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Chapter Sidebar */}
          <aside className="lg:col-span-4">
            <nav
              aria-label="Documentation chapters"
              className="flex flex-row gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0"
            >
              {DOC_CHAPTERS.map((chapter, idx) => {
                const active = activeChapter === chapter.id;
                return (
                  <WaveReveal key={chapter.id} delayMs={idx * 45} className="shrink-0 lg:w-full">
                    <button
                      type="button"
                      onClick={() => handleSelectChapter(chapter.id)}
                      className={`group flex w-auto shrink-0 items-start gap-3 rounded-xl border px-4 py-3 text-left transition-all duration-150 hover:-translate-y-0.5 lg:w-full ${
                        active
                          ? 'border-[#384056] bg-[#161A25] text-[#F3F5F9]'
                          : 'border-[#1E2330] bg-[#10131B] text-[#98A2B3] hover:border-[#2A3142] hover:text-[#E2E8F0]'
                      }`}
                    >
                      <span className="mt-0.5 font-mono text-xs tabular-nums text-[#7E889B]">
                        {chapter.number}.
                      </span>
                      <div className="min-w-0">
                        <p className="font-display text-sm font-semibold whitespace-nowrap lg:whitespace-normal">
                          {chapter.title}
                        </p>
                        <p className="mt-0.5 hidden text-xs leading-relaxed text-[#7E889B] lg:block">
                          {chapter.summary}
                        </p>
                      </div>
                    </button>
                  </WaveReveal>
                );
              })}
            </nav>
          </aside>

          {/* Chapter Content Panel */}
          <div className="lg:col-span-8">
            <div
              key={`${displayedChapter}-${chapterStage}`}
              className={`rounded-2xl border border-[#222736] bg-[#11141C] p-6 sm:p-8 ${
                chapterStage === 'exit' ? 'animate-page-exit' : 'animate-page-enter'
              }`}
            >
              {displayedChapter === 'intro' && (
                <div className="space-y-6">
                  <div>
                    <p className="text-xs font-medium text-[#98A2B3]">
                      01. Introduction &amp; Philosophy
                    </p>
                    <h3 className="mt-1 font-display text-2xl font-semibold text-[#F3F5F9]">
                      What is Lunareth OS?
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#A6B0C2]">
                      Lunareth is an independent Linux distribution built using{' '}
                      <strong className="font-medium text-[#F3F5F9]">
                        Linux From Scratch (LFS)
                      </strong>
                      . Unlike distributions that simply rebrand an upstream base,
                      Lunareth maintains its own operating system infrastructure,
                      package repositories, package manager, and system integration—built
                      around independence, maintainability, and direct ecosystem
                      control.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-6 border-t border-[#1E2330] pt-6 sm:grid-cols-2">
                    <div>
                      <h4 className="flex items-center gap-2 font-display text-sm font-semibold text-[#F3F5F9]">
                        <Layers className="h-4 w-4 text-[#98A2B3]" />
                        <span>Primary Components</span>
                      </h4>
                      <ul className="mt-3 space-y-2 text-sm text-[#A6B0C2]">
                        <li>Linux kernel &amp; GNU userspace</li>
                        <li>RPM package infrastructure</li>
                        <li>Luna package manager &amp; libeclipse engine</li>
                        <li>Lumina &amp; Vortexa repositories</li>
                        <li>KDE Plasma desktop environment</li>
                      </ul>
                    </div>

                    <div>
                      <h4 className="flex items-center gap-2 font-display text-sm font-semibold text-[#F3F5F9]">
                        <ShieldCheck className="h-4 w-4 text-[#98A2B3]" />
                        <span>Design Principles</span>
                      </h4>
                      <ul className="mt-3 space-y-2 text-sm text-[#A6B0C2]">
                        <li>Independent package management</li>
                        <li>Transparent software distribution</li>
                        <li>Signed RPM packages &amp; strict dependency checks</li>
                        <li>Maintainable system architecture</li>
                        <li>Freedom to customize and modify the OS</li>
                      </ul>
                    </div>
                  </div>

                  <div className="border-t border-[#1E2330] pt-6">
                    <h4 className="font-display text-sm font-semibold text-[#F3F5F9]">
                      Project Ecosystem
                    </h4>
                    <div className="mt-3 divide-y divide-[#1E2330] rounded-xl border border-[#222736] bg-[#0D1017]">
                      {ECOSYSTEM_PROJECTS.map((item) => (
                        <div
                          key={item.project}
                          className="flex flex-col justify-between gap-1 px-4 py-3 text-sm sm:flex-row sm:items-center"
                        >
                          <span className="font-mono text-xs font-medium text-[#F3F5F9]">
                            {item.project}
                          </span>
                          <span className="text-xs text-[#98A2B3]">
                            {item.description}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {displayedChapter === 'arch' && (
                <div className="space-y-6">
                  <div>
                    <p className="text-xs font-medium text-[#98A2B3]">
                      02. System Architecture &amp; Filesystem
                    </p>
                    <h3 className="mt-1 font-display text-2xl font-semibold text-[#F3F5F9]">
                      x86_64 Target &amp; Merged-/usr Layout
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#A6B0C2]">
                      Lunareth currently targets Intel and AMD{' '}
                      <code className="text-[#E2E8F0]">x86_64</code> systems using an
                      LFS-based userspace (Linux kernel, glibc, GNU utilities, RPM,
                      dracut, system libraries) and an independently constructed
                      BusyBox initramfs with a custom{' '}
                      <code className="text-[#E2E8F0]">/init</code> entry point.
                    </p>
                  </div>

                  <div>
                    <h4 className="flex items-center gap-2 font-display text-sm font-semibold text-[#F3F5F9]">
                      <Cpu className="h-4 w-4 text-[#98A2B3]" />
                      <span>Supported Architectures</span>
                    </h4>
                    <div className="mt-3 divide-y divide-[#1E2330] rounded-xl border border-[#222736] bg-[#0D1017]">
                      {ARCHITECTURE_SUPPORT.map((row) => (
                        <div
                          key={row.arch}
                          className="grid grid-cols-12 items-center gap-3 px-4 py-3 text-xs"
                        >
                          <span className="col-span-4 font-mono font-medium text-[#F3F5F9]">
                            {row.arch}
                          </span>
                          <span className="col-span-4 text-[#CBD5E1]">
                            {row.status}
                          </span>
                          <span className="col-span-4 text-right text-[#8C96A8]">
                            {row.notes}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="flex items-center gap-2 font-display text-sm font-semibold text-[#F3F5F9]">
                      <FolderTree className="h-4 w-4 text-[#98A2B3]" />
                      <span>Filesystem Layout (merged-/usr)</span>
                    </h4>
                    <div className="mt-3 divide-y divide-[#1E2330] rounded-xl border border-[#222736] bg-[#0D1017]">
                      {FILESYSTEM_LAYOUT.map((dir) => (
                        <div
                          key={dir.path}
                          className="flex flex-col justify-between gap-1 px-4 py-3 text-xs sm:flex-row sm:items-center"
                        >
                          <code className="font-mono font-medium text-[#F3F5F9]">
                            {dir.path}
                          </code>
                          <span className="text-[#98A2B3]">{dir.purpose}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {displayedChapter === 'kernel' && (
                <div className="space-y-6">
                  <div>
                    <p className="text-xs font-medium text-[#98A2B3]">
                      03. Kernel &amp; Boot Process
                    </p>
                    <h3 className="mt-1 font-display text-2xl font-semibold text-[#F3F5F9]">
                      Linux 7.3.8 &amp; Unified Kernel Images
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#A6B0C2]">
                      Lunareth ships with{' '}
                      <strong className="font-medium text-[#F3F5F9]">
                        Linux kernel 7.3.8
                      </strong>{' '}
                      as its current default release, alongside active testing of
                      newer upstream{' '}
                      <strong className="font-medium text-[#F3F5F9]">
                        Linux 7.4 release candidates
                      </strong>
                      .
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-6 border-t border-[#1E2330] pt-6 sm:grid-cols-2">
                    <div>
                      <h4 className="flex items-center gap-2 font-display text-sm font-semibold text-[#F3F5F9]">
                        <HardDrive className="h-4 w-4 text-[#98A2B3]" />
                        <span>Boot Infrastructure</span>
                      </h4>
                      <ul className="mt-3 space-y-2.5 text-sm text-[#A6B0C2]">
                        <li>
                          <strong className="font-medium text-[#E2E8F0]">
                            systemd-boot
                          </strong>{' '}
                          for clean UEFI boot management
                        </li>
                        <li>
                          <strong className="font-medium text-[#E2E8F0]">
                            Unified Kernel Images (UKI)
                          </strong>{' '}
                          combining kernel, cmdline, and initramfs
                        </li>
                        <li>
                          <strong className="font-medium text-[#E2E8F0]">
                            dracut-generated initramfs
                          </strong>{' '}
                          paired with BusyBox early userspace and custom{' '}
                          <code className="text-[#E2E8F0]">/init</code>
                        </li>
                      </ul>
                    </div>

                    <div>
                      <h4 className="font-display text-sm font-semibold text-[#F3F5F9]">
                        Kernel Roadmap
                      </h4>
                      <ul className="mt-3 space-y-2.5 text-sm text-[#A6B0C2]">
                        <li>SELinux policy and enforcement support</li>
                        <li>Expanded hardware driver coverage</li>
                        <li>Continued upstream kernel tracking (7.4+)</li>
                        <li>Improved graphics and Vulkan runtime support</li>
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {displayedChapter === 'luna' && (
                <div className="space-y-6">
                  <div>
                    <p className="text-xs font-medium text-[#98A2B3]">
                      04. Package Management
                    </p>
                    <h3 className="mt-1 font-display text-2xl font-semibold text-[#F3F5F9]">
                      Luna Package Manager &amp; libeclipse
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#A6B0C2]">
                      <strong className="font-medium text-[#F3F5F9]">Luna</strong> is
                      Lunareth&apos;s native RPM package manager. While{' '}
                      <strong className="font-medium text-[#E2E8F0]">
                        Luna 2.5 LTS
                      </strong>{' '}
                      provides the classic CLI generation,{' '}
                      <strong className="font-medium text-[#E2E8F0]">
                        Luna 3.x
                      </strong>{' '}
                      separates the frontend from{' '}
                      <code className="text-[#E2E8F0]">libeclipse</code>—a reusable
                      package engine built on <code className="text-[#E2E8F0]">libsolv</code>,{' '}
                      <code className="text-[#E2E8F0]">librepo</code>,{' '}
                      <code className="text-[#E2E8F0]">libcurl</code>, and RPM libraries.
                    </p>
                  </div>

                  {/* Luna Commands Table */}
                  <div>
                    <h4 className="flex items-center gap-2 font-display text-sm font-semibold text-[#F3F5F9]">
                      <Terminal className="h-4 w-4 text-[#98A2B3]" />
                      <span>Luna Command Reference</span>
                    </h4>
                    <div className="mt-3 divide-y divide-[#1E2330] rounded-xl border border-[#222736] bg-[#0D1017]">
                      {LUNA_COMMANDS.map((item, idx) => (
                        <WaveReveal key={item.command} delayMs={idx * 45}>
                          <div className="flex flex-col justify-between gap-2 px-4 py-3 sm:flex-row sm:items-center">
                            <div className="min-w-0">
                              <code className="font-mono text-xs font-medium text-[#F3F5F9]">
                                {item.command}
                              </code>
                              <p className="mt-0.5 text-xs text-[#8C96A8]">
                                {item.purpose}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleCopy(item.command, item.example)}
                              className="inline-flex items-center gap-1.5 self-start rounded-lg border border-[#262B3A] bg-[#13161F] px-2.5 py-1.5 font-mono text-[11px] text-[#CBD5E1] whitespace-nowrap shrink-0 transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#191D28] sm:self-auto"
                            >
                              {copiedId === item.command ? (
                                <>
                                  <Check className="h-3 w-3" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3" />
                                  <span>{item.example}</span>
                                </>
                              )}
                            </button>
                          </div>
                        </WaveReveal>
                      ))}
                    </div>
                  </div>

                  {/* Options + Modules */}
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div>
                      <h4 className="font-display text-sm font-semibold text-[#F3F5F9]">
                        Transaction Flags
                      </h4>
                      <div className="mt-3 divide-y divide-[#1E2330] rounded-xl border border-[#222736] bg-[#0D1017]">
                        {LUNA_OPTIONS.map((opt) => (
                          <div key={opt.flag} className="px-4 py-2.5 text-xs">
                            <code className="font-mono text-[#F3F5F9]">
                              {opt.flag}
                            </code>
                            <p className="mt-0.5 text-[#8C96A8]">
                              {opt.description}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-display text-sm font-semibold text-[#F3F5F9]">
                        Luna 3.x Source Architecture
                      </h4>
                      <div className="mt-3 divide-y divide-[#1E2330] rounded-xl border border-[#222736] bg-[#0D1017]">
                        {LUNA_3_MODULES.map((mod) => (
                          <div key={mod.name} className="px-4 py-2.5 text-xs">
                            <code className="font-mono text-[#F3F5F9]">
                              {mod.name}
                            </code>
                            <p className="mt-0.5 text-[#8C96A8]">{mod.role}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Protected Packages */}
                  <div>
                    <h4 className="font-display text-sm font-semibold text-[#F3F5F9]">
                      Protected System Packages
                    </h4>
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {PROTECTED_PACKAGES.map((p) => (
                        <div
                          key={p.name}
                          className="rounded-xl border border-[#222736] bg-[#0D1017] p-3.5 text-xs"
                        >
                          <code className="font-mono font-semibold text-[#F3F5F9]">
                            {p.name}
                          </code>
                          <p className="mt-1 text-[#8C96A8]">{p.reason}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {displayedChapter === 'repos' && (
                <div className="space-y-6">
                  <div>
                    <p className="text-xs font-medium text-[#98A2B3]">
                      05. Repository Infrastructure
                    </p>
                    <h3 className="mt-1 font-display text-2xl font-semibold text-[#F3F5F9]">
                      Lumina, Vortexa &amp; Devel Repositories
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#A6B0C2]">
                      Lunareth serves its public repositories via Cloudflare Pages
                      and a Cloudflare Worker proxy so traffic routes cleanly around
                      repository paths without exposing underlying storage. This
                      website reads live RPM{' '}
                      <code className="text-[#E2E8F0]">repodata/repomd.xml</code> and{' '}
                      <code className="text-[#E2E8F0]">primary.xml.gz</code> directly
                      from both Worker endpoints.
                    </p>
                  </div>

                  <div className="divide-y divide-[#1E2330] rounded-xl border border-[#222736] bg-[#0D1017]">
                    {[
                      {
                        id: 'Lumina',
                        scope: 'Core system packages (core)',
                        worker: 'https://lunareth-proxy.meskylines17.workers.dev/repo/core/',
                        pages: 'https://lunareth.pages.dev/core/',
                      },
                      {
                        id: 'Vortexa',
                        scope: 'Additional & desktop packages (extra)',
                        worker: 'https://lunareth-proxy.meskylines17.workers.dev/repo/extra/',
                        pages: 'https://lunareth.pages.dev/extra/',
                      },
                      {
                        id: 'Devel',
                        scope: 'Development and testing packages',
                        worker: 'Internal / testing channel',
                        pages: 'Pre-release staging',
                      },
                    ].map((repo) => (
                      <div key={repo.id} className="space-y-1 px-4 py-3.5 text-xs">
                        <div className="flex items-center gap-2">
                          <Globe className="h-3.5 w-3.5 text-[#98A2B3]" />
                          <span className="font-display text-sm font-semibold text-[#F3F5F9]">
                            {repo.id}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#98A2B3]">{repo.scope}</span>
                        </div>
                        <p className="font-mono text-[#CBD5E1]">
                          Proxy: {repo.worker}
                        </p>
                        <p className="font-mono text-[#7E889B]">
                          Public: {repo.pages}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-[#98A2B3]">
                        /etc/luna/repos.conf
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy('repos-conf', repoConfSnippet)}
                        className="inline-flex items-center gap-1 rounded-md border border-[#262B3A] bg-[#13161F] px-2.5 py-1 text-xs text-[#CBD5E1] hover:bg-[#191D28]"
                      >
                        {copiedId === 'repos-conf' ? (
                          <>
                            <Check className="h-3 w-3" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span>Copy Config</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="mt-2 overflow-x-auto rounded-xl border border-[#222736] bg-[#0B0D12] p-4 font-mono text-xs leading-relaxed text-[#CBD5E1]">
                      {repoConfSnippet}
                    </pre>
                  </div>
                </div>
              )}

              {displayedChapter === 'packaging' && (
                <div className="space-y-6">
                  <div>
                    <p className="text-xs font-medium text-[#98A2B3]">
                      06. Packaging &amp; Security
                    </p>
                    <h3 className="mt-1 font-display text-2xl font-semibold text-[#F3F5F9]">
                      Dependency Validation &amp; Package Security
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#A6B0C2]">
                      Every Lunareth package is distributed as an RPM archive with
                      shared library dependencies verified directly against compiled
                      ELF binaries.
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#222736] bg-[#0D1017] p-5">
                    <h4 className="font-display text-sm font-semibold text-[#F3F5F9]">
                      Binary Dependency Validation
                    </h4>
                    <p className="mt-2 text-xs leading-relaxed text-[#98A2B3]">
                      Lunareth packaging inspects binaries using{' '}
                      <code className="text-[#E2E8F0]">readelf</code>,{' '}
                      <code className="text-[#E2E8F0]">objdump</code>, and RPM
                      dependency metadata to guarantee accurate shared library
                      requirements and prevent inaccurate dependency declarations.
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#222736] bg-[#0D1017] p-5">
                    <h4 className="font-display text-sm font-semibold text-[#F3F5F9]">
                      Security Guarantees
                    </h4>
                    <ul className="mt-3 grid grid-cols-1 gap-2.5 text-xs text-[#A6B0C2] sm:grid-cols-2">
                      <li>GPG-signed RPM package integrity</li>
                      <li>SHA-256 checksum verification before install</li>
                      <li>HTTPS repository enforcement in Luna 3.x</li>
                      <li>Path traversal guards on package extraction</li>
                    </ul>
                  </div>
                </div>
              )}

              {displayedChapter === 'desktop' && (
                <div className="space-y-6">
                  <div>
                    <p className="text-xs font-medium text-[#98A2B3]">
                      07. Desktop Environment
                    </p>
                    <h3 className="mt-1 font-display text-2xl font-semibold text-[#F3F5F9]">
                      KDE Plasma 6.8.4 Desktop Stack
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#A6B0C2]">
                      Lunareth&apos;s desktop environment targets{' '}
                      <strong className="font-medium text-[#F3F5F9]">
                        KDE Plasma 6.8.4
                      </strong>
                      , verified in QEMU alongside Discover, PackageKit repository
                      integration, Polkit authorization, and Flatpak tooling.
                    </p>
                  </div>

                  <div className="divide-y divide-[#1E2330] rounded-xl border border-[#222736] bg-[#0D1017]">
                    {DESKTOP_STACK.map((row) => (
                      <div
                        key={row.component}
                        className="grid grid-cols-12 items-center gap-3 px-4 py-3 text-xs"
                      >
                        <span className="col-span-4 flex items-center gap-2 font-medium text-[#F3F5F9]">
                          <Monitor className="h-3.5 w-3.5 text-[#7E889B]" />
                          {row.component}
                        </span>
                        <span className="col-span-3 font-mono tabular-nums text-[#CBD5E1]">
                          {row.version}
                        </span>
                        <span className="col-span-5 text-right text-[#8C96A8]">
                          {row.notes}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {displayedChapter === 'roadmap' && (
                <div className="space-y-6">
                  <div>
                    <p className="text-xs font-medium text-[#98A2B3]">
                      08. ISO, Solaris &amp; Roadmap
                    </p>
                    <h3 className="mt-1 font-display text-2xl font-semibold text-[#F3F5F9]">
                      Bootable ISO Verification &amp; Development Roadmap
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#A6B0C2]">
                      Lunareth bootable ISO images are verified in QEMU under both
                      BIOS and UEFI configurations, including Linux kernel,{' '}
                      <code className="text-[#E2E8F0]">glibc 2.43</code>,{' '}
                      <code className="text-[#E2E8F0]">dracut 113</code>,{' '}
                      <code className="text-[#E2E8F0]">RPM 4.20.1</code>, and 115
                      core RPM packages, moving toward the dedicated{' '}
                      <strong className="font-medium text-[#F3F5F9]">
                        Solaris
                      </strong>{' '}
                      installer.
                    </p>
                  </div>

                  <div className="divide-y divide-[#1E2330] rounded-xl border border-[#222736] bg-[#0D1017]">
                    {ROADMAP_ITEMS.map((item) => (
                      <div
                        key={item.component}
                        className="flex flex-col justify-between gap-1 px-4 py-3 text-xs sm:flex-row sm:items-center"
                      >
                        <span className="font-mono font-medium text-[#F3F5F9]">
                          {item.component}
                        </span>
                        <span className="text-[#98A2B3]">{item.direction}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
