import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Send, History, DollarSign, Loader2, RefreshCw, Search, User, ChevronLeft, ChevronRight } from 'lucide-react';
import { BalanceCardSkeleton, SendMoneyFormSkeleton, TransactionSkeleton } from '../components/Skeleton';
import api from '../utils/api';
import { v4 as uuidv4 } from 'uuid';
import ConfirmModal from '../components/ConfirmModal';

export default function AccountDetails() {
  const { id } = useParams();
  
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [txLoading, setTxLoading] = useState(false);
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState(null);

  // Transfer Form State
  const [toAccount, setToAccount] = useState('');
  const [amount, setAmount] = useState('');
  const [isTransferring, setIsTransferring] = useState(false);
  const [transferError, setTransferError] = useState('');
  const [transferSuccess, setTransferSuccess] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);

  // Search User State
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedUserAccounts, setSelectedUserAccounts] = useState([]);
  const [isFetchingAccounts, setIsFetchingAccounts] = useState(false);

  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (searchQuery.trim().length > 2) {
        setIsSearching(true);
        try {
          const res = await api.get(`/auth/search-users?q=${searchQuery}&limit=5`);
          setSearchResults(res.data.users || []);
        } catch (error) {
          console.error("Search failed:", error);
        } finally {
          setIsSearching(false);
        }
      } else {
        setSearchResults([]);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const handleSelectUser = async (userId) => {
    setSearchResults([]);
    setIsFetchingAccounts(true);
    setSelectedUserAccounts([]);
    try {
      const res = await api.get(`/accounts/user/${userId}`);
      setSelectedUserAccounts(res.data.accounts || []);
    } catch (error) {
      console.error("Failed to fetch user accounts:", error);
    } finally {
      setIsFetchingAccounts(false);
    }
  };

  const fetchBalance = async () => {
    try {
      const balanceRes = await api.get(`/accounts/balance/${id}`);
      setBalance(balanceRes.data.balance);
    } catch (error) {
      console.error('Failed to fetch balance:', error);
    }
  };

  const fetchTransactions = async (page = 1) => {
    try {
      setTxLoading(true);
      const txRes = await api.get(`/accounts/transactions/${id}?page=${page}&limit=5`);
      setTransactions(txRes.data.transactions || []);
      setPagination(txRes.data.pagination || null);
    } catch (error) {
      console.error('Failed to fetch transactions:', error);
    } finally {
      setTxLoading(false);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    await Promise.all([fetchBalance(), fetchTransactions(1)]);
    setCurrentPage(1);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const handlePageChange = (page) => {
    setCurrentPage(page);
    fetchTransactions(page);
  };

  const handleTransfer = (e) => {
    e.preventDefault();
    setShowConfirm(true);
  };

  const executeTransfer = async () => {
    setTransferError('');
    setTransferSuccess('');
    setIsTransferring(true);

    try {
      await api.post('/transactions', {
        fromAccount: id,
        toAccount,
        amount: Number(amount),
        currency: 'INR',
        idempotencyKey: uuidv4()
      });
      setTransferSuccess('Transfer completed successfully!');
      setToAccount('');
      setAmount('');
      fetchData();
      setShowConfirm(false);
    } catch (error) {
      setTransferError(error.response?.data?.message || 'Transfer failed.');
      setShowConfirm(false);
    } finally {
      setIsTransferring(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-8 animate-in fade-in duration-300">
        <div className="h-5 w-36 animate-pulse rounded bg-muted/50" />
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-8 lg:col-span-1">
            <BalanceCardSkeleton />
            <SendMoneyFormSkeleton />
          </div>
          <div className="glass-card rounded-2xl border border-border/50 p-6 lg:col-span-2 flex flex-col h-[600px]">
            <div className="flex items-center justify-between mb-6">
              <div className="h-6 w-44 animate-pulse rounded bg-muted/50" />
              <div className="h-4 w-4 animate-pulse rounded bg-muted/50" />
            </div>
            <div className="flex-1 space-y-4">
              <TransactionSkeleton />
              <TransactionSkeleton />
              <TransactionSkeleton />
              <TransactionSkeleton />
              <TransactionSkeleton />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 ease-out">
      <Link to="/" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeft size={16} className="mr-2" />
        Back to Dashboard
      </Link>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Left Column: Balances and Actions */}
        <div className="space-y-8 lg:col-span-1">
          <div className="glass-card rounded-2xl p-6 border border-border/50">
            <h2 className="text-sm font-medium text-muted-foreground">Available Balance</h2>
            <h1 className="mt-2 text-4xl font-bold tracking-tight">
              {(balance || 0).toLocaleString('en-US', { style: 'currency', currency: 'INR' })}
            </h1>
            <p className="mt-2 text-xs text-muted-foreground font-mono">
              Account ID: {id}
            </p>
          </div>

          <div className="glass-card rounded-2xl p-6 border border-border/50">
            <h3 className="flex items-center gap-2 text-lg font-semibold mb-6">
              <Send size={20} className="text-primary" />
              Send Money
            </h3>

            {transferError && (
              <div className="mb-4 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
                {transferError}
              </div>
            )}
            {transferSuccess && (
              <div className="mb-4 rounded-lg bg-emerald-500/10 p-3 text-sm text-emerald-500">
                {transferSuccess}
              </div>
            )}

            <form onSubmit={handleTransfer} className="space-y-4">
              <div className="relative mb-2">
                <label className="mb-2 block text-sm font-medium text-muted-foreground">Search Recipient</label>
                <div className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full rounded-lg border border-border bg-background/50 p-2.5 pl-10 text-sm outline-none transition-colors focus:border-primary"
                    placeholder="Search by name or email..."
                  />
                  {isSearching ? (
                    <Loader2 className="absolute left-3 top-3 h-4 w-4 animate-spin text-muted-foreground" />
                  ) : (
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  )}
                </div>
                
                {searchResults.length > 0 && (
                  <div className="absolute z-10 mt-1 max-h-48 w-full overflow-y-auto rounded-lg border border-border bg-card p-1 shadow-xl">
                    {searchResults.map(user => (
                      <button
                         key={user._id}
                         onClick={() => handleSelectUser(user._id)}
                         type="button"
                         className="flex w-full flex-col items-start rounded-md p-2 hover:bg-muted text-left"
                      >
                        <span className="text-sm font-medium">{user.name}</span>
                        <span className="text-xs text-muted-foreground">{user.email}</span>
                      </button>
                    ))}
                  </div>
                )}

                {searchQuery.trim().length > 2 && !isSearching && searchResults.length === 0 && (
                  <div className="absolute z-10 mt-1 w-full rounded-lg border border-border bg-card p-3 shadow-xl text-center text-sm text-muted-foreground">
                    None
                  </div>
                )}
                
                {isFetchingAccounts && (
                   <div className="mt-2 text-xs text-muted-foreground flex items-center gap-2">
                     <Loader2 className="h-3 w-3 animate-spin" /> Fetching accounts...
                   </div>
                )}

                {selectedUserAccounts.length > 0 && (
                  <div className="mt-3">
                     <label className="mb-2 block text-xs font-medium text-muted-foreground">Select an Account</label>
                     <div className="flex flex-col gap-2">
                       {selectedUserAccounts.map(acc => (
                          <button
                            key={acc._id}
                            type="button"
                            onClick={() => {
                               setToAccount(acc._id);
                               setSelectedUserAccounts([]);
                               setSearchQuery('');
                            }}
                            className="flex items-center justify-between rounded-lg border border-border bg-background/50 p-2 hover:border-primary text-sm transition-colors"
                          >
                             <div className="flex items-center gap-2">
                               <User className="h-4 w-4 text-primary" />
                               <span className="font-mono">****{acc._id.slice(-4)}</span>
                             </div>
                             <span className="text-xs text-muted-foreground">Select</span>
                          </button>
                       ))}
                     </div>
                  </div>
                )}
              </div>
              <div className="my-4 border-b border-border/50"></div>

              <div>
                <label className="mb-2 block text-sm font-medium text-muted-foreground">Recipient Account ID</label>
                <input
                  type="text"
                  value={toAccount}
                  onChange={(e) => setToAccount(e.target.value)}
                  className="w-full rounded-lg border border-border bg-background/50 p-2.5 text-sm outline-none transition-colors focus:border-primary"
                  placeholder="e.g. 64b8f..."
                  required
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-muted-foreground">Amount</label>
                <input
                  type="number"
                  min="1"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full rounded-lg border border-border bg-background/50 p-2.5 text-sm outline-none transition-colors focus:border-primary"
                  placeholder="0.00"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={isTransferring}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-2.5 text-sm font-medium text-primary-foreground shadow-lg hover:bg-primary/90 disabled:opacity-50"
              >
                {isTransferring ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                Transfer Funds
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Transaction History */}
        <div className="glass-card rounded-2xl border border-border/50 p-6 lg:col-span-2 flex flex-col h-[600px]">
          <div className="flex items-center justify-between mb-6">
            <h3 className="flex items-center gap-2 text-lg font-semibold">
              <History size={20} className="text-primary" />
              Transaction History
            </h3>
            <button onClick={() => { setCurrentPage(1); fetchData(); }} className="text-muted-foreground hover:text-foreground">
              <RefreshCw size={16} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto pr-2 space-y-4">
            {txLoading ? (
              <>
                <TransactionSkeleton />
                <TransactionSkeleton />
                <TransactionSkeleton />
                <TransactionSkeleton />
                <TransactionSkeleton />
              </>
            ) : transactions.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <History size={32} className="text-muted-foreground/30 mb-4" />
                <p className="text-muted-foreground text-sm">No transactions found for this account.</p>
              </div>
            ) : (
              transactions.map((tx) => {
                const fromAccountId = typeof tx.fromAccount === 'object' ? tx.fromAccount._id : tx.fromAccount;
                const toAccountId = typeof tx.toAccount === 'object' ? tx.toAccount._id : tx.toAccount;
                const isDebit = fromAccountId === id;
                const otherUserName = isDebit
                  ? tx.toAccount?.user?.name || 'Unknown'
                  : tx.fromAccount?.user?.name || 'Unknown';
                return (
                  <div key={tx._id} className="flex items-center justify-between rounded-xl bg-background/30 p-4 border border-border/30">
                    <div className="flex items-center gap-4">
                      <div className={`flex h-10 w-10 items-center justify-center rounded-full ${isDebit ? 'bg-destructive/10 text-destructive' : 'bg-emerald-500/10 text-emerald-500'}`}>
                        {isDebit ? <ArrowLeft size={16} className="-rotate-45" /> : <ArrowRight size={16} className="rotate-45" />}
                      </div>
                      <div>
                        <p className="font-medium text-sm">
                          {isDebit ? 'Transfer to' : 'Transfer from'}
                        </p>
                        <p className="text-sm text-foreground/80">
                          {otherUserName}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`font-bold ${isDebit ? 'text-destructive' : 'text-emerald-500'}`}>
                        {isDebit ? '-' : '+'}{(tx.amount || 0).toLocaleString('en-US', { style: 'currency', currency: tx.currency || 'INR' })}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(tx.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Pagination Controls */}
          {pagination && pagination.totalPages > 1 && (
            <div className="mt-4 flex items-center justify-between border-t border-border/30 pt-4">
              <p className="text-xs text-muted-foreground">
                Page {pagination.currentPage} of {pagination.totalPages} · {pagination.totalTransactions} transactions
              </p>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={!pagination.hasPrevPage || txLoading}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <ChevronLeft size={14} />
                </button>
                
                {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
                  .filter(page => {
                    // Show first, last, current, and neighbors
                    return page === 1 || page === pagination.totalPages || Math.abs(page - currentPage) <= 1;
                  })
                  .reduce((acc, page, idx, arr) => {
                    // Insert ellipsis between non-consecutive pages
                    if (idx > 0 && page - arr[idx - 1] > 1) {
                      acc.push(<span key={`dots-${page}`} className="px-1 text-xs text-muted-foreground">…</span>);
                    }
                    acc.push(
                      <button
                        key={page}
                        onClick={() => handlePageChange(page)}
                        disabled={txLoading}
                        className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-medium transition-colors ${
                          page === currentPage
                            ? 'bg-primary text-primary-foreground shadow-sm'
                            : 'border border-border text-muted-foreground hover:bg-secondary hover:text-foreground'
                        } disabled:opacity-50`}
                      >
                        {page}
                      </button>
                    );
                    return acc;
                  }, [])}

                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={!pagination.hasNextPage || txLoading}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <ConfirmModal
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={executeTransfer}
        title="Confirm Transfer"
        message={`Are you sure you want to transfer ${amount ? Number(amount).toLocaleString('en-US', { style: 'currency', currency: 'INR' }) : 'these funds'} to ${toAccount}?`}
        confirmText="Transfer Funds"
        isLoading={isTransferring}
      />
    </div>
  );
}
