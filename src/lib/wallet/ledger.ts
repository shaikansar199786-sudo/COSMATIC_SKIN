import { db } from "@/lib/db";
import type { Prisma, WalletTransactionReason } from "@/generated/client2";

const roundCurrency = (n: number) => Math.round(n * 100) / 100;

export async function creditWalletInTx(
  tx: Prisma.TransactionClient,
  params: {
    userId: string;
    amount: number;
    reason: WalletTransactionReason;
    orderId?: string;
    refundId?: string;
    note: string;
    createdBy: string;
  }
) {
  const amount = roundCurrency(params.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Wallet credit amount must be greater than 0.");
  }

  // Row-level lock on User to serialize concurrent wallet mutations
  const locked = await tx.$queryRaw<Array<{ walletBalance: number }>>`
    SELECT "walletBalance" FROM "User" WHERE "id" = ${params.userId} FOR UPDATE
  `;
  const currentBalance = roundCurrency(Number(locked[0]?.walletBalance ?? 0));
  const balanceAfter = roundCurrency(currentBalance + amount);

  const entry = await tx.walletTransaction.create({
    data: {
      userId: params.userId,
      type: "CREDIT",
      amount,
      reason: params.reason,
      orderId: params.orderId || null,
      refundId: params.refundId || null,
      note: params.note,
      createdBy: params.createdBy,
      balanceAfter,
    },
  });

  await tx.user.update({
    where: { id: params.userId },
    data: { walletBalance: balanceAfter },
  });

  return { entry, balanceAfter };
}

export async function debitWalletInTx(
  tx: Prisma.TransactionClient,
  params: {
    userId: string;
    amount: number;
    reason: WalletTransactionReason;
    orderId?: string;
    note: string;
    createdBy: string;
  }
) {
  const amount = roundCurrency(params.amount);
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Wallet debit amount must be greater than 0.");
  }

  const locked = await tx.$queryRaw<Array<{ walletBalance: number }>>`
    SELECT "walletBalance" FROM "User" WHERE "id" = ${params.userId} FOR UPDATE
  `;
  const currentBalance = roundCurrency(Number(locked[0]?.walletBalance ?? 0));
  if (currentBalance < amount) {
    throw new Error("Insufficient wallet balance.");
  }

  const balanceAfter = roundCurrency(currentBalance - amount);

  const entry = await tx.walletTransaction.create({
    data: {
      userId: params.userId,
      type: "DEBIT",
      amount,
      reason: params.reason,
      orderId: params.orderId || null,
      note: params.note,
      createdBy: params.createdBy,
      balanceAfter,
    },
  });

  await tx.user.update({
    where: { id: params.userId },
    data: { walletBalance: balanceAfter },
  });

  return { entry, balanceAfter };
}

/**
 * Re-checks User.walletBalance against the immutable WalletTransaction ledger sum.
 */
export async function reconcileWalletBalance(userId: string) {
  const [credits, debits, user] = await Promise.all([
    db.walletTransaction.aggregate({
      where: { userId, type: "CREDIT" },
      _sum: { amount: true },
    }),
    db.walletTransaction.aggregate({
      where: { userId, type: "DEBIT" },
      _sum: { amount: true },
    }),
    db.user.findUnique({
      where: { id: userId },
      select: { walletBalance: true },
    }),
  ]);

  const ledgerBalance = roundCurrency(
    Number(credits._sum.amount ?? 0) - Number(debits._sum.amount ?? 0)
  );
  const cachedBalance = roundCurrency(Number(user?.walletBalance ?? 0));
  const inSync = Math.abs(ledgerBalance - cachedBalance) < 0.01;

  if (!inSync && user) {
    await db.user.update({
      where: { id: userId },
      data: { walletBalance: ledgerBalance },
    });
  }

  return { ledgerBalance, cachedBalance, inSync };
}

