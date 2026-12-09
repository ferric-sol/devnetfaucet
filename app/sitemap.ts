import type { MetadataRoute } from 'next';
import { FACTS_VERIFIED, SITE_URL, getRpcFaucetStatus } from './lib/answers';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const rpc = await getRpcFaucetStatus();
  const answersUpdated = rpc.checkedAt && rpc.checkedAt > FACTS_VERIFIED ? rpc.checkedAt : FACTS_VERIFIED;
  return [
    { url: `${SITE_URL}/` },
    { url: `${SITE_URL}/how-to-get-devnet-sol`, lastModified: answersUpdated },
    { url: `${SITE_URL}/solana-airdrop-not-working`, lastModified: answersUpdated },
  ];
}
