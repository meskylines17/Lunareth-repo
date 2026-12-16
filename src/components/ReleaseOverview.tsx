import { CheckCircle2, Disc } from 'lucide-react';
import { PROJECT_STATUS_CHECKLIST } from '../data/lunarethDocs';
import { WaveReveal } from './WaveReveal';

export function ReleaseOverview() {
  return (
    <section id="releases" className="py-16">
      <div className="mx-auto max-w-6xl px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Release Snapshot */}
          <div className="space-y-6 lg:col-span-5">
            <div>
              <p className="text-xs font-medium text-[#98A2B3]">
                Release &amp; ISO Verification
              </p>
              <h2
                className="mt-1.5 font-display text-3xl font-semibold tracking-tight text-[#F3F5F9]"
                style={{ textWrap: 'balance' }}
              >
                Built independently. Maintained independently.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#98A2B3]">
                Status snapshot as of December 16, 2026: Lunareth&apos;s LFS-based
                userspace, QEMU BIOS &amp; UEFI bootable ISO, Luna 3.x package
                manager, and Cloudflare repository mirrors are operational.
              </p>
            </div>

            <div className="divide-y divide-[#1E2330] rounded-2xl border border-[#222736] bg-[#11141C]">
              {[
                { label: 'Project', value: 'Lunareth OS' },
                { label: 'Developers', value: 'allnew / azali' },
                { label: 'Target Architecture', value: 'x86_64' },
                { label: 'Base & Kernel', value: 'Linux From Scratch · Linux 7.3.8' },
                { label: 'Tested ISO Stack', value: 'glibc 2.43 · dracut 113 · RPM 4.20.1' },
                { label: 'Verified ISO Payload', value: '115 RPMs (BIOS & UEFI in QEMU)' },
                { label: 'Installer Project', value: 'Solaris (in development)' },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-4 px-5 py-3 text-xs"
                >
                  <span className="text-[#8C96A8]">{row.label}</span>
                  <span className="text-right font-mono tabular-nums text-[#E2E8F0]">
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Dec 16, 2026 Project Status */}
          <div className="lg:col-span-7">
            <div className="flex h-full flex-col justify-between rounded-2xl border border-[#222736] bg-[#11141C] p-6 sm:p-8">
              <div>
                <div className="flex items-center justify-between gap-4">
                  <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-[#F3F5F9]">
                    <Disc className="h-4 w-4 text-[#98A2B3]" />
                    <span>Project Milestones (December 16, 2026)</span>
                  </h3>
                </div>

                <ul className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  {PROJECT_STATUS_CHECKLIST.map((item, idx) => (
                    <WaveReveal key={item} delayMs={idx * 55}>
                      <li className="flex h-full items-start gap-2.5 rounded-xl border border-[#1E2330] bg-[#0D1017] p-3.5 text-xs leading-relaxed text-[#CBD5E1]">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#CBD5E1]" />
                        <span>{item}</span>
                      </li>
                    </WaveReveal>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#1E2330] pt-5 text-xs text-[#8C96A8]">
                <span>
                  Public mirrors: lunareth.pages.dev/core/ &amp; /extra/
                </span>
                <span className="font-mono text-[#CBD5E1]">
                  Verified by Alter · Luna Stable
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
