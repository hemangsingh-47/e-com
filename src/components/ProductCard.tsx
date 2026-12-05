'use client';

import Image from 'next/image';
import Link from 'next/link';
import { formatCurrency } from '@/lib/format';
import type { Product } from '@/lib/types';
import { useStore } from './StoreProvider';

export function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useStore();
  const outOfStock = product.stock <= 0;
  const discount =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  return (
    <div className="flex flex-col border border-slate-200 bg-white transition hover:shadow-md">
      <Link
        href={`/products/${product.id}`}
        className="relative flex h-56 items-center justify-center border-b border-slate-100 bg-white p-4"
      >
        <Image
          src={product.image}
          alt={product.name}
          width={240}
          height={192}
          unoptimized
          className="h-44 w-full object-contain"
        />
        {product.badge && (
          <span className="absolute left-2.5 top-2.5 bg-[#CC0C39] px-2 py-0.5 text-[11px] font-bold text-white">
            {product.badge}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-3.5">
        <Link
          href={`/categories/${product.categorySlug}`}
          className="text-[11px] font-medium text-[#565959] hover:text-[#2874F0]"
        >
          {product.categoryName}
        </Link>

        <Link
          href={`/products/${product.id}`}
          className="mt-0.5 line-clamp-2 text-[14px] font-medium leading-snug text-[#0F1111] hover:text-[#C7511F]"
        >
          {product.name}
        </Link>

        {/* Flipkart-style rating pill */}
        <div className="mt-2 flex items-center gap-2">
          <span className="inline-flex items-center gap-0.5 rounded bg-[#388E3C] px-1.5 py-0.5 text-[11px] font-bold text-white">
            {product.rating.toFixed(1)} ★
          </span>
          <span className="text-xs text-[#565959]">({product.soldCount})</span>
        </div>

        {/* Price + MRP + Discount */}
        <div className="mt-2 flex flex-wrap items-baseline gap-2">
          <span className="text-lg font-bold text-[#0F1111]">
            {formatCurrency(product.price)}
          </span>
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="text-xs text-[#565959] line-through">
              {formatCurrency(product.originalPrice)}
            </span>
          )}
          {discount > 0 && (
            <span className="text-xs font-bold text-[#388E3C]">{discount}% off</span>
          )}
        </div>

        <p className="mt-1 text-xs">
          {outOfStock ? (
            <span className="font-semibold text-[#B12704]">Currently unavailable</span>
          ) : product.stock <= 5 ? (
            <span className="font-medium text-[#B12704]">Only {product.stock} left in stock</span>
          ) : (
            <span className="text-[#565959]">FREE Delivery on orders ≥ ₹999</span>
          )}
        </p>

        <div className="mt-auto pt-3">
          <button
            onClick={() => addToCart(product.id, 1)}
            disabled={outOfStock}
            className="w-full rounded-full border border-[#FCD200] bg-[#FFD814] px-3 py-1.5 text-xs font-semibold text-[#0F1111] transition hover:bg-[#F7CA00] disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400"
          >
            {outOfStock ? 'Out of Stock' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  );
}
