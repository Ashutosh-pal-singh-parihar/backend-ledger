import React from 'react';

function Skeleton({ className = '' }) {
  return (
    <div className={`animate-pulse rounded-lg bg-muted/50 ${className}`} />
  );
}

// Skeleton for an account card on the Dashboard
export function AccountCardSkeleton() {
  return (
    <div className="glass-card rounded-2xl p-6 border border-border/50">
      <div className="mb-4 flex items-center justify-between">
        <Skeleton className="h-6 w-12 rounded-full" />
        <Skeleton className="h-6 w-16 rounded-full" />
      </div>
      <div className="mb-6">
        <Skeleton className="h-4 w-28 mb-2" />
        <Skeleton className="h-9 w-36 mb-2" />
        <Skeleton className="h-3 w-24" />
      </div>
      <Skeleton className="h-10 w-full rounded-lg" />
    </div>
  );
}

// Skeleton for the balance card on Account Details
export function BalanceCardSkeleton() {
  return (
    <div className="glass-card rounded-2xl p-6 border border-border/50">
      <Skeleton className="h-4 w-28 mb-3" />
      <Skeleton className="h-10 w-44 mb-3" />
      <Skeleton className="h-3 w-48" />
    </div>
  );
}

// Skeleton for a single transaction row
export function TransactionSkeleton() {
  return (
    <div className="flex items-center justify-between rounded-xl bg-background/30 p-4 border border-border/30">
      <div className="flex items-center gap-4">
        <Skeleton className="h-10 w-10 rounded-full" />
        <div>
          <Skeleton className="h-4 w-20 mb-2" />
          <Skeleton className="h-3 w-24" />
        </div>
      </div>
      <div className="flex flex-col items-end gap-2">
        <Skeleton className="h-5 w-20" />
        <Skeleton className="h-3 w-16" />
      </div>
    </div>
  );
}

// Skeleton for the send money form
export function SendMoneyFormSkeleton() {
  return (
    <div className="glass-card rounded-2xl p-6 border border-border/50">
      <div className="flex items-center gap-2 mb-6">
        <Skeleton className="h-5 w-5 rounded" />
        <Skeleton className="h-6 w-28" />
      </div>
      <div className="space-y-4">
        <div>
          <Skeleton className="h-4 w-32 mb-2" />
          <Skeleton className="h-10 w-full rounded-lg" />
        </div>
        <div>
          <Skeleton className="h-4 w-32 mb-2" />
          <Skeleton className="h-10 w-full rounded-lg" />
        </div>
        <div>
          <Skeleton className="h-4 w-20 mb-2" />
          <Skeleton className="h-10 w-full rounded-lg" />
        </div>
        <Skeleton className="h-10 w-full rounded-lg" />
      </div>
    </div>
  );
}

export default Skeleton;
