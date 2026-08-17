import { useState } from 'react';
import { useTransactions } from '../hooks/use-transactions';
import { errorMessage } from '../lib/api';
import type { Transaction } from '../types/api';

const fmtMoney = new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' });
const fmtDate = new Intl.DateTimeFormat('en-NG', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

const typeBadge = (t: Transaction['type']): string =>
  t === 'CREDIT'
    ? 'bg-brand-50 text-brand-700'
    : 'bg-amber-50 text-amber-700';

const statusBadge = (s: Transaction['status']): string =>
  s === 'SUCCESS'
    ? 'bg-slate-100 text-slate-700'
    : 'bg-red-50 text-red-700';

export const TransactionsPage = () => {
  const [page, setPage] = useState(1);
  const pageSize = 20;
  const { data, isLoading, error, isFetching } = useTransactions({ page, pageSize });

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Transactions</h1>
        {data && (
          <span className="text-sm text-slate-500">
            {data.total} entr{data.total === 1 ? 'y' : 'ies'}
          </span>
        )}
      </div>

      {error && <p className="text-sm text-red-600">{errorMessage(error)}</p>}
      {isLoading && <p className="text-slate-500">Loading transactions…</p>}

      {data && data.items.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
          No transactions yet. Fund your wallet or buy a product to see history here.
        </div>
      )}

      {data && data.items.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3">Reference</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.items.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50">
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                    {fmtDate.format(new Date(t.createdAt))}
                  </td>
                  <td className="px-4 py-3 text-slate-900">{t.description || '—'}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">
                    {t.reference}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${typeBadge(t.type)}`}
                    >
                      {t.type}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusBadge(t.status)}`}
                    >
                      {t.status}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right font-medium">
                    <span
                      className={t.type === 'CREDIT' ? 'text-brand-700' : 'text-slate-900'}
                    >
                      {t.type === 'CREDIT' ? '+' : '−'}
                      {fmtMoney.format(t.amount)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {data && totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1 || isFetching}
            className="rounded-md border border-slate-300 px-3 py-1 disabled:opacity-40 hover:bg-slate-100"
          >
            ← Previous
          </button>
          <span className="text-slate-500">
            Page {data.page} of {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages || isFetching}
            className="rounded-md border border-slate-300 px-3 py-1 disabled:opacity-40 hover:bg-slate-100"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
};
