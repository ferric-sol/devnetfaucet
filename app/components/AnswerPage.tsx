import Link from 'next/link';
import type { ReactNode } from 'react';
import { PUBLISHED, SITE_URL } from '../lib/answers';

export interface Faq {
  question: string;
  answer: string;
}

interface AnswerPageProps {
  path: string;
  title: string;
  h1: string;
  question: string;
  answer: ReactNode;
  answerText: string; // plain-text copy of `answer`, for JSON-LD
  updated: string;
  datesNote?: ReactNode;
  faqs: Faq[];
  children?: ReactNode;
}

const RELATED = [
  { href: '/', label: 'Devnet faucet' },
  { href: '/how-to-get-devnet-sol', label: 'How to get devnet SOL' },
  { href: '/solana-airdrop-not-working', label: 'solana airdrop not working' },
];

export function AnswerPage({ path, title, h1, question, answer, answerText, updated, datesNote, faqs, children }: AnswerPageProps) {
  const url = `${SITE_URL}${path}`;
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: title,
      url,
      datePublished: PUBLISHED,
      dateModified: updated,
      author: { '@type': 'Organization', name: 'devnetfaucet.org', url: SITE_URL },
      publisher: { '@type': 'Organization', name: 'devnetfaucet.org', url: SITE_URL },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [{ question, answer: answerText }, ...faqs].map(f => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: { '@type': 'Answer', text: f.answer },
      })),
    },
  ];

  return (
    <main className="min-h-screen bg-gradient-to-b from-white to-gray-100 dark:from-gray-900 dark:to-black">
      <article className="mx-auto max-w-3xl px-4 py-10 md:py-16 text-gray-800 dark:text-gray-200 answer-page">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-gray-900 dark:text-white">{h1}</h1>
        <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
          <time dateTime={PUBLISHED}>Published {PUBLISHED}</time> · <time dateTime={updated}>Updated {updated}</time>
          {datesNote && <> · {datesNote}</>}
        </p>

        <section className="mt-8 rounded-xl border border-purple-200 dark:border-purple-900 bg-white dark:bg-zinc-900/60 p-5 shadow-sm">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{question}</h2>
          <p className="mt-2 leading-relaxed">{answer}</p>
        </section>

        {children}

        <section className="mt-10">
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">Questions</h2>
          {faqs.map(f => (
            <div key={f.question} className="mt-5">
              <h3 className="font-semibold text-gray-900 dark:text-white">{f.question}</h3>
              <p className="mt-1 leading-relaxed">{f.answer}</p>
            </div>
          ))}
        </section>

        <nav className="mt-12 border-t border-gray-200 dark:border-gray-800 pt-6 text-sm">
          Related:{' '}
          {RELATED.filter(r => r.href !== path).map((r, i) => (
            <span key={r.href}>
              {i > 0 && ' · '}
              <Link href={r.href} className="text-blue-600 dark:text-blue-400 hover:underline">{r.label}</Link>
            </span>
          ))}
        </nav>
      </article>
    </main>
  );
}
