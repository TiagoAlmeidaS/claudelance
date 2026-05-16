"use client";

import { useTransactionToast, type TxStatus } from "@/hooks/use-transaction-toast";

export interface TransactionToastProps {
  hash?: `0x${string}`;
  onStatusChange?: (status: TxStatus) => void;
}

export function TransactionToast({ hash, onStatusChange }: TransactionToastProps) {
  const { status } = useTransactionToast(hash);

  if (onStatusChange && status !== "idle") {
    onStatusChange(status);
  }

  return null;
}

export { TxStatus };
