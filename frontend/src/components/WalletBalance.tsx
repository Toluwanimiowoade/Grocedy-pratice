import { useMe } from '../hooks/use-auth';

const fmt = new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' });

export const WalletBalance = () => {
  const { data, isLoading } = useMe();
  if (isLoading || !data) {
    return <span className="text-sm text-slate-500">Loading…</span>;
  }
  return (
    <span className="rounded-full bg-brand-50 px-3 py-1 text-sm font-medium text-brand-700">
      Wallet: {fmt.format(data.walletBalance)}
    </span>
  );
};
