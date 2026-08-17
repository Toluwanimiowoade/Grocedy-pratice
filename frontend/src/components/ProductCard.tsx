import { Link } from 'react-router-dom';
import type { Product } from '../types/api';

const fmt = new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' });

export const ProductCard = ({ product }: { product: Product }) => (
  <Link
    to={`/products/${product.id}`}
    className="group rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-brand-500 hover:shadow-md"
  >
    <div className="mb-3 flex h-32 items-center justify-center rounded-lg bg-slate-100 text-4xl">
      🛒
    </div>
    <h3 className="line-clamp-2 text-sm font-medium text-slate-900 group-hover:text-brand-700">
      {product.title}
    </h3>
    <p className="mt-1 text-lg font-semibold text-slate-900">{fmt.format(product.price)}</p>
    <p className="mt-1 text-xs text-slate-500">
      {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
    </p>
  </Link>
);
