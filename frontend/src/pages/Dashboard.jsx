import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Plus, ArrowRight, CreditCard, Loader2 } from 'lucide-react';
import { AccountCardSkeleton } from '../components/Skeleton';
import api from '../utils/api';
import { Link } from 'react-router-dom';
import ConfirmModal from '../components/ConfirmModal';

function AccountCard({ account }) {
  const [balance, setBalance] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBalance = async () => {
      try {
        const { data } = await api.get(`/accounts/balance/${account._id}`);
        setBalance(data.balance);
      } catch (error) {
        console.error('Failed to fetch balance:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchBalance();
  }, [account._id]);

  return (
    <div className="glass-card group relative overflow-hidden rounded-2xl p-6 transition-all hover:-translate-y-1 hover:shadow-primary/5 border border-border/50">
      <div className="mb-4 flex items-center justify-between">
        <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
          {account.currency}
        </span>
        <span className={`text-xs font-medium px-2 py-1 rounded-full ${account.status === 'ACTIVE' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-destructive/10 text-destructive'}`}>
          {account.status}
        </span>
      </div>
      
      <div className="mb-6">
        <p className="text-sm font-medium text-muted-foreground">Available Balance</p>
        <h3 className="text-3xl font-bold tracking-tight mt-1">
          {loading ? (
            <div className="h-9 w-24 animate-pulse rounded bg-secondary mt-1"></div>
          ) : (
            balance?.toLocaleString('en-US', { style: 'currency', currency: account.currency })
          )}
        </h3>
        <p className="mt-2 text-xs text-muted-foreground font-mono">
          ID: {account._id.slice(-8).toUpperCase()}
        </p>
      </div>

      <Link 
        to={`/account/${account._id}`}
        className="flex w-full items-center justify-center rounded-lg bg-secondary py-2.5 text-sm font-medium text-secondary-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground"
      >
        View & Transfer
        <ArrowRight size={16} className="ml-2" />
      </Link>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [currency, setCurrency] = useState('INR');
  const [showConfirm, setShowConfirm] = useState(false);

  const fetchAccounts = async () => {
    try {
      const { data } = await api.get('/accounts');
      setAccounts(data.accounts);
    } catch (error) {
      console.error('Failed to fetch accounts:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  const handleCreateAccount = (e) => {
    e.preventDefault();
    setShowConfirm(true);
  };

  const executeCreateAccount = async () => {
    setIsCreating(true);
    try {
      await api.post('/accounts', { currency });
      await fetchAccounts();
      setShowConfirm(false);
    } catch (error) {
      console.error('Failed to create account:', error);
      setShowConfirm(false);
    } finally {
      setIsCreating(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-8 animate-in fade-in duration-300">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="h-8 w-48 animate-pulse rounded-lg bg-muted/50 mb-2" />
            <div className="h-4 w-64 animate-pulse rounded bg-muted/50" />
          </div>
          <div className="h-10 w-48 animate-pulse rounded-lg bg-muted/50" />
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <AccountCardSkeleton />
          <AccountCardSkeleton />
          <AccountCardSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 ease-out">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Your Accounts</h1>
          <p className="text-muted-foreground mt-1">Manage your finances securely.</p>
        </div>
        
        <form onSubmit={handleCreateAccount} className="flex items-center gap-3">
          <select 
            value={currency} 
            onChange={(e) => setCurrency(e.target.value)}
            className="rounded-lg border border-border bg-background/50 p-2.5 text-sm outline-none focus:border-primary"
          >
            <option value="INR">INR</option>
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
          </select>
          <button
            type="submit"
            disabled={isCreating}
            className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-lg hover:bg-primary/90 disabled:opacity-50"
          >
            {isCreating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus size={16} />}
            New Account
          </button>
        </form>
      </div>

      {accounts.length === 0 ? (
        <div className="glass-card flex flex-col items-center justify-center rounded-2xl p-12 text-center border border-border/50">
          <div className="mb-4 rounded-full bg-primary/10 p-4 text-primary">
            <CreditCard size={32} />
          </div>
          <h3 className="mb-2 text-xl font-semibold">No accounts found</h3>
          <p className="text-muted-foreground mb-6 max-w-sm">
            You don't have any accounts yet. Create one to start managing your funds.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {accounts.map((account) => (
            <AccountCard key={account._id} account={account} />
          ))}
        </div>
      )}

      <ConfirmModal
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={executeCreateAccount}
        title="Create New Account"
        message={`Are you sure you want to create a new ${currency} account?`}
        confirmText="Create Account"
        isLoading={isCreating}
      />
    </div>
  );
}
