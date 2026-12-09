import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { SessionProvider } from "./components/SessionProvider";
import { getServerSession } from "next-auth/next";
import { authOptions } from "./lib/auth";
import { Analytics } from "@vercel/analytics/react"
import { Footer } from "./components/Footer";
import { SITE_URL } from "./lib/site";

const inter = Inter({ subsets: ["latin"] });

const airdropAmount = Number(process.env.NEXT_PUBLIC_AIRDROP_AMOUNT) || 20;
const cooldownHours = Number(process.env.TIMEOUT_HOURS) || 24;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: `Solana Devnet Faucet: ${airdropAmount} devnet SOL every ${cooldownHours} hours`,
  description: `Get ${airdropAmount} devnet SOL every ${cooldownHours} hours with GitHub sign-in. solana airdrop no longer works on devnet; this faucet does.`,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getServerSession(authOptions);
  
  return (
    <html lang="en">
      <body className={inter.className}>
        <SessionProvider session={session}>
          {children}
          <Footer />
          <Analytics />
        </SessionProvider>
      </body>
    </html>
  );
}
