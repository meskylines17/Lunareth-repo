export interface LunaCommand {
  command: string;
  example: string;
  purpose: string;
}

export interface DocChapter {
  id: string;
  number: string;
  title: string;
  summary: string;
}

export const DOC_CHAPTERS: DocChapter[] = [
  {
    id: 'intro',
    number: '01',
    title: 'Introduction & Philosophy',
    summary: 'Independent LFS origins, design principles, and ecosystem overview.',
  },
  {
    id: 'arch',
    number: '02',
    title: 'Architecture & Filesystem',
    summary: 'x86_64 support matrix, LFS userspace, and merged-/usr layout.',
  },
  {
    id: 'kernel',
    number: '03',
    title: 'Kernel & Boot Process',
    summary: 'Linux 7.3.8, systemd-boot, UKI, dracut, and BusyBox initramfs.',
  },
  {
    id: 'luna',
    number: '04',
    title: 'Luna & libeclipse',
    summary: 'Luna 2.5 & 3.x architecture, commands, and protected packages.',
  },
  {
    id: 'repos',
    number: '05',
    title: 'Repository Infrastructure',
    summary: 'Lumina, Vortexa, Devel, and RPM repodata architecture.',
  },
  {
    id: 'packaging',
    number: '06',
    title: 'Packaging & Security',
    summary: 'ELF dependency validation, GPG verification, and RPM security.',
  },
  {
    id: 'desktop',
    number: '07',
    title: 'KDE Plasma Desktop',
    summary: 'Plasma 6.8.4, Qt 6.11.3, Discover, PackageKit, and Polkit integration.',
  },
  {
    id: 'roadmap',
    number: '08',
    title: 'ISO, Solaris & Roadmap',
    summary: 'QEMU BIOS/UEFI verification, Solaris installer, and Dec 2026 status.',
  },
];

export const ARCHITECTURE_SUPPORT = [
  { arch: 'x86_64', status: 'Supported', notes: 'Primary Intel and AMD 64-bit target' },
  { arch: 'ARM64', status: 'Not currently supported', notes: 'Planned for future evaluation' },
  { arch: 'x86 (32-bit)', status: 'Not currently supported', notes: 'Legacy 32-bit targets excluded' },
];

export const FILESYSTEM_LAYOUT = [
  { path: '/usr/bin', purpose: 'Executable programs (merged-/usr layout)' },
  { path: '/usr/lib64', purpose: '64-bit shared libraries' },
  { path: '/etc', purpose: 'System and Luna configuration files' },
  { path: '/var', purpose: 'Variable system state and runtime data' },
  { path: '/var/cache/luna', purpose: 'Luna package download and metadata cache' },
  { path: '/var/lib/rpm', purpose: 'Native RPM package database' },
  { path: '/boot', purpose: 'Linux kernel, Unified Kernel Images, and boot files' },
];

export const LUNA_COMMANDS: LunaCommand[] = [
  {
    command: 'luna update',
    example: 'luna update',
    purpose: 'Refresh repository metadata from Lumina and Vortexa repodata',
  },
  {
    command: 'luna install',
    example: 'luna install NetworkManager',
    purpose: 'Resolve dependencies via libeclipse and install RPM packages',
  },
  {
    command: 'luna remove',
    example: 'luna remove <package>',
    purpose: 'Remove packages with protected-package safeguards active',
  },
  {
    command: 'luna upgrade',
    example: 'luna upgrade',
    purpose: 'Upgrade installed packages to latest repository versions',
  },
  {
    command: 'luna search',
    example: 'luna search plasma',
    purpose: 'Search available packages across configured repositories',
  },
  {
    command: 'luna info',
    example: 'luna info glibc',
    purpose: 'Display package version, checksum, size, and dependency details',
  },
  {
    command: 'luna list-installed',
    example: 'luna list-installed',
    purpose: 'List all RPM packages currently installed on the system',
  },
  {
    command: 'luna clean',
    example: 'luna clean',
    purpose: 'Clean cached archives and metadata under /var/cache/luna',
  },
];

export const LUNA_OPTIONS = [
  { flag: '--dry-run', description: 'Simulate package transactions without modifying the system' },
  { flag: '--download-only', description: 'Fetch RPM packages into /var/cache/luna without installing' },
  { flag: '--assume-yes', description: 'Confirm transaction prompts automatically' },
  { flag: '--json', description: 'Emit structured JSON output for scripting and tooling' },
  { flag: '--installroot', description: 'Target an alternate root filesystem for LFS bootstrapping' },
  { flag: '--config', description: 'Specify an alternate Luna repository configuration path' },
];

export const LUNA_3_MODULES = [
  { name: 'common', role: 'Shared primitives, path traversal guards, and error types' },
  { name: 'lock', role: 'Transaction lockfile coordination for safe concurrent invocations' },
  { name: 'progress', role: 'Transfer and installation progress reporting callbacks' },
  { name: 'session', role: 'HTTPS-enforced libcurl / librepo session lifecycle' },
  { name: 'cache', role: 'Local RPM and repodata caching under /var/cache/luna' },
  { name: 'query', role: 'Fast package lookup and dependency graph inspection via libsolv' },
  { name: 'transaction', role: 'Checksum verification, GPG validation, and RPM commit pipeline' },
];

export const PROTECTED_PACKAGES = [
  { name: 'luna', reason: 'Native package manager executable and transaction CLI' },
  { name: 'glibc', reason: 'Core GNU C runtime required by all userspace binaries' },
  { name: 'rpm', reason: 'Package database and archive extraction infrastructure' },
  { name: 'filesystem', reason: 'Base merged-/usr directory hierarchy and permissions' },
];

export const DESKTOP_STACK = [
  { component: 'KDE Plasma', version: '6.8.4', notes: 'Tested in QEMU desktop environment' },
  { component: 'Qt', version: '6.11.3', notes: 'Core application and UI toolkit' },
  { component: 'KDE Frameworks', version: '6.30', notes: 'Desktop libraries and system integration' },
  { component: 'Discover & PackageKit', version: 'Integrated', notes: 'Configured with PackageKit repository and Polkit policies' },
  { component: 'Flatpak Tooling', version: 'Installed', notes: 'Available; runtime subject to kernel user-namespace settings' },
];

export const ROADMAP_ITEMS = [
  { component: 'Luna', direction: 'Stable package manager with continued Luna 3.x refinement' },
  { component: 'libeclipse', direction: 'Independent reusable package management engine (libsolv, librepo, libcurl)' },
  { component: 'PackageKit', direction: 'Custom backend integration for KDE Discover' },
  { component: 'Kernel', direction: 'Continued upstream tracking (Linux 7.3.8 baseline, 7.4 RC testing)' },
  { component: 'SELinux', direction: 'Mandatory access control policy support and integration' },
  { component: 'Plasma', direction: 'Continued KDE Plasma 6.8.4 desktop polish and Vulkan support' },
  { component: 'Repositories', direction: 'Expanded package availability across Lumina, Vortexa, and Devel' },
  { component: 'Solaris', direction: 'Dedicated Lunareth OS system installer development' },
];

export const ECOSYSTEM_PROJECTS = [
  { project: 'Lunareth', description: 'Independent Linux From Scratch (x86_64) operating system' },
  { project: 'Luna', description: 'Native RPM package manager CLI (2.5 LTS & 3.x architecture)' },
  { project: 'libeclipse', description: 'Modular dependency and repository engine powering Luna' },
  { project: 'Lumina', description: 'Primary core system repository (core)' },
  { project: 'Vortexa', description: 'Additional software and desktop repository (extra)' },
  { project: 'Solaris', description: 'Native Lunareth installation environment and installer' },
];

export const PROJECT_STATUS_CHECKLIST = [
  'Lunareth LFS-based x86_64 system is operational',
  'Luna 3.x has undergone substantial modular development',
  'Luna known bugs reported fixed and verified by Alter',
  'Luna declared stable by its developer',
  'KDE Plasma 6.8.4 successfully tested in QEMU',
  'Lumina and Vortexa Cloudflare Pages & Worker repodata infrastructure operational',
  'PackageKit and Polkit integration tested with Discover',
  'Kernel 7.4 RC, Solaris installer, and desktop development ongoing',
];
