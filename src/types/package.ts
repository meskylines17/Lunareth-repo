export type RepoId = 'core' | 'extra';

export interface PackageDependency {
  name: string;
  constraint?: string;
}

export interface LunarethPackage {
  id: string;
  repo: RepoId;
  repoName: 'Lumina' | 'Vortexa';
  name: string;
  arch: string;
  epoch: string;
  version: string;
  release: string;
  summary: string;
  description: string;
  license: string;
  url: string;
  group: string;
  buildHost: string;
  sourceRpm: string;
  packageSize: number;
  installedSize: number;
  sha256: string;
  buildTime: number;
  fileTime: number;
  locationHref: string;
  filename: string;
  downloadUrl: string;
  proxyDownloadUrl: string;
  requires: PackageDependency[];
  provides: PackageDependency[];
  conflicts: PackageDependency[];
  isProtected: boolean;
}

export interface RepoStatus {
  id: RepoId;
  name: 'Lumina' | 'Vortexa';
  baseUrl: string;
  mirrorUrl: string;
  repomdUrl: string;
  primaryHref: string;
  revision: string;
  packageCount: number;
  ok: boolean;
  error?: string;
}

export interface RepoCatalogResponse {
  packages: LunarethPackage[];
  repos: RepoStatus[];
  syncedAt: string;
  totalPackages: number;
}
