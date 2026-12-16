import express from 'express';
import type { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { XMLParser } from 'fast-xml-parser';
import zlib from 'node:zlib';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import type {
  LunarethPackage,
  PackageDependency,
  RepoCatalogResponse,
  RepoId,
  RepoStatus,
} from './src/types/package.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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
const CACHE_TTL_MS = 5 * 60 * 1000;

let cachedCatalog: RepoCatalogResponse | null = null;
let cacheTimestamp = 0;
let inflightRefresh: Promise<RepoCatalogResponse> | null = null;

const xmlParser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  textNodeName: '#text',
  trimValues: true,
  parseTagValue: false,
  isArray: (tagName: string) =>
    tagName === 'data' ||
    tagName === 'package' ||
    tagName === 'rpm:entry' ||
    tagName === 'entry',
});

function extractText(node: unknown): string {
  if (node == null) return '';
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node).trim();
  }
  if (typeof node === 'object' && '#text' in (node as Record<string, unknown>)) {
    return String((node as Record<string, unknown>)['#text'] ?? '').trim();
  }
  return '';
}

function formatConstraint(entry: Record<string, unknown>): string | undefined {
  const flags = entry['@_flags'] ? String(entry['@_flags']) : '';
  const ver = entry['@_ver'] ? String(entry['@_ver']) : '';
  const rel = entry['@_rel'] ? String(entry['@_rel']) : '';
  if (!flags || !ver) return undefined;

  const opMap: Record<string, string> = {
    EQ: '=',
    GE: '>=',
    LE: '<=',
    GT: '>',
    LT: '<',
  };
  const op = opMap[flags] ?? flags;
  return `${op} ${ver}${rel ? `-${rel}` : ''}`;
}

function parseEntries(section: unknown): PackageDependency[] {
  if (!section || typeof section !== 'object') return [];
  const obj = section as Record<string, unknown>;
  const rawList = obj['rpm:entry'] ?? obj['entry'];
  if (!Array.isArray(rawList)) return [];

  const seen = new Set<string>();
  const results: PackageDependency[] = [];

  for (const item of rawList) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const name = String(rec['@_name'] ?? '').trim();
    if (!name) continue;
    const constraint = formatConstraint(rec);
    const key = `${name}|${constraint ?? ''}`;
    if (seen.has(key)) continue;
    seen.add(key);
    results.push(constraint ? { name, constraint } : { name });
  }
  return results;
}

async function fetchRepoFromRepodata(
  repoId: RepoId
): Promise<{ packages: LunarethPackage[]; status: RepoStatus }> {
  const cfg = REPO_CONFIG[repoId];
  const repomdUrl = `${cfg.baseUrl}repodata/repomd.xml`;

  try {
    const repomdRes = await fetch(repomdUrl, {
      headers: { Accept: 'application/xml, text/xml, */*' },
    });
    if (!repomdRes.ok) {
      throw new Error(`repomd.xml returned HTTP ${repomdRes.status}`);
    }

    const repomdText = await repomdRes.text();
    const repomdParsed = xmlParser.parse(repomdText) as {
      repomd?: {
        revision?: unknown;
        data?: Array<Record<string, unknown>>;
      };
    };

    const revision = extractText(repomdParsed.repomd?.revision) || 'unknown';
    const dataEntries = repomdParsed.repomd?.data ?? [];
    const primaryEntry = dataEntries.find((d) => d['@_type'] === 'primary');
    const locationObj = primaryEntry?.location as Record<string, unknown> | undefined;
    const primaryHref = locationObj?.['@_href'] ? String(locationObj['@_href']) : '';

    if (!primaryHref) {
      throw new Error('Could not locate primary metadata href in repomd.xml');
    }

    const primaryUrl = `${cfg.baseUrl}${primaryHref.replace(/^\/+/, '')}`;
    const primaryRes = await fetch(primaryUrl);
    if (!primaryRes.ok) {
      throw new Error(`primary metadata returned HTTP ${primaryRes.status}`);
    }

    const compressedBuf = Buffer.from(await primaryRes.arrayBuffer());
    const xmlBuf = primaryHref.endsWith('.gz')
      ? zlib.gunzipSync(compressedBuf)
      : compressedBuf;
    const primaryParsed = xmlParser.parse(xmlBuf.toString('utf8')) as {
      metadata?: {
        package?: Array<Record<string, unknown>>;
      };
    };

    const rawPackages = primaryParsed.metadata?.package ?? [];
    const packages: LunarethPackage[] = [];

    for (const pkg of rawPackages) {
      const name = extractText(pkg.name);
      if (!name) continue;

      const arch = extractText(pkg.arch) || 'x86_64';
      const versionObj = (pkg.version ?? {}) as Record<string, unknown>;
      const epoch = String(versionObj['@_epoch'] ?? '0');
      const version = String(versionObj['@_ver'] ?? '');
      const release = String(versionObj['@_rel'] ?? '');

      const sha256 = extractText(pkg.checksum);
      const summary = extractText(pkg.summary);
      const description = extractText(pkg.description) || summary;
      const url = extractText(pkg.url);

      const timeObj = (pkg.time ?? {}) as Record<string, unknown>;
      const fileTime = Number(timeObj['@_file'] ?? 0) || 0;
      const buildTime = Number(timeObj['@_build'] ?? 0) || 0;

      const sizeObj = (pkg.size ?? {}) as Record<string, unknown>;
      const packageSize = Number(sizeObj['@_package'] ?? 0) || 0;
      const installedSize = Number(sizeObj['@_installed'] ?? 0) || 0;

      const locObj = (pkg.location ?? {}) as Record<string, unknown>;
      const locationHref = String(locObj['@_href'] ?? '').replace(/^\/+/, '');
      const filename = path.posix.basename(locationHref) || `${name}-${version}-${release}.${arch}.rpm`;

      const formatObj = (pkg.format ?? {}) as Record<string, unknown>;
      const license = extractText(formatObj['rpm:license'] ?? formatObj.license) || 'Unspecified';
      const group = extractText(formatObj['rpm:group'] ?? formatObj.group) || 'Unspecified';
      const buildHost = extractText(formatObj['rpm:buildhost'] ?? formatObj.buildhost);
      const sourceRpm = extractText(formatObj['rpm:sourcerpm'] ?? formatObj.sourcerpm);

      const requires = parseEntries(formatObj['rpm:requires'] ?? formatObj.requires);
      const provides = parseEntries(formatObj['rpm:provides'] ?? formatObj.provides);
      const conflicts = parseEntries(formatObj['rpm:conflicts'] ?? formatObj.conflicts);

      const downloadUrl = `${cfg.baseUrl}${locationHref}`;
      const proxyDownloadUrl = `/api/download?repo=${encodeURIComponent(repoId)}&path=${encodeURIComponent(locationHref)}`;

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
        proxyDownloadUrl,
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
    const message = err instanceof Error ? err.message : 'Unknown repodata fetch error';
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

async function buildCatalog(): Promise<RepoCatalogResponse> {
  const [coreResult, extraResult] = await Promise.all([
    fetchRepoFromRepodata('core'),
    fetchRepoFromRepodata('extra'),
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

async function getCatalog(forceRefresh = false): Promise<RepoCatalogResponse> {
  const isFresh =
    cachedCatalog !== null && Date.now() - cacheTimestamp < CACHE_TTL_MS;

  if (!forceRefresh && isFresh && cachedCatalog) {
    return cachedCatalog;
  }

  if (inflightRefresh) {
    return inflightRefresh;
  }

  inflightRefresh = buildCatalog()
    .then((result) => {
      const anySuccess = result.repos.some((r) => r.ok);
      if (anySuccess || cachedCatalog === null) {
        cachedCatalog = result;
        cacheTimestamp = Date.now();
      }
      return result;
    })
    .finally(() => {
      inflightRefresh = null;
    });

  return inflightRefresh;
}

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/packages', async (_req: Request, res: Response) => {
    try {
      const catalog = await getCatalog(false);
      res.json(catalog);
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to load repositories',
      });
    }
  });

  app.post('/api/refresh', async (_req: Request, res: Response) => {
    try {
      const catalog = await getCatalog(true);
      res.json(catalog);
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to refresh repositories',
      });
    }
  });

  app.get('/api/download', async (req: Request, res: Response) => {
    const repoParam = String(req.query.repo ?? '');
    const relPath = String(req.query.path ?? '').replace(/^\/+/, '');

    if (repoParam !== 'core' && repoParam !== 'extra') {
      res.status(400).json({ error: 'Invalid repository identifier' });
      return;
    }

    if (
      !relPath ||
      relPath.includes('..') ||
      relPath.includes('\\') ||
      !relPath.endsWith('.rpm')
    ) {
      res.status(400).json({ error: 'Invalid package path' });
      return;
    }

    const upstreamUrl = `${REPO_CONFIG[repoParam].baseUrl}${relPath}`;
    const filename = path.posix.basename(relPath);

    try {
      const upstreamRes = await fetch(upstreamUrl);
      if (!upstreamRes.ok) {
        res.status(upstreamRes.status).json({
          error: `Upstream repository returned ${upstreamRes.status}`,
        });
        return;
      }

      const contentLength = upstreamRes.headers.get('content-length');
      const contentType =
        upstreamRes.headers.get('content-type') || 'application/x-rpm';

      res.setHeader('Content-Type', contentType);
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${filename.replace(/"/g, '')}"`
      );
      if (contentLength) {
        res.setHeader('Content-Length', contentLength);
      }

      const buf = Buffer.from(await upstreamRes.arrayBuffer());
      res.send(buf);
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Download proxy error',
      });
    }
  });

  app.use(['/core', '/extra'], (req: Request, res: Response) => {
    const repoBase = req.baseUrl === '/core' ? 'core' : 'extra';
    const subPath = req.originalUrl.slice(req.baseUrl.length);

    if (subPath.includes('..') || subPath.includes('\\')) {
      res.status(400).json({ error: 'Invalid repository path' });
      return;
    }

    const candidate = new URL(
      `/repo/${repoBase}${subPath}`,
      'https://lunareth-proxy.meskylines17.workers.dev'
    );
    if (
      candidate.origin !== 'https://lunareth-proxy.meskylines17.workers.dev'
    ) {
      res.status(400).json({ error: 'Invalid redirect target' });
      return;
    }

    res.redirect(302, candidate.toString());
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found');
      }
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Lunareth OS repository server running on port ${port}`);
  });
}

startServer();
