import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Send, History, DollarSign, Loader2, RefreshCw } from 'lucide-react';
import api from '../utils/api';
import { v4 as uuidv4 } from 'uuid';

export default function AccountDetails() {
  const { id } = useParams();
  
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Transfer Form State
  const [toAccount, setToAccount] = useState('');
  const [amount, setAmount] = useState('');
  const [isTransferring, setIsTransferring] = useState(false);
  const [transferError, setTransferError] = useState('');
  const [transferSuccess, setTransferSuccess] = useState('');


  const fetchData = async () => {
    try {
      setLoading(true);
      const [balanceRes, txRes] = await Promise.all([
        api.get(`/accounts/balance/${id}`),
        api.get(`/accounts/transactions/${id}`)
      ]);
      setBalance(balanceRes.data.balance);
      setTransactions(txRes.data.transactions || []);
    } catch (error) {
      console.error('Failed to fetch account details:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const handleTransfer = async (e) => {
    e.preventDefault();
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
      fetchData(); // Refresh data
    } catch (error) {
      setTransferError(error.response?.data?.message || 'Transfer failed.');
    } finally {
      setIsTransferring(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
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
            <button onClick={fetchData} className="text-muted-foreground hover:text-foreground">
              <RefreshCw size={16} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto pr-2 space-y-4">
            {transactions.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <History size={32} className="text-muted-foreground/30 mb-4" />
                <p className="text-muted-foreground text-sm">No transactions found for this account.</p>
              </div>
            ) : (
              transactions.map((tx) => {
                const isDebit = tx.fromAccount === id;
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
                        <p className="text-xs text-muted-foreground font-mono">
                          {isDebit ? tx.toAccount?.slice(-8) : tx.fromAccount?.slice(-8) || 'SYSTEM'}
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
        </div>
      </div>
    </div>
  );
}
