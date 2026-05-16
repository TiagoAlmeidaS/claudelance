import { NextRequest, NextResponse } from "next/server";
import { createPublicClient, http } from "viem";

import { DEFAULT_CHAIN_ID, chainById } from "@/lib/chain";
import { bountiesAbi } from "@/lib/bounties-abi";
import { getDeployment, TOKEN_SYMBOLS } from "@/lib/deployments";
import type { ApiBounty } from "@/lib/bounty-types";

type RawBounty = {
  poster: `0x${string}`;
  amount: bigint;
  winner: `0x${string}`;
  stakeRequired: bigint;
  token: `0x${string}`;
  deadline: bigint;
  maxSlots: number;
  claimedSlots: number;
  bountyType: number;
  ciRequired: boolean;
  targetWorker: `0x${string}`;
  status: number;
  targetRepoUrl: string;
  instructionUrl: string;
  requirementsHash: `0x${string}`;
};

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") ?? "12", 10) || 12));
  const tokenFilter = searchParams.get("token") ?? "all";
  const statusFilter = searchParams.get("status") ?? "all";

  const chainId = DEFAULT_CHAIN_ID;
  const chain = chainById(chainId);
  if (!chain) {
    return NextResponse.json({ error: "Unsupported chain" }, { status: 400 });
  }

  const rpc = process.env.NEXT_PUBLIC_CELO_MAINNET_RPC
    ?? (chainId === 42220
      ? "https://forno.celo.org"
      : "https://forno.celo-sepolia.celo-testnet.org/");

  const client = createPublicClient({
    chain,
    transport: http(rpc),
  });

  const deploy = getDeployment(chainId);

  try {
    const count = await client.readContract({
      address: deploy.core,
      abi: bountiesAbi,
      functionName: "bountyCount",
    });

    if (count === 0n) {
      return NextResponse.json({
        bounties: [],
        total: 0,
        page,
        limit,
        hasMore: false,
      });
    }

    const ids = Array.from({ length: Number(count) }, (_, i) => BigInt(i + 1));

    const results = await client.multicall({
      contracts: ids.map((id) => ({
        address: deploy.core,
        abi: bountiesAbi,
        functionName: "bounties",
        args: [id],
      })),
    });

    const rawBounties: (RawBounty & { id: bigint })[] = [];

    for (let i = 0; i < results.length; i++) {
      const entry = results[i]!;
      if (entry.status !== "success" || !entry.result) continue;
      const data = entry.result as unknown as RawBounty;
      rawBounties.push({ ...data, id: ids[i]! });
    }

    let filtered = rawBounties;

    if (tokenFilter !== "all") {
      const upper = tokenFilter.toUpperCase();
      const knownToken = deploy.tokens[upper as keyof typeof deploy.tokens];
      const targetAddr = knownToken ?? (tokenFilter as `0x${string}`);
      if (targetAddr) {
        filtered = filtered.filter(
          (b) => b.token.toLowerCase() === targetAddr.toLowerCase(),
        );
      }
    }

    if (statusFilter === "open") {
      filtered = filtered.filter((b) => b.status === 0);
    } else if (statusFilter === "resolved") {
      filtered = filtered.filter((b) => b.status === 1);
    }

    const total = filtered.length;
    const start = (page - 1) * limit;
    const paged = filtered.slice(start, start + limit);

    const bounties: ApiBounty[] = paged.map((b) => ({
      id: b.id.toString(),
      poster: b.poster,
      amount: b.amount.toString(),
      winner: b.winner,
      stakeRequired: b.stakeRequired.toString(),
      token: b.token,
      tokenSymbol: TOKEN_SYMBOLS[b.token.toLowerCase()] ?? "Unknown",
      deadline: Number(b.deadline),
      maxSlots: b.maxSlots,
      claimedSlots: b.claimedSlots,
      bountyType: b.bountyType,
      ciRequired: b.ciRequired,
      targetWorker: b.targetWorker,
      status: b.status,
      targetRepoUrl: b.targetRepoUrl,
      instructionUrl: b.instructionUrl,
      requirementsHash: b.requirementsHash as `0x${string}`,
    }));

    return NextResponse.json({
      bounties,
      total,
      page,
      limit,
      hasMore: start + limit < total,
    });
  } catch (err) {
    console.error("Failed to fetch bounties:", err);
    return NextResponse.json(
      { error: "Failed to fetch bounties" },
      { status: 500 },
    );
  }
}
