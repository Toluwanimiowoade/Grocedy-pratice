import { useState } from 'react';
import { useProducts } from '../hooks/use-products';
import { ProductCard } from '../components/ProductCard';
import { errorMessage } from '../lib/api';

export const ProductsPage = () => {
  const [search, setSearch] = useState('');
  const { data, isLoading, error } = useProducts({ search });

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900">Shop groceries</h1>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products…"
          className="w-64 rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
        />
      </div>

      {error && <p className="text-sm text-red-600">{errorMessage(error)}</p>}
      {isLoading && <p className="text-slate-500">Loading products…</p>}

      {data && (
        <>
          <p className="mb-4 text-sm text-slate-500">
            {data.total} product{data.total === 1 ? '' : 's'}
          </p>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {data.items.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
          {data.items.length === 0 && (
            <p className="mt-8 text-center text-slate-500">No products match your search.</p>
          )}
        </>
      )}
    </div>
  );
};
