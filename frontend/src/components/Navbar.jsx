import { useAuth } from '../context/AuthContext';
import { Wallet, LogOut } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="glass sticky top-0 z-50 border-b border-border/40 px-6 py-4">
      <div className="mx-auto flex max-w-7xl items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-bold text-lg text-primary">
          <Wallet size={24} />
          Ledger
        </Link>
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium text-muted-foreground">
            {user?.name}
          </span>
          <button
            onClick={logout}
            className="flex items-center gap-2 rounded-lg bg-secondary px-3 py-2 text-sm font-medium hover:bg-secondary/80 transition-colors"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
