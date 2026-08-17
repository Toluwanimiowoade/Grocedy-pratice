import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/auth.store';
import { useLogout } from '../hooks/use-auth';
import { WalletBalance } from './WalletBalance';
import { FundWalletModal } from './FundWalletModal';

export const Navbar = () => {
  const user = useAuthStore((s) => s.user);
  const logout = useLogout();
  const navigate = useNavigate();
  const [fundOpen, setFundOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link to="/" className="text-lg font-semibold text-brand-700">
            Grocedy
          </Link>
          <nav className="flex items-center gap-3">
            {user ? (
              <>
                <Link
                  to="/transactions"
                  className="text-sm text-slate-700 hover:text-brand-700"
                >
                  Transactions
                </Link>
                <WalletBalance />
                <button
                  onClick={() => setFundOpen(true)}
                  className="rounded-md bg-brand-600 px-3 py-1 text-sm font-medium text-white hover:bg-brand-700"
                >
                  Fund wallet
                </button>
                <span className="hidden text-sm text-slate-600 sm:inline">
                  Hi, {user.name.split(' ')[0]}
                </span>
                <button
                  onClick={handleLogout}
                  className="rounded-md border border-slate-300 px-3 py-1 text-sm hover:bg-slate-100"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-sm text-slate-700 hover:text-brand-700">
                  Log in
                </Link>
                <Link
                  to="/signup"
                  className="rounded-md bg-brand-600 px-3 py-1 text-sm font-medium text-white hover:bg-brand-700"
                >
                  Sign up
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>
      <FundWalletModal open={fundOpen} onClose={() => setFundOpen(false)} />
    </>
  );
};
