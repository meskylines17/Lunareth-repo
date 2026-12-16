import type {
  LunarethPackage,
  PackageDependency,
  RepoCatalogResponse,
  RepoId,
  RepoStatus,
} from '../types/package';

const REPO_CONFIG: Record<
  RepoId,
  { name: 'Lumina' | 'Vortexa'; baseUrl: string; mirrorUrl: string }
> = {
  core: {
    name: 'Lumina',
    baseUrl: 'https://lunareth-proxy.meskylines17.workers.dev/repo/core/',
    mirrorUrl: 'https://lunareth.pages.dev/core/',
  },
  extra: {
    name: 'Vortexa',
    baseUrl: 'https://lunareth-proxy.meskylines17.workers.dev/repo/extra/',
    mirrorUrl: 'https://lunareth.pages.dev/extra/',
  },
};

const PROTECTED_PACKAGES = new Set(['luna', 'glibc', 'rpm', 'filesystem']);

const OP_MAP: Record<string, string> = {
  EQ: '=',
  GE: '>=',
  LE: '<=',
  GT: '>',
  LT: '<',
};

function getFirstElement(parent: Element, localName: string): Element | undefined {
  let child = parent.firstElementChild;
  while (child) {
    if (child.localName === localName) return child;
    child = child.nextElementSibling;
  }
  return undefined;
}

function getFirstText(parent: Element, localName: string): string {
  const el = getFirstElement(parent, localName);
  return el?.textContent?.trim() ?? '';
}

function parseEntriesFromSection(section: Element | undefined): PackageDependency[] {
  if (!section) return [];
  const entries = section.getElementsByTagNameNS('*', 'entry');
  const seen = new Set<string>();
  const results: PackageDependency[] = [];

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    const name = (entry.getAttribute('name') ?? '').trim();
    if (!name) continue;

    const flags = entry.getAttribute('flags') ?? '';
    const ver = entry.getAttribute('ver') ?? '';
    const rel = entry.getAttribute('rel') ?? '';

    let constraint: string | undefined;
    if (flags && ver) {
      const op = OP_MAP[flags] ?? flags;
      constraint = `${op} ${ver}${rel ? `-${rel}` : ''}`;
    }

    const key = `${name}|${constraint ?? ''}`;
    if (seen.has(key)) continue;
    seen.add(key);
    results.push(constraint ? { name, constraint } : { name });
  }

  return results;
}

async function gunzipResponseText(res: Response): Promise<string> {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('Browser does not support DecompressionStream for .xml.gz');
  }
  const stream =
    res.body ?? new Blob([await res.arrayBuffer()]).stream();
  const decompressed = stream.pipeThrough(new DecompressionStream('gzip'));
  return new Response(decompressed).text();
}

async function fetchRepoDirect(
  repoId: RepoId
): Promise<{ packages: LunarethPackage[]; status: RepoStatus }> {
  const cfg = REPO_CONFIG[repoId];
  const repomdUrl = `${cfg.baseUrl}repodata/repomd.xml`;

  try {
    const repomdRes = await fetch(repomdUrl);
    if (!repomdRes.ok) {
      throw new Error(`repomd.xml returned HTTP ${repomdRes.status}`);
    }

    const repomdXml = await repomdRes.text();
    const parser = new DOMParser();
    const repomdDoc = parser.parseFromString(repomdXml, 'text/xml');

    const revision =
      repomdDoc.getElementsByTagNameNS('*', 'revision')[0]?.textContent?.trim() ||
      'unknown';

    const dataNodes = repomdDoc.getElementsByTagNameNS('*', 'data');
    let primaryHref = '';
    for (let i = 0; i < dataNodes.length; i++) {
      const node = dataNodes[i];
      if (node.getAttribute('type') === 'primary') {
        const loc = node.getElementsByTagNameNS('*', 'location')[0];
        primaryHref = loc?.getAttribute('href') ?? '';
        break;
      }
    }

    if (!primaryHref) {
      throw new Error('Could not locate primary metadata href in repomd.xml');
    }

    const primaryUrl = `${cfg.baseUrl}${primaryHref.replace(/^\/+/, '')}`;
    const primaryRes = await fetch(primaryUrl);
    if (!primaryRes.ok) {
      throw new Error(`primary metadata returned HTTP ${primaryRes.status}`);
    }

    const primaryXml = primaryHref.endsWith('.gz')
      ? await gunzipResponseText(primaryRes)
      : await primaryRes.text();

    const primaryDoc = parser.parseFromString(primaryXml, 'text/xml');
    const pkgNodes = primaryDoc.getElementsByTagNameNS('*', 'package');
    const packages: LunarethPackage[] = [];

    for (let i = 0; i < pkgNodes.length; i++) {
      const pkg = pkgNodes[i];
      const name = getFirstText(pkg, 'name');
      if (!name) continue;

      const arch = getFirstText(pkg, 'arch') || 'x86_64';
      const versionEl = getFirstElement(pkg, 'version');
      const epoch = versionEl?.getAttribute('epoch') ?? '0';
      const version = versionEl?.getAttribute('ver') ?? '';
      const release = versionEl?.getAttribute('rel') ?? '';

      const sha256 = getFirstText(pkg, 'checksum');
      const summary = getFirstText(pkg, 'summary');
      const description = getFirstText(pkg, 'description') || summary;
      const url = getFirstText(pkg, 'url');

      const timeEl = getFirstElement(pkg, 'time');
      const fileTime = Number(timeEl?.getAttribute('file') ?? 0) || 0;
      const buildTime = Number(timeEl?.getAttribute('build') ?? 0) || 0;

      const sizeEl = getFirstElement(pkg, 'size');
      const packageSize = Number(sizeEl?.getAttribute('package') ?? 0) || 0;
      const installedSize = Number(sizeEl?.getAttribute('installed') ?? 0) || 0;

      const locEl = getFirstElement(pkg, 'location');
      const locationHref = (locEl?.getAttribute('href') ?? '').replace(/^\/+/, '');
      const filename =
        locationHref.split('/').pop() || `${name}-${version}-${release}.${arch}.rpm`;

      const formatEl = getFirstElement(pkg, 'format');
      const license =
        (formatEl ? getFirstText(formatEl, 'license') : '') || 'Unspecified';
      const group =
        (formatEl ? getFirstText(formatEl, 'group') : '') || 'Unspecified';
      const buildHost = formatEl ? getFirstText(formatEl, 'buildhost') : '';
      const sourceRpm = formatEl ? getFirstText(formatEl, 'sourcerpm') : '';

      const requires = formatEl
        ? parseEntriesFromSection(getFirstElement(formatEl, 'requires'))
        : [];
      const provides = formatEl
        ? parseEntriesFromSection(getFirstElement(formatEl, 'provides'))
        : [];
      const conflicts = formatEl
        ? parseEntriesFromSection(getFirstElement(formatEl, 'conflicts'))
        : [];

      const downloadUrl = `${cfg.baseUrl}${locationHref}`;

      packages.push({
        id: `${repoId}:${name}-${version}-${release}.${arch}`,
        repo: repoId,
        repoName: cfg.name,
        name,
        arch,
        epoch,
        version,
        release,
        summary,
        description,
        license,
        url,
        group,
        buildHost,
        sourceRpm,
        packageSize,
        installedSize,
        sha256,
        buildTime,
        fileTime,
        locationHref,
        filename,
        downloadUrl,
        proxyDownloadUrl: downloadUrl,
        requires,
        provides,
        conflicts,
        isProtected: PROTECTED_PACKAGES.has(name),
      });
    }

    packages.sort((a, b) => a.name.localeCompare(b.name));

    return {
      packages,
      status: {
        id: repoId,
        name: cfg.name,
        baseUrl: cfg.baseUrl,
        mirrorUrl: cfg.mirrorUrl,
        repomdUrl,
        primaryHref,
        revision,
        packageCount: packages.length,
        ok: true,
      },
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unknown repodata fetch error';
    return {
      packages: [],
      status: {
        id: repoId,
        name: cfg.name,
        baseUrl: cfg.baseUrl,
        mirrorUrl: cfg.mirrorUrl,
        repomdUrl,
        primaryHref: '',
        revision: '',
        packageCount: 0,
        ok: false,
        error: message,
      },
    };
  }
}

export async function fetchCatalogDirect(): Promise<RepoCatalogResponse> {
  const [coreResult, extraResult] = await Promise.all([
    fetchRepoDirect('core'),
    fetchRepoDirect('extra'),
  ]);

  const packages = [...coreResult.packages, ...extraResult.packages].sort((a, b) =>
    a.name.localeCompare(b.name)
  );

  return {
    packages,
    repos: [coreResult.status, extraResult.status],
    syncedAt: new Date().toISOString(),
    totalPackages: packages.length,
  };
}

export async function fetchCatalogWithFallback(
  forceRefresh = false
): Promise<RepoCatalogResponse> {
  try {
    const endpoint = forceRefresh ? '/api/refresh' : '/api/packages';
    const res = await fetch(endpoint, {
      method: forceRefresh ? 'POST' : 'GET',
      headers: { Accept: 'application/json' },
    });

    const contentType = res.headers.get('content-type') ?? '';
    if (res.ok && contentType.includes('application/json')) {
      const data = (await res.json()) as RepoCatalogResponse;
      if (data && Array.isArray(data.packages)) {
        return data;
      }
    }
  } catch {
    // Fall back to direct browser repodata parsing when deployed on static hosting
  }

  return fetchCatalogDirect();
}
