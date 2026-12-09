import type { Metadata } from 'next';
import Link from 'next/link';
import { AnswerPage, type Faq } from '../components/AnswerPage';
import { ELIGIBILITY, FACTS_VERIFIED, RPC_CLOSED_MESSAGE, faucetConfig, getRpcFaucetStatus } from '../lib/answers';

const PATH = '/solana-airdrop-not-working';
const CLOSED_TITLE = 'solana airdrop not working: "RPC faucet is closed" (410)';
const OPEN_TITLE = 'solana airdrop not working on devnet: causes and fixes';

export async function generateMetadata(): Promise<Metadata> {
  const { amount, cooldownHours } = faucetConfig();
  const rpc = await getRpcFaucetStatus();
  const why = rpc.closed === false
    ? 'solana airdrop failing on devnet? Check the cluster and rate limits.'
    : 'solana airdrop fails with error 410 because the public devnet RPC faucet is closed.';
  return {
    title: rpc.closed === false ? OPEN_TITLE : CLOSED_TITLE,
    description: `${why} Get ${amount} devnet SOL every ${cooldownHours}h from a web faucet instead.`,
    alternates: { canonical: PATH },
  };
}

const code = 'mt-3 block whitespace-pre overflow-x-auto rounded-lg bg-gray-900 p-4 text-sm text-gray-100';

export default async function SolanaAirdropNotWorking() {
  const { amount, cooldownHours } = faucetConfig();
  const rpc = await getRpcFaucetStatus();
  const updated = rpc.checkedAt && rpc.checkedAt > FACTS_VERIFIED ? rpc.checkedAt : FACTS_VERIFIED;
  const closed = rpc.closed !== false;

  const answerText = closed
    ? `Because Solana closed the public RPC faucet on devnet and testnet. solana airdrop now gets error 410, "The RPC faucet is closed on this cluster"${rpc.checkedAt ? ` (checked ${rpc.checkedAt})` : ''}, whatever wallet or amount you use, so nothing in your setup is broken. Get devnet SOL from a web faucet instead: devnetfaucet.org sends ${amount} SOL every ${cooldownHours} hours to ${ELIGIBILITY}. For unlimited local SOL, run solana-test-validator.`
    : `The public devnet RPC faucet is currently open, so failures usually mean a rate limit or a CLI pointed at mainnet-beta. Run solana config get to check the cluster, wait and retry, or use a web faucet: devnetfaucet.org sends ${amount} SOL every ${cooldownHours} hours with GitHub sign-in.`;

  const allFaqs: Faq[] = [
    {
      question: 'Will solana airdrop work again on devnet?',
      answer: `The error message itself points to faucet.solana.com as the place to get test SOL. This page re-checks the public RPC every 6 hours and changes if the faucet reopens.`,
    },
    {
      question: 'Does solana airdrop work on a local validator?',
      answer: 'Yes. Start solana-test-validator, then run solana airdrop 100 <ADDRESS> --url localhost. A local validator has no rate limits, but its SOL only exists on your machine, not on devnet.',
    },
    {
      question: 'Does requestAirdrop in @solana/web3.js or @solana/kit still work?',
      answer: 'Not on the public devnet or testnet endpoints. The SDK calls the same requestAirdrop RPC method as the CLI, so it gets the same 410 error. Fund a test wallet from a web faucet once, then transfer from it in your tests, or point tests at solana-test-validator.',
    },
    {
      question: 'Why does solana airdrop fail on mainnet-beta?',
      answer: 'Mainnet has no faucet, so airdrops there always fail. Run solana config get, and if the RPC URL is mainnet-beta, switch with solana config set --url devnet.',
    },
  ];
  // The faucet-closed questions only make sense while it is closed
  const faqs = closed ? allFaqs : allFaqs.filter(f => !f.question.startsWith('Will') && !f.question.startsWith('Does requestAirdrop'));

  return (
    <AnswerPage
      path={PATH}
      title={closed ? CLOSED_TITLE : OPEN_TITLE}
      h1="solana airdrop not working on devnet"
      question="Why is solana airdrop failing on devnet?"
      answer={answerText}
      answerText={answerText}
      updated={updated}
      faqs={faqs}
    >
      {closed && (
        <section className="mt-10">
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">The error</h2>
          <p className="mt-2">The CLI shows the RPC&apos;s reply. The raw JSON-RPC response from api.devnet.solana.com is:</p>
          <code className={code}>
            {`{"jsonrpc":"2.0","error":{"code":410,"message":"${rpc.message ?? RPC_CLOSED_MESSAGE}"},"id":1}`}
          </code>
          <p className="mt-3">api.testnet.solana.com returns the same error.</p>
        </section>
      )}

      <section className="mt-10">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">Fixes</h2>
        <ol className="mt-3 list-decimal pl-6 space-y-2">
          <li>
            <strong>Use a web faucet.</strong> <Link href="/" className="text-blue-600 dark:text-blue-400 hover:underline">devnetfaucet.org</Link> sends {amount} devnet
            SOL every {cooldownHours} hours after GitHub sign-in. <a href="https://faucet.solana.com" className="text-blue-600 dark:text-blue-400 hover:underline">faucet.solana.com</a> allows
            2 requests every 8 hours. See <Link href="/how-to-get-devnet-sol" className="text-blue-600 dark:text-blue-400 hover:underline">all options compared</Link>.
          </li>
          <li>
            <strong>Use a local validator for tests.</strong>
            <code className={code}>{'solana-test-validator\nsolana airdrop 100 <ADDRESS> --url localhost'}</code>
          </li>
          <li>
            <strong>Check your cluster.</strong> <code>solana config get</code> should show <code>https://api.devnet.solana.com</code>.
            Mainnet has no faucet.
          </li>
        </ol>
      </section>
    </AnswerPage>
  );
}
