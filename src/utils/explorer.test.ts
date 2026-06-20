import { describe, expect, it, vi } from 'vitest';
import { buildExplorerUrl, isValidExplorerId } from './explorer';

const txHash = 'a'.repeat(64);
const contractId = `C${'A'.repeat(55)}`;

describe('explorer URL helpers', () => {
  it('builds allowlisted Stellar explorer URLs for validated resources', () => {
    expect(buildExplorerUrl('transaction', txHash)).toBe(
      `https://stellar.expert/explorer/public/tx/${txHash}`,
    );
    expect(buildExplorerUrl('contract', contractId)).toBe(
      `https://stellar.expert/explorer/public/contract/${contractId}`,
    );
    expect(buildExplorerUrl('token', 'NFT-42:ALPHA')).toBe(
      'https://stellar.expert/explorer/public/nft/NFT-42%3AALPHA',
    );
  });

  it('rejects malformed identifiers instead of emitting redirectable URLs', () => {
    expect(isValidExplorerId('transaction', 'abc 123')).toBe(false);
    expect(buildExplorerUrl('transaction', 'abc 123')).toBeNull();
    expect(buildExplorerUrl('transaction', 'https://evil.example/tx')).toBeNull();
    expect(buildExplorerUrl('contract', '../redirect')).toBeNull();
  });

  it('falls back when the configured base is not the allowlisted explorer origin', () => {
    vi.stubEnv('NEXT_PUBLIC_STELLAR_EXPLORER_BASE_URL', 'https://evil.example/explorer/public');

    expect(buildExplorerUrl('transaction', txHash)).toBe(
      `https://stellar.expert/explorer/public/tx/${txHash}`,
    );

    vi.unstubAllEnvs();
  });
});
