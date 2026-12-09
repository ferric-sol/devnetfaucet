// Shared facts for the answer pages (/how-to-get-devnet-sol, /solana-airdrop-not-working).
// Every number on those pages comes from here: config, live checks, or facts with a verified date.
import { unstable_cache } from 'next/cache';
import { getRecentAirdrops } from '../airdrop';

export { SITE_URL } from './site';
export const PUBLISHED = '2026-12-08';
// Date the third-party facts below were last checked by hand
export const FACTS_VERIFIED = '2026-12-08';

export const OFFICIAL_FAUCET_LIMIT = '2 requests every 8 hours (more with GitHub sign-in)';
export const ZEROTX_DRIP_LIMIT = '0.1 SOL per address per 24 hours';

// Who qualifies on devnetfaucet.org, in the words the answer pages use
export const ELIGIBILITY = 'developers who sign in with GitHub (accounts without a Solana project repo first follow @ferric on X and post about the faucet)';

export function faucetConfig() {
  return {
    amount: Number(process.env.NEXT_PUBLIC_AIRDROP_AMOUNT) || 20,
    cooldownHours: Number(process.env.TIMEOUT_HOURS) || 24,
  };
}

export interface RpcFaucetStatus {
  // true: the RPC answered 410 "faucet closed"; false: it accepted the request; null: unknown
  closed: boolean | null;
  message: string | null;
  checkedAt: string | null; // YYYY-MM-DD, only set when the check got a definite answer
}

// Asks api.devnet.solana.com for a 1-lamport airdrop to a throwaway address and reads the answer.
async function checkRpcFaucet(): Promise<RpcFaucetStatus> {
  try {
    const response = await fetch('https://api.devnet.solana.com', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'requestAirdrop',
        params: ['11111111111111111111111111111112', 1],
      }),
      cache: 'no-store',
      signal: AbortSignal.timeout(5_000),
    });
    const body = await response.json();
    const today = new Date().toISOString().slice(0, 10);
    if (body?.error?.code === 410) {
      return { closed: true, message: body.error.message ?? null, checkedAt: today };
    }
    if (body?.result) {
      return { closed: false, message: null, checkedAt: today };
    }
    return { closed: null, message: body?.error?.message ?? null, checkedAt: null };
  } catch {
    return { closed: null, message: null, checkedAt: null };
  }
}

export const getRpcFaucetStatus = unstable_cache(checkRpcFaucet, ['rpc-faucet-status'], {
  revalidate: 6 * 60 * 60,
});

export async function getAirdropsLast24h(): Promise<number> {
  const history = await getRecentAirdrops(100);
  const since = Date.now() - 24 * 60 * 60 * 1000;
  return history.filter(a => a.timestamp >= since).length;
}

export const RPC_CLOSED_MESSAGE = 'The RPC faucet is closed on this cluster. Request test SOL at https://faucet.solana.com';
