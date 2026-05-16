"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Loader2, PackageOpen } from "lucide-react";

import { Button } from "@/components/ui/button";
import { BountyCard } from "@/components/bounty-card";
import type { ApiBounty, BountyApiResponse } from "@/lib/bounty-types";

type FilterKey = "all" | "cUSD" | "CELO" | "USDC" | "open" | "resolved";

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: "cUSD", label: "cUSD" },
  { key: "CELO", label: "CELO" },
  { key: "USDC", label: "USDC" },
  { key: "open", label: "Open" },
  { key: "resolved", label: "Resolved" },
];

function isTokenFilter(key: FilterKey): boolean {
  return key === "cUSD" || key === "CELO" || key === "USDC";
}

function isStatusFilter(key: FilterKey): boolean {
  return key === "open" || key === "resolved";
}

export function BountyFeed() {
  const [bounties, setBounties] = useState<ApiBounty[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tokenFilter, setTokenFilter] = useState<FilterKey>("all");
  const [statusFilter, setStatusFilter] = useState<FilterKey>("all");

  const sentinelRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef(1);
  const loadingRef = useRef(false);

  const fetchBounties = useCallback(async (reset: boolean) => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      params.set("page", String(reset ? 1 : pageRef.current));
      params.set("limit", "12");
      if (tokenFilterRef.current !== "all") params.set("token", tokenFilterRef.current);
      if (statusFilterRef.current !== "all") params.set("status", statusFilterRef.current);

      const res = await fetch(`/api/bounties?${params}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: BountyApiResponse = await res.json();

      if (reset) {
        setBounties(data.bounties);
        pageRef.current = 1;
      } else {
        setBounties((prev) => [...prev, ...data.bounties]);
      }
      setHasMore(data.hasMore);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to fetch bounties");
    } finally {
      setLoading(false);
      loadingRef.current = false;
    }
  }, []);

  const tokenFilterRef = useRef(tokenFilter);
  const statusFilterRef = useRef(statusFilter);
  tokenFilterRef.current = tokenFilter;
  statusFilterRef.current = statusFilter;

  const handleFilterClick = (key: FilterKey) => {
    if (key === "all") {
      setTokenFilter("all");
      setStatusFilter("all");
    } else if (isTokenFilter(key)) {
      setTokenFilter(key);
    } else if (isStatusFilter(key)) {
      setStatusFilter(key);
    }
    pageRef.current = 1;
  };

  useEffect(() => {
    fetchBounties(true);
  }, [tokenFilter, statusFilter, fetchBounties]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const first = entries[0];
        if (!first) return;
        if (first.isIntersecting && hasMore && !loadingRef.current) {
          pageRef.current += 1;
          fetchBounties(false);
        }
      },
      { threshold: 0.1 },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, fetchBounties]);

  const isActive = (key: FilterKey) => {
    if (key === "all") return tokenFilter === "all" && statusFilter === "all";
    if (isTokenFilter(key)) return tokenFilter === key;
    if (isStatusFilter(key)) return statusFilter === key;
    return false;
  };

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-8">
      <div className="mb-8 flex flex-wrap items-center gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => handleFilterClick(f.key)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
              isActive(f.key)
                ? "bg-primary text-primary-foreground shadow-glow"
                : "glass text-muted-foreground hover:text-foreground"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="glass rounded-2xl p-6 text-center text-sm text-destructive">
          {error}
        </div>
      )}

      {!error && bounties.length === 0 && !loading && (
        <div className="glass flex flex-col items-center gap-4 rounded-3xl p-12 text-center">
          <PackageOpen className="h-12 w-12 text-muted-foreground/50" />
          <div>
            <p className="text-lg font-medium">No bounties yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Be the first to post a bounty and earn from idle Claude Code
              subscriptions.
            </p>
          </div>
          <Link href="/post">
            <Button variant="primary">Post a bounty</Button>
          </Link>
        </div>
      )}

      <div
        className={`grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 ${
          bounties.length > 0 ? "" : "hidden"
        }`}
      >
        {bounties.map((b) => (
          <BountyCard
            key={b.id}
            id={b.id}
            poster={b.poster}
            amount={b.amount}
            tokenSymbol={b.tokenSymbol}
            deadline={b.deadline}
            maxSlots={b.maxSlots}
            claimedSlots={b.claimedSlots}
            status={b.status}
            targetWorker={b.targetWorker}
            targetRepoUrl={b.targetRepoUrl}
            instructionUrl={b.instructionUrl}
          />
        ))}
      </div>

      {loading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      )}

      <div ref={sentinelRef} className="h-4" />

      {!hasMore && bounties.length > 0 && (
        <p className="py-8 text-center text-sm text-muted-foreground">
          All bounties loaded
        </p>
      )}
    </section>
  );
}
