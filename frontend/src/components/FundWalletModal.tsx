import { FormEvent, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useInitiatePayment } from '../hooks/use-payments';
import { errorMessage } from '../lib/api';

interface Props {
  open: boolean;
  onClose: () => void;
}

export const FundWalletModal = ({ open, onClose }: Props) => {
  const [amount, setAmount] = useState(5000);
  const [status, setStatus] = useState<'idle' | 'awaiting-webhook' | 'done'>('idle');
  const initiate = useInitiatePayment();
  const queryClient = useQueryClient();

  if (!open) return null;

  const close = () => {
    initiate.reset();
    setStatus('idle');
    onClose();
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const res = await initiate.mutateAsync({ amount });
      if (res.authorizationUrl) {
        window.location.href = res.authorizationUrl;
        return;
      }
      // Mock provider — job was enqueued; poll wallet balance a few times.
      setStatus('awaiting-webhook');
      const start = Date.now();
      while (Date.now() - start < 8_000) {
        await new Promise((r) => setTimeout(r, 1_000));
        await queryClient.invalidateQueries({ queryKey: ['me'] });
        await queryClient.invalidateQueries({ queryKey: ['transactions'] });
      }
      setStatus('done');
    } catch {
      /* rendered below */
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-900">Fund your wallet</h2>
          <button onClick={close} className="text-slate-400 hover:text-slate-700">
            ✕
          </button>
        </div>

        {status === 'idle' && (
          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Amount (NGN)
              </label>
              <input
                type="number"
                min={100}
                step={100}
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value) || 0)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 focus:border-brand-500 focus:outline-none"
              />
              <p className="mt-1 text-xs text-slate-500">Minimum ₦100.</p>
            </div>
            {initiate.error && (
              <p className="text-sm text-red-600">{errorMessage(initiate.error)}</p>
            )}
            <button
              type="submit"
              disabled={initiate.isPending || amount < 100}
              className="w-full rounded-md bg-brand-600 py-2 font-medium text-white hover:bg-brand-700 disabled:opacity-50"
            >
              {initiate.isPending ? 'Starting payment…' : 'Continue to payment'}
            </button>
          </form>
        )}

        {status === 'awaiting-webhook' && (
          <div className="py-6 text-center text-sm text-slate-600">
            <p className="mb-3">Simulating payment via mock provider…</p>
            <p>Waiting for the worker to credit your wallet.</p>
          </div>
        )}

        {status === 'done' && (
          <div className="py-2 text-center">
            <p className="text-sm text-slate-700">
              Payment simulated. Check your wallet balance and email logs.
            </p>
            <button
              onClick={close}
              className="mt-4 rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
            >
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
