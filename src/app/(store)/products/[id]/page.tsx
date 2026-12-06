'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { ProductCard } from '@/components/ProductCard';
import { useStore } from '@/components/StoreProvider';
import { formatCurrency } from '@/lib/format';

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { products, addToCart, user, catalogLoading } = useStore();
  const [qty, setQty] = useState(1);

  const product = products.find((p) => p.id === params.id || p.slug === params.id);

  if (catalogLoading) {
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-8">
        <div className="h-96 animate-pulse border border-slate-200 bg-white" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-[#0F1111]">Product Not Found</h1>
        <Link
          href="/products"
          className="mt-4 inline-block rounded bg-[#2874F0] px-5 py-2 text-xs font-bold text-white"
        >
          Back to Products
        </Link>
      </div>
    );
  }

  const related = products
    .filter((p) => p.categorySlug === product.categorySlug && p.id !== product.id)
    .slice(0, 4);

  const outOfStock = product.stock <= 0;
  const discount =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  const handleBuyNow = async () => {
    await addToCart(product.id, qty);
    if (!user) {
      router.push('/login?redirect=/checkout');
    } else {
      router.push('/checkout');
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-2 py-4 sm:px-4">
      {/* Breadcrumb */}
      <nav className="mb-3 flex items-center gap-1.5 text-xs text-[#565959]">
        <Link href="/" className="hover:text-[#C7511F] hover:underline">Home</Link>
        <span>›</span>
        <Link href={`/categories/${product.categorySlug}`} className="hover:text-[#C7511F] hover:underline">
          {product.categoryName}
        </Link>
        <span>›</span>
        <span className="truncate text-[#0F1111]">{product.name}</span>
      </nav>

      {/* Amazon-style 3-column Product Detail */}
      <div className="grid gap-6 border border-slate-200 bg-white p-5 lg:grid-cols-12">
        {/* Left: Product Image */}
        <div className="flex items-center justify-center border border-slate-200 bg-white p-6 lg:col-span-5">
          <Image
            src={product.image}
            alt={product.name}
            width={400}
            height={320}
            unoptimized
            className="h-80 w-full object-contain"
          />
        </div>

        {/* Center: Details & Specs */}
        <div className="space-y-4 lg:col-span-4">
          <div>
            <Link
              href={`/categories/${product.categorySlug}`}
              className="text-xs font-medium text-[#2874F0] hover:underline"
            >
              Visit the {product.categoryName} Store
            </Link>
            <h1 className="mt-1 text-2xl font-medium text-[#0F1111]">{product.name}</h1>

            <div className="mt-2 flex items-center gap-2 border-b border-slate-200 pb-3">
              <span className="inline-flex items-center rounded bg-[#388E3C] px-2 py-0.5 text-xs font-bold text-white">
                {product.rating.toFixed(1)} ★
              </span>
              <span className="text-xs text-[#2874F0]">{product.soldCount} verified orders</span>
            </div>
          </div>

          <div>
            {discount > 0 && (
              <span className="mr-2 text-xl font-light text-[#CC0C39]">-{discount}%</span>
            )}
            <span className="text-3xl font-medium text-[#0F1111]">
              {formatCurrency(product.price)}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <p className="mt-1 text-xs text-[#565959]">
                M.R.P.: <span className="line-through">{formatCurrency(product.originalPrice)}</span>
              </p>
            )}
            <p className="mt-1 text-xs text-[#0F1111]">Inclusive of all taxes</p>
          </div>

          <div className="border-t border-slate-200 pt-3">
            <h2 className="text-sm font-bold text-[#0F1111]">About this item</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#333333]">{product.description}</p>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-xs text-[#565959]">
              <li>100% authentic NEXORA verified product</li>
              <li>7-day easy return &amp; replacement policy</li>
              <li>Eligible for UPI, Credit/Debit Card &amp; Cash on Delivery</li>
            </ul>
          </div>
        </div>

        {/* Right: Amazon-style Buy Box */}
        <div className="h-fit rounded-lg border border-slate-300 bg-white p-5 lg:col-span-3">
          <p className="text-2xl font-medium text-[#0F1111]">
            {formatCurrency(product.price)}
          </p>
          <p className="mt-1 text-xs text-[#565959]">
            <span className="font-semibold text-[#007185]">FREE delivery</span> on orders over ₹999
          </p>

          <p className="mt-3 text-base font-medium">
            {outOfStock ? (
              <span className="text-[#B12704]">Out of Stock</span>
            ) : (
              <span className="text-[#007600]">In stock ({product.stock} available)</span>
            )}
          </p>

          <div className="mt-4 flex items-center gap-2 text-xs">
            <label htmlFor="qty-select" className="font-semibold text-[#0F1111]">
              Quantity:
            </label>
            <select
              id="qty-select"
              value={qty}
              disabled={outOfStock}
              onChange={(e) => setQty(Number(e.target.value))}
              className="rounded border border-slate-300 bg-[#F0F2F2] px-2.5 py-1 text-xs font-medium text-[#0F1111] outline-none"
            >
              {Array.from({ length: Math.min(10, Math.max(1, product.stock)) }, (_, i) => i + 1).map(
                (num) => (
                  <option key={num} value={num}>
                    {num}
                  </option>
                )
              )}
            </select>
          </div>

          <div className="mt-5 space-y-2.5">
            <button
              onClick={() => addToCart(product.id, qty)}
              disabled={outOfStock}
              className="w-full rounded-full border border-[#FCD200] bg-[#FFD814] py-2 text-sm font-medium text-[#0F1111] hover:bg-[#F7CA00] disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400"
            >
              Add to Cart
            </button>
            <button
              onClick={handleBuyNow}
              disabled={outOfStock}
              className="w-full rounded-full border border-[#FF8F00] bg-[#FFA41C] py-2 text-sm font-medium text-[#0F1111] hover:bg-[#FA8900] disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400"
            >
              Buy Now
            </button>
          </div>

          <div className="mt-4 border-t border-slate-200 pt-3 text-xs text-[#565959]">
            <div className="flex justify-between">
              <span>Sold by</span>
              <span className="font-medium text-[#0F1111]">NEXORA Retail</span>
            </div>
            <div className="mt-1 flex justify-between">
              <span>Payment</span>
              <span className="font-medium text-[#0F1111]">Secure transaction</span>
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-4 border border-slate-200 bg-white p-5">
          <h2 className="mb-4 text-lg font-bold text-[#0F1111]">
            Products related to this item
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
