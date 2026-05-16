"use client";

import { useEffect, useRef } from "react";
import { useWaitForTransactionReceipt, useChainId } from "wagmi";
import { toast } from "sonner";
import { ExternalLink, Loader2, CheckCircle2, XCircle } from "lucide-react";
import { chainById } from "@/lib/chain";

export type TxStatus = "idle" | "pending" | "confirmed" | "failed";

function getExplorerUrl(chainId: number, hash: string): string | null {
  const chain = chainById(chainId);
  if (!chain?.blockExplorers?.default) return null;
  const base = chain.blockExplorers.default.url.replace(/\/+$/, "");
  return `${base}/tx/${hash}`;
}

export function useTransactionToast(hash?: `0x${string}`): { status: TxStatus } {
  const chainId = useChainId();
  const toastIdRef = useRef<string | number | null>(null);
  const prevHashRef = useRef<string | undefined>(undefined);

  const { data: receipt, isLoading, isError } = useWaitForTransactionReceipt({
    hash,
    query: { enabled: !!hash },
  });

  useEffect(() => {
    if (!hash) {
      prevHashRef.current = undefined;
      return;
    }
    if (hash === prevHashRef.current) return;
    prevHashRef.current = hash;

    if (toastIdRef.current) {
      toast.dismiss(toastIdRef.current);
    }

    const explorerUrl = getExplorerUrl(chainId, hash);
    toastIdRef.current = toast.custom(
      (id) => (
        <TxToastContent id={id} status="pending" hash={hash} explorerUrl={explorerUrl} />
      ),
      { duration: Infinity },
    );
  }, [hash, chainId]);

  useEffect(() => {
    if (!receipt || !toastIdRef.current) return;

    const status: TxStatus =
      receipt.status === "success" ? "confirmed" : "failed";

    const explorerUrl = getExplorerUrl(chainId, hash!);

    toast.custom(
      (id) => (
        <TxToastContent id={id} status={status} hash={hash!} explorerUrl={explorerUrl} />
      ),
      {
        id: toastIdRef.current,
        duration: status === "confirmed" ? 8000 : Infinity,
      },
    );

    toastIdRef.current = null;
  }, [receipt, hash, chainId]);

  useEffect(() => {
    if (!isError || !toastIdRef.current) return;

    const explorerUrl = getExplorerUrl(chainId, hash!);

    toast.custom(
      (id) => (
        <TxToastContent id={id} status="failed" hash={hash!} explorerUrl={explorerUrl} />
      ),
      { id: toastIdRef.current, duration: Infinity },
    );

    toastIdRef.current = null;
  }, [isError, hash, chainId]);

  useEffect(() => {
    return () => {
      if (toastIdRef.current) {
        toast.dismiss(toastIdRef.current);
      }
    };
  }, []);

  if (!hash) return { status: "idle" as TxStatus };
  if (isLoading) return { status: "pending" as TxStatus };
  if (receipt?.status === "success") return { status: "confirmed" as TxStatus };
  if (receipt || isError) return { status: "failed" as TxStatus };
  return { status: "pending" as TxStatus };
}

function TxToastContent({
  id: _id,
  status,
  hash,
  explorerUrl,
}: {
  id: string | number;
  status: TxStatus;
  hash: string;
  explorerUrl: string | null;
}) {
  return (
    <div className="flex w-full items-start gap-3">
      <span className="mt-0.5 shrink-0">
        {status === "pending" && (
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
        )}
        {status === "confirmed" && (
          <CheckCircle2 className="h-5 w-5 text-emerald-500" />
        )}
        {status === "failed" && (
          <XCircle className="h-5 w-5 text-destructive" />
        )}
      </span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="text-sm font-medium">
          {status === "pending" && "Transaction pending\u2026"}
          {status === "confirmed" && "Transaction confirmed"}
          {status === "failed" && "Transaction failed"}
        </span>
        {status === "pending" && (
          <span className="text-xs text-muted-foreground">
            Waiting for confirmation\u2026
          </span>
        )}
        {status === "confirmed" && (
          <span className="text-xs text-muted-foreground">
            Your transaction has been confirmed on-chain.
          </span>
        )}
        {explorerUrl && (
          <a
            href={explorerUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-0.5 inline-flex items-center gap-1 text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground"
          >
            <ExternalLink className="h-3 w-3" />
            View on Celoscan
          </a>
        )}
      </div>
    </div>
  );
}
