const DEFAULT_EXPLORER_BASE = 'https://stellar.expert/explorer/public';
const ALLOWED_EXPLORER_ORIGINS = new Set(['https://stellar.expert']);

export type ExplorerResourceKind = 'account' | 'contract' | 'token' | 'transaction';

const RESOURCE_PATH_BY_KIND: Record<ExplorerResourceKind, string> = {
  account: 'account',
  contract: 'contract',
  token: 'nft',
  transaction: 'tx',
};

const STELLAR_STRKEY_PATTERN = /^[GCMA][A-Z2-7]{55}$/;
const TRANSACTION_HASH_PATTERN = /^[a-fA-F0-9]{64}$/;
const TOKEN_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9:._-]{0,127}$/;

function getExplorerBase(): URL {
  const configuredBase = process.env.NEXT_PUBLIC_STELLAR_EXPLORER_BASE_URL ?? DEFAULT_EXPLORER_BASE;
  let base: URL;

  try {
    base = new URL(configuredBase);
  } catch {
    return new URL(DEFAULT_EXPLORER_BASE);
  }

  if (base.protocol !== 'https:' || !ALLOWED_EXPLORER_ORIGINS.has(base.origin)) {
    return new URL(DEFAULT_EXPLORER_BASE);
  }

  return base;
}

export function isValidExplorerId(kind: ExplorerResourceKind, id: string): boolean {
  const normalizedId = id.trim();

  if (!normalizedId) {
    return false;
  }

  if (kind === 'transaction') {
    return TRANSACTION_HASH_PATTERN.test(normalizedId);
  }

  if (kind === 'token') {
    return TOKEN_ID_PATTERN.test(normalizedId);
  }

  return STELLAR_STRKEY_PATTERN.test(normalizedId);
}

export function buildExplorerUrl(kind: ExplorerResourceKind, id: string): string | null {
  const normalizedId = id.trim();

  if (!isValidExplorerId(kind, normalizedId)) {
    return null;
  }

  const base = getExplorerBase();
  const basePath = base.pathname.replace(/\/+$/, '');
  base.pathname = `${basePath}/${RESOURCE_PATH_BY_KIND[kind]}/${encodeURIComponent(normalizedId)}`;
  base.search = '';
  base.hash = '';

  return base.toString();
}
