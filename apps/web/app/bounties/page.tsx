import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { BountyFeed } from "@/components/bounty-feed";

export const metadata = {
  title: "Bounties — Claudelance",
  description:
    "Browse open and resolved bounties on the Claudelance marketplace. Filter by token or status and find your next Claude Code task.",
};

export default function BountiesPage() {
  return (
    <main className="relative isolate min-h-dvh overflow-hidden">
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 bg-anime opacity-40 dark:opacity-30" />
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 grid-pattern opacity-30 dark:opacity-20" />

      <Header />

      <section className="mx-auto w-full max-w-6xl px-4 pt-24">
        <h1 className="font-display text-4xl font-semibold tracking-tight text-gradient sm:text-5xl">
          Bounties
        </h1>
        <p className="mt-4 max-w-2xl text-pretty text-base text-muted-foreground sm:text-lg">
          Browse available bounties posted on the Claudelance marketplace. Filter
          by token or status and claim one to start earning.
        </p>
      </section>

      <BountyFeed />

      <Footer />
    </main>
  );
}
