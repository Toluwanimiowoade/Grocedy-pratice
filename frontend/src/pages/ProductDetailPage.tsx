import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useProduct } from '../hooks/use-products';
import { useCheckout } from '../hooks/use-checkout';
import { useAuthStore } from '../stores/auth.store';
import { errorMessage } from '../lib/api';

const fmt = new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' });

export const ProductDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const { data: product, isLoading, error } = useProduct(id);
  const [quantity, setQuantity] = useState(1);
  const checkout = useCheckout();
  const token = useAuthStore((s) => s.token);
  const [receipt, setReceipt] = useState<null | { reference: string; totalPrice: number }>(null);

  const onCheckout = async () => {
    if (!id) return;
    try {
      const res = await checkout.mutateAsync({ productId: id, quantity });
      setReceipt({ reference: res.reference, totalPrice: res.totalPrice });
    } catch {
      /* error rendered below */
    }
  };

  if (isLoading) {
    return <div className="mx-auto max-w-3xl px-4 py-8 text-slate-500">Loading…</div>;
  }
  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 text-red-600">{errorMessage(error)}</div>
    );
  }
  if (!product) return null;

  const outOfStock = product.stock <= 0;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link to="/" className="text-sm text-brand-700 hover:underline">
        ← Back to shop
      </Link>

      <div className="mt-4 grid gap-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:grid-cols-2">
        <div className="flex h-64 items-center justify-center rounded-xl bg-slate-100 text-8xl">
          🛒
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{product.title}</h1>
          <p className="mt-2 text-3xl font-semibold text-brand-700">
            {fmt.format(product.price)}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
          </p>

          <div className="mt-6 flex items-center gap-3">
            <label className="text-sm text-slate-700">Qty</label>
            <input
              type="number"
              min={1}
              max={product.stock}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
              className="w-20 rounded-md border border-slate-300 px-2 py-1"
              disabled={outOfStock}
            />
          </div>

          {token ? (
            <button
              onClick={onCheckout}
              disabled={outOfStock || checkout.isPending}
              className="mt-6 w-full rounded-md bg-brand-600 py-3 font-medium text-white hover:bg-brand-700 disabled:opacity-50"
            >
              {checkout.isPending
                ? 'Processing…'
                : outOfStock
                  ? 'Out of stock'
                  : `Buy for ${fmt.format(product.price * quantity)}`}
            </button>
          ) : (
            <Link
              to="/login"
              className="mt-6 block w-full rounded-md bg-brand-600 py-3 text-center font-medium text-white hover:bg-brand-700"
            >
              Log in to buy
            </Link>
          )}

          {checkout.error && (
            <p className="mt-3 text-sm text-red-600">{errorMessage(checkout.error)}</p>
          )}
          {receipt && (
            <div className="mt-4 rounded-md border border-brand-500 bg-brand-50 p-3 text-sm text-brand-700">
              Order placed. Reference: <span className="font-mono">{receipt.reference}</span>
              <br />
              Charged: {fmt.format(receipt.totalPrice)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
