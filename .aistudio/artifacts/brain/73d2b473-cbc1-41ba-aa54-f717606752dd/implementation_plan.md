# Lunareth OS & Luna Package Repository

A cozy, moon-themed Linux From Scratch distribution hub and live package repository browser for Lunareth OS and its `luna` package manager. It connects directly to the live **Lumina** (`core`) and **Vortexa** (`extra`) repositories via standard RPM `repodata`, providing real-time package search, detail inspection, direct `.rpm` downloads, and the complete Lunareth OS documentation.

## User Review & Critical Decisions

> [!IMPORTANT]
> Revised per your feedback: both repositories now read directly from `repodata/repomd.xml` (`primary.xml.gz`), and the full Lunareth OS documentation is woven into the hub's Documentation, Architecture, Luna CLI, and Release Overview sections.

- **Confirmed Visual Style**: Cozy monochrome lunar aesthetic with soft charcoal-night surfaces, silver moonlight highlights, smooth animations, and Lucide SVG icons.
- **Confirmed Package Inspection Flow**: Searchable package list with **Lumina (Core)** and **Vortexa (Extra)** filtering, plus a slide-over detail drawer featuring copyable `luna install` commands, SHA-256 verification, dependencies, and direct `.rpm` package downloads.
- **Confirmed Site Scope**: Full Lunareth OS hub combining the live repository browser with the complete Lunareth Documentation (Architecture, Kernel 7.3.8 & Boot, Luna 2.5 / 3.x & `libeclipse`, Lumina & Vortexa Repositories, Package Security & `.arch`, KDE Plasma 6.8.4 Desktop, ISO/Solaris, and Roadmap).
- **Live `repodata` Integration**: Inspection confirmed that both `/repo/core/repodata/repomd.xml` (185 packages in **Lumina**) and `/repo/extra/repodata/repomd.xml` (311 packages in **Vortexa**) expose full gzipped `primary.xml.gz` metadata—yielding **496 live RPM packages** across both endpoints instead of only the 21 entries in `core/index.json`.

---

## 1. Overview & Core Concept

- **What It Does**: Serves as the official web hub for **Lunareth OS**—an independently built Linux From Scratch (x86_64) distribution—unifying a live `repodata`-powered package catalog for **Lumina** (`core`) and **Vortexa** (`extra`) with structured, searchable technical documentation for `luna`, `libeclipse`, kernel/boot infrastructure, KDE Plasma integration, and system releases.
- **Target Audience / Persona**: Lunareth OS users, LFS builders, and contributors browsing packages across Lumina and Vortexa, downloading `.rpm` files, checking binary dependencies, or referencing `luna` commands and system architecture docs.
- **Key Value**: Reads directly from upstream RPM `repodata/repomd.xml` + `primary.xml.gz` on both Cloudflare Worker repository endpoints, normalizing all 496 packages into a fast, calm workspace with zero manual maintenance.

---

## 2. User Experience & Visual Design

### Key User Flows

1. **Lunar Hero & Ecosystem Overview**: Visitors land on a calm monochrome lunar hero introducing **Lunareth OS** (x86_64, LFS-based, Linux 7.3.8, RPM + Luna + `libeclipse`), paired with a smooth animated SVG moon-phase emblem, live package counts from Lumina and Vortexa, and quick navigation to **Browse Packages** or **Read Documentation**.
2. **Live Package Search & Filtering (Lumina + Vortexa)**:
   - Typing in the search bar filters across all 496 live packages in real time by package name, summary, description, license, or provided symbols.
   - Segmented repository filter buttons toggle between `All Repositories`, `Lumina (Core)`, and `Vortexa (Extra)`, alongside sort controls (Name, Size, Release) and a live **Refresh Repodata** button.
3. **Slide-Over Package Detail Drawer**:
   - Clicking any package opens a smooth slide-over drawer with full metadata: repository (`Lumina` or `Vortexa`), version-release, `x86_64` architecture, package & installed sizes, license, upstream URL, build host, and one-click copyable SHA-256 checksum.
   - Displays a copyable `luna install <package>` command snippet, warns/notes if the package is one of Luna's protected core packages (`luna`, `glibc`, `rpm`, `filesystem`), lists dependencies (`requires`) and `provides` / `conflicts`, and provides a direct **Download .rpm** button pointing to the live Worker URL.
4. **Full Documentation & Release Hub**:
   - **Luna CLI & `libeclipse` Reference**: Interactive command table covering `luna update`, `luna install`, `luna remove`, `luna upgrade`, `luna search`, `luna info`, `luna list-installed`, and `luna clean`, plus flags (`--dry-run`, `--download-only`, `--assume-yes`, JSON output, installroot), Luna 2.5 vs. 3.x architecture (`common`, `lock`, `progress`, `session`, `cache`, `query`, `transaction`), and protected-package safeguards.
   - **System Docs & Architecture Explorer**: Structured, chapter-navigable documentation tabs/sections covering:
     1. *Philosophy & Project Ecosystem* (Lunareth, Luna, `libeclipse`, Lumina, Vortexa, Devel, Solaris)
     2. *Architecture & Filesystem* (`x86_64` support table, merged-`/usr` directory map including `/var/cache/luna` and `/var/lib/rpm`)
     3. *Kernel & Boot* (Linux `7.3.8` & `7.4` RC testing, `systemd-boot`, UKI, `dracut` initramfs, BusyBox `/init`)
     4. *Repositories & Packaging* (Lumina, Vortexa, Devel, `repodata` flow, `readelf`/`objdump` dependency validation, GPG & checksums, `.arch` Zstd archives)
     5. *Desktop, ISO & Roadmap* (KDE Plasma `6.8.4` / Qt `6.11.3` / KF `6.30` / Discover / PackageKit / Polkit / Flatpak, QEMU BIOS+UEFI ISO with 115 RPMs, `glibc 2.43`, `dracut 113`, `RPM 4.20.1`, Solaris installer, and December 16, 2026 project status).

### Visual Identity & Theme

- **Aesthetic Direction**: Cozy monochrome lunar editorial & developer utility—calm, legible, and understated without neon glow or noisy telemetry bars.
- **Color Palette & Mood**:
  - `--background`: `#0B0D12` (deep lunar night canvas, 60% dominant field)
  - `--surface`: `#13161F` and `#191D28` (flat structural cards, drawer, and doc panels with hairline `1px` borders `#262B3A`, 30% allocation)
  - `--foreground`: `#F3F5F9` (moonlight white primary text) and `#98A2B3` (muted silver secondary metadata)
  - `--accent`: `#E2E8F0` / `#C9D3E6` (silver moonlight highlights for active tabs, focus rings, and primary actions, 10% allocation)
- **Typography & Hierarchy**:
  - *Display & Section Headings*: `Outfit` (`tracking-tight`, `text-wrap: balance`).
  - *Documentation & UI Body*: `Plus Jakarta Sans` (15px–16px, 1.6 line-height, comfortable 65–75ch reading measure in docs).
  - *CLI, Paths, Versions & Checksums*: `JetBrains Mono` with `tabular-nums`.
- **Layout & Component Discipline**:
  - **Three-Zone Top Navigation Bar**: Single-line wordmark (`Lunareth OS`), four concise nav links (`Overview`, `Packages`, `Documentation`, `Releases`), and one primary action (`Browse Packages`).
  - **Zero-Pill Metadata**: Repository labels, versions, sizes, and component versions render as clean inline unboxed text with `·` separators rather than pill capsules.
  - **Lucide SVG Iconography**: Consistent Lucide icons throughout (moon phases, search, package, terminal, shield, layers, cpu, download, copy, check, refresh) paired with a gentle custom SVG moon-phase graphic.

### Interactive Feedback & Motion

- **Smooth Animations**: Compositor-only (`transform`, `opacity`) transitions (`cubic-bezier(0.16, 1, 0.3, 1)`), smooth slide-over drawer motion, subtle doc section transitions, and gentle ambient lunar orbit motion honoring `prefers-reduced-motion`.
- **Complete States**: Skeleton rows while loading `repodata`, clear empty search state with filter reset, clipboard copy feedback, and non-blocking upstream sync error recovery.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1: Unified RPM `repodata` Parser on Express Backend**
  - *Chosen Approach*: The Express backend fetches `repodata/repomd.xml` from both `https://lunareth-proxy.meskylines17.workers.dev/repo/core/` (**Lumina**) and `https://lunareth-proxy.meskylines17.workers.dev/repo/extra/` (**Vortexa**), resolves each `primary` XML location (`*-primary.xml.gz`), decompresses via `zlib`, parses package records cleanly, and caches the unified 496-package catalog in memory (5-minute TTL + manual refresh endpoint).
  - *Why*: Reading `repodata` guarantees 100% parity with what `luna` / `librepo` actually resolves on Lunareth OS (185 Lumina packages + 311 Vortexa packages = 496 total), while server-side decompression keeps browser loads under ~50ms once cached.
  - *Alternatives Considered*: Reading `core/index.json` or parsing ~1MB of gzipped XML in the browser—rejected because `core/index.json` only lists 21 packages and `extra` has no `index.json` at all.

- **Decision 2: Streamlined `.rpm` Downloads via Worker URL + Proxy Fallback**
  - *Chosen Approach*: Resolve exact package download URLs from each `<location href="..."/>` against its Worker base URL, plus an Express download route that streams the `.rpm` with clean `Content-Disposition` filename headers so browser downloads always trigger reliably.
  - *Why*: Ensures clicking **Download Package** saves the exact `.rpm` file cleanly across all browsers and iframe sandboxes.

- **Decision 3: Integrated Documentation Chapters Inside the Hub**
  - *Chosen Approach*: Organize the full Lunareth Documentation into a clean chapter-indexed reader right within the hub (with quick sidebar/tab navigation for Architecture, Kernel & Boot, Luna & `libeclipse`, Repositories, Packaging & Security, KDE Plasma Desktop, ISO/Solaris, and Roadmap/Status).
  - *Why*: Keeps the page uncluttered and scannable while presenting every specification, table, version number, and roadmap item from the documentation without overwhelming the package search workspace.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### Architecture & Component Diagram

```
┌────────────────────────────────────────────────────────────────────┐
│                    Upstream Lunareth Repositories                  │
│  Lumina (core):  .../repo/core/repodata/repomd.xml + primary.gz    │
│  Vortexa (extra): .../repo/extra/repodata/repomd.xml + primary.gz  │
└──────────────┬──────────────────────────────────┬──────────────────┘
               │                                  │
               ▼ (fetch repomd.xml -> gunzip primary.xml.gz -> parse)
┌────────────────────────────────────────────────────────────────────┐
│                    Express Backend Server (:3000)                  │
│  • GET /api/packages   (496 unified Lumina & Vortexa RPM records)  │
│  • POST /api/refresh   (invalidates 5m TTL cache & re-syncs XML)   │
│  • GET /api/download   (streams .rpm archive from upstream repo)   │
└──────────────┬──────────────────────────────────┬──────────────────┘
               │                                  │
               ▼ JSON Catalog                     ▼ Binary .rpm Stream
┌────────────────────────────────────────────────────────────────────┐
│                     Lunareth OS Web App (React)                    │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │ Top Bar: Lunareth OS · Overview / Packages / Docs / Releases │  │
│  ├──────────────────────────────────────────────────────────────┤  │
│  │ Lunar Hero (SVG Moon Phase · Core Specs · Live Repo Counts)  │  │
│  ├──────────────────────────────────────────────────────────────┤  │
│  │ Live Package Repository Browser                              │  │
│  │  ├─ Search Bar + Repo Tabs (All / Lumina / Vortexa) + Sort   │  │
│  │  ├─ Paginated Package Table (496 packages, tabular-nums)     │  │
│  │  └─ Slide-Over Package Drawer                                │  │
│  │       (luna install · SHA-256 · deps/provides · .rpm DL)     │  │
│  ├──────────────────────────────────────────────────────────────┤  │
│  │ Lunareth OS Documentation Hub (Chapter Navigation + Tables)  │  │
│  │  ├─ Luna 2.5 / 3.x CLI & libeclipse Engine                   │  │
│  │  ├─ Architecture, Merged-/usr Layout & Kernel 7.3.8 / UKI    │  │
│  │  └─ Security, .arch Archives, KDE Plasma 6.8.4 & Roadmap     │  │
│  ├──────────────────────────────────────────────────────────────┤  │
│  │ Release Overview & Project Status (Dec 16, 2026 Snapshot)    │  │
│  └──────────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────────┘
```

### Data Model & State

- **Normalized RPM Package Entity**:
  - `id`: `${repo}:${name}-${version}-${release}.${arch}`
  - `repo`: `'core' | 'extra'` (`repoLabel`: `'Lumina' | 'Vortexa'`)
  - `name`, `arch`, `version`, `release`, `epoch`
  - `summary`, `description`, `license`, `url`, `group`, `buildHost`, `sourceRpm`
  - `packageSize`, `installedSize`, `sha256`, `buildTime`
  - `locationHref`, `downloadUrl` (`https://lunareth-proxy.meskylines17.workers.dev/repo/${repo}/${locationHref}`)
  - `requires`, `provides`, `conflicts` (parsed from `<rpm:entry>` tags)
  - `isProtected`: Boolean flag highlighting Luna's protected base packages (`luna`, `glibc`, `rpm`, `filesystem`)
- **Repository Sync Metadata**:
  - `lumina`: `{ count, revision, primaryChecksum, upstreamUrl, mirrorUrl }`
  - `vortexa`: `{ count, revision, primaryChecksum, upstreamUrl, mirrorUrl }`
  - `syncedAt`: ISO timestamp of last `repodata` parse
- **Client UI State**:
  - `searchQuery`, `repoFilter` (`'all' | 'core' | 'extra'`), `sortKey` (`'name' | 'size' | 'buildTime'`), `page`, `selectedPackage`, `activeDocChapter`, `copiedId`.

### Interactive Component & State Mapping

- **Repository Search & Filter Bar**: Instant filtering across `name`, `summary`, `license`, and `provides`; segmented toggle between `All (496)`, `Lumina / Core (185)`, and `Vortexa / Extra (311)`; refresh button triggers `POST /api/refresh` to pull fresh `repomd.xml` revisions.
- **Package List & Detail Drawer**: Selecting a row opens the slide-over drawer with `Escape` and backdrop-close handlers, displaying copyable `luna install <name>` and `luna info <name>` commands, SHA-256 copy button, expandable dependency/provides lists, and direct `.rpm` download button.
- **Documentation Reader**: Interactive chapter selector smoothly switches between Overview & Philosophy, System Architecture & Filesystem, Kernel 7.3.8 & Boot, Luna & `libeclipse` CLI Reference, Repositories & Package Security, KDE Plasma 6.8.4 Desktop, and ISO / Solaris / Roadmap & Status.
