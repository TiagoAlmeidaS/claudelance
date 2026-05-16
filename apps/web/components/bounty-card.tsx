"use client";

import {
  Clock,
  ExternalLink,
  GitBranch,
  User,
  Users,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";

type BountyCardProps = {
  id: string;
  poster: string;
  amount: string;
  tokenSymbol: string;
  deadline: number;
  maxSlots: number;
  claimedSlots: number;
  status: number;
  targetWorker: string;
  targetRepoUrl: string;
  instructionUrl: string;
};

const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000";

function shortAddress(addr: string): string {
  return `${addr.slice(0, 6)}\u2026${addr.slice(-4)}`;
}

function formatDeadline(deadline: number): string {
  const now = Math.floor(Date.now() / 1000);
  const remaining = deadline - now;
  if (remaining <= 0) return "Expired";
  if (remaining < 3600) return `${Math.floor(remaining / 60)}m left`;
  if (remaining < 86400) return `${Math.floor(remaining / 3600)}h left`;
  if (remaining < 604800) return `${Math.floor(remaining / 86400)}d left`;
  return `${Math.floor(remaining / 604800)}w left`;
}

function repoShort(url: string): string {
  try {
    const u = new URL(url);
    const parts = u.pathname.replace(/^\//, "").split("/");
    if (parts.length >= 2) return `${parts[0]}/${parts[1]}`;
    return url;
  } catch {
    return url || "No repo";
  }
}

const tokenColors: Record<string, string> = {
  cUSD: "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400",
  CELO: "bg-amber-500/20 text-amber-600 dark:text-amber-400",
  USDC: "bg-blue-500/20 text-blue-600 dark:text-blue-400",
};

const statusLabels: Record<number, string> = {
  0: "Open",
  1: "Resolved",
  2: "Cancelled",
  3: "Expired",
};

const statusColors: Record<number, string> = {
  0: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  1: "bg-muted text-muted-foreground",
  2: "bg-destructive/15 text-destructive",
  3: "bg-destructive/15 text-destructive",
};

export function BountyCard({
  amount,
  tokenSymbol,
  deadline,
  maxSlots,
  claimedSlots,
  status,
  targetWorker,
  targetRepoUrl,
  poster,
}: BountyCardProps) {
  const isDirectHire = targetWorker.toLowerCase() !== ZERO_ADDRESS;
  const isOpen = status === 0;
  const href = isOpen && targetRepoUrl ? targetRepoUrl : undefined;

  const Wrapper = href
    ? ({ children }: { children: React.ReactNode }) => (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="block transition-all hover:-translate-y-0.5"
        >
          {children}
        </a>
      )
    : ({ children }: { children: React.ReactNode }) => <>{children}</>;

  return (
    <Wrapper>
      <Card
        className={cn(
          "group h-full transition-all duration-200",
          href && "cursor-pointer hover:shadow-glass-strong hover:border-primary/30",
        )}
      >
        <CardContent className="flex h-full flex-col gap-3 p-5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
                  tokenColors[tokenSymbol] ?? "bg-muted text-muted-foreground",
                )}
              >
                {tokenSymbol}
              </span>
              <span className="font-display text-lg font-semibold tracking-tight">
                {Number(amount) / 1e18 < 1
                  ? (Number(amount) / 1e18).toFixed(4)
                  : (Number(amount) / 1e18).toFixed(2)}
              </span>
            </div>
            <span
              className={cn(
                "inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
                statusColors[status] ?? "bg-muted text-muted-foreground",
              )}
            >
              {statusLabels[status] ?? "Unknown"}
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <GitBranch className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{repoShort(targetRepoUrl)}</span>
            {targetRepoUrl && (
              <ExternalLink className="ml-auto h-3 w-3 shrink-0 opacity-0 transition-opacity group-hover:opacity-100" />
            )}
          </div>

          <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <User className="h-3 w-3" />
              {shortAddress(poster)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {formatDeadline(deadline)}
            </span>
            {!isDirectHire && (
              <span className="inline-flex items-center gap-1">
                <Users className="h-3 w-3" />
                {claimedSlots}/{maxSlots}
              </span>
            )}
            {isDirectHire && (
              <span className="inline-flex items-center gap-1 rounded bg-accent/30 px-1.5 py-0.5 text-[10px]">
                Direct Hire
              </span>
            )}
          </div>
        </CardContent>
      </Card>
    </Wrapper>
  );
}
