import type { Metadata } from 'next';
import Link from 'next/link';
import { AnswerPage, type Faq } from '../components/AnswerPage';
import {
  FACTS_VERIFIED,
  OFFICIAL_FAUCET_LIMIT,
  ZEROTX_DRIP_LIMIT,
  ELIGIBILITY,
  faucetConfig,
  getAirdropsLast24h,
  getRpcFaucetStatus,
} from '../lib/answers';

const PATH = '/how-to-get-devnet-sol';
const TITLE = 'How to get devnet SOL: Solana devnet faucets compared';

export async function generateMetadata(): Promise<Metadata> {
  const { amount, cooldownHours } = faucetConfig();
  const rpc = await getRpcFaucetStatus();
  const lead = rpc.closed === false ? 'Every way to get devnet SOL, compared.' : 'solana airdrop no longer works on devnet.';
  return {
    title: TITLE,
    description: `${lead} Get ${amount} devnet SOL every ${cooldownHours}h at devnetfaucet.org, or compare faucet.solana.com, 0tx and a local validator.`,
    alternates: { canonical: PATH },
  };
}

const td = 'border-b border-gray-200 dark:border-gray-800 px-3 py-2 align-top';

export default async function HowToGetDevnetSol() {
  const { amount, cooldownHours } = faucetConfig();
  const [rpc, last24h] = await Promise.all([getRpcFaucetStatus(), getAirdropsLast24h()]);
  const updated = rpc.checkedAt && rpc.checkedAt > FACTS_VERIFIED ? rpc.checkedAt : FACTS_VERIFIED;

  const cliSentence = rpc.closed === false
    ? `The solana airdrop command currently works on devnet, but it is rate limited and gives small amounts.`
    : `The solana airdrop command no longer works: Solana closed the public devnet RPC faucet, which answers with error 410${rpc.checkedAt ? ` (checked ${rpc.checkedAt})` : ''}.`;
  const answerText = `Use a web faucet. ${cliSentence} devnetfaucet.org sends ${amount} devnet SOL every ${cooldownHours} hours to ${ELIGIBILITY}; faucet.solana.com allows ${OFFICIAL_FAUCET_LIMIT}. Devnet SOL is free test currency with no value, and no faucet ever needs your private key or seed phrase.`;

  const faqs: Faq[] = [
    {
      question: 'Why does solana airdrop fail on devnet?',
      answer: rpc.closed === false
        ? 'Most failures are rate limits on the public RPC or a CLI pointed at mainnet-beta. Run solana config get to check the cluster, or use a web faucet.'
        : 'The public devnet and testnet RPC endpoints no longer hand out SOL. requestAirdrop returns error 410, "The RPC faucet is closed on this cluster", so the CLI fails no matter which wallet or amount you use. Use a web faucet or a local validator instead.',
    },
    {
      question: 'How much devnet SOL do I need to deploy a program?',
      answer: `At least the rent for the program's data account, which grows with program size: on devnet that is about 0.26 SOL per 100 KB (getMinimumBalanceForRentExemption, checked ${FACTS_VERIFIED}), plus transaction fees. devnetfaucet.org sends ${amount} SOL at a time.`,
    },
    {
      question: 'Who can use devnetfaucet.org?',
      answer: `Developers who sign in with GitHub. Accounts with a repository in a Solana ecosystem project qualify straight away; other accounts unlock it by following @ferric on X and posting about the faucet. Each account can claim ${amount} SOL once every ${cooldownHours} hours.`,
    },
    {
      question: 'Is devnet SOL worth anything?',
      answer: 'No. Devnet is a test network, and its SOL cannot be sold, bridged or moved to mainnet. Anyone selling devnet SOL, or asking for a private key to send it, is running a scam.',
    },
    {
      question: 'Why do other sites list different faucet limits?',
      answer: `Faucet limits change often and many guides are out of date. The limits on this page were checked on ${FACTS_VERIFIED}; the devnetfaucet.org amount is read from its live configuration.`,
    },
  ];

  return (
    <AnswerPage
      path={PATH}
      title={TITLE}
      h1="How to get devnet SOL"
      question="How do I get devnet SOL?"
      answer={answerText}
      answerText={answerText}
      updated={updated}
      datesNote={<>{last24h} airdrops sent by devnetfaucet.org in the last 24 hours</>}
      faqs={faqs}
    >
      <section className="mt-10">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">Ways to get devnet SOL, compared</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="font-semibold">
                <th className={td}>Option</th>
                <th className={td}>Amount</th>
                <th className={td}>Limit</th>
                <th className={td}>Sign-in</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className={td}><Link href="/" className="text-blue-600 dark:text-blue-400 hover:underline">devnetfaucet.org</Link></td>
                <td className={td}>{amount} SOL</td>
                <td className={td}>Once every {cooldownHours} hours</td>
                <td className={td}>GitHub</td>
              </tr>
              <tr>
                <td className={td}><a href="https://faucet.solana.com" className="text-blue-600 dark:text-blue-400 hover:underline">faucet.solana.com</a></td>
                <td className={td}>Chosen on the page</td>
                <td className={td}>{OFFICIAL_FAUCET_LIMIT}</td>
                <td className={td}>Optional GitHub</td>
              </tr>
              <tr>
                <td className={td}><a href="https://0tx.io/drip" className="text-blue-600 dark:text-blue-400 hover:underline">0tx.io drip</a></td>
                <td className={td}>0.1 SOL</td>
                <td className={td}>{ZEROTX_DRIP_LIMIT}</td>
                <td className={td}>None (built for coding agents)</td>
              </tr>
              <tr>
                <td className={td}><code>solana airdrop</code> (public RPC)</td>
                <td className={td}>None</td>
                <td className={td}>{rpc.closed === false ? 'Rate limited' : 'Closed (error 410)'}</td>
                <td className={td}>None</td>
              </tr>
              <tr>
                <td className={td}><code>solana-test-validator</code></td>
                <td className={td}>Unlimited</td>
                <td className={td}>Local network only, not devnet</td>
                <td className={td}>None</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
          Third-party limits as shown on each site on {FACTS_VERIFIED}. Not affiliated with the Solana Foundation.
        </p>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">Get devnet SOL from devnetfaucet.org</h2>
        <ol className="mt-3 list-decimal pl-6 space-y-1">
          <li>Copy your wallet address (run <code>solana address</code>, or copy it from your wallet app).</li>
          <li>Open <Link href="/" className="text-blue-600 dark:text-blue-400 hover:underline">devnetfaucet.org</Link>, paste the address and click <strong>Airdrop with GitHub</strong> to sign in.</li>
          <li>Click <strong>Get Airdrop</strong>. If your GitHub account has no Solana project repo, the page first asks you to follow @ferric on X, post about the faucet and enter your X username.</li>
          <li>{amount} devnet SOL arrives in a few seconds.</li>
          <li>Check it with <code>solana balance --url devnet</code>.</li>
        </ol>
      </section>
    </AnswerPage>
  );
}
