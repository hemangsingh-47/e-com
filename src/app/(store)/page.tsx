'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ProductCard } from '@/components/ProductCard';
import { useStore } from '@/components/StoreProvider';
import { formatCurrency } from '@/lib/format';

export default function HomePage() {
  const { products, categories, catalogLoading } = useStore();

  const electronics = products.filter((p) => p.categorySlug === 'electronics').slice(0, 4);
  const fashionAndAccessories = products
    .filter((p) => p.categorySlug === 'fashion' || p.categorySlug === 'accessories')
    .slice(0, 4);
  const deals = products.filter((p) => p.originalPrice && p.originalPrice > p.price).slice(0, 4);

  return (
    <div id="top" className="mx-auto max-w-[1440px] space-y-4 px-2 py-3 sm:px-4">
      {/* Flipkart-style Top Category Strip */}
      <section className="grid grid-cols-2 gap-2 border border-slate-200 bg-white p-3 sm:grid-cols-3 lg:grid-cols-6">
        <Link
          href="/products"
          className="flex flex-col items-center justify-center rounded p-2 text-center hover:bg-slate-50"
        >
          <span className="text-sm font-bold text-[#2874F0]">All Categories</span>
          <span className="text-[11px] text-[#565959]">{products.length} Items</span>
        </Link>
        {categories.map((cat) => {
          const sample = products.find((p) => p.categorySlug === cat.slug);
          return (
            <Link
              key={cat.id}
              href={`/categories/${cat.slug}`}
              className="flex items-center gap-3 rounded p-2 hover:bg-slate-50"
            >
              {sample && (
                <Image
                  src={sample.image}
                  alt={cat.name}
                  width={44}
                  height={44}
                  unoptimized
                  className="h-11 w-11 shrink-0 object-contain"
                />
              )}
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-[#0F1111]">{cat.name}</p>
                <p className="text-[11px] text-[#388E3C]">Explore Deals</p>
              </div>
            </Link>
          );
        })}
      </section>

      {/* Classic Retail Promotional Banner (No AI glassmorphism / glowing buttons) */}
      <section className="grid gap-3 border border-slate-200 bg-[#1B2838] p-6 text-white md:grid-cols-3 md:items-center md:px-10 md:py-8">
        <div className="space-y-3 md:col-span-2">
          <span className="inline-block bg-[#CC0C39] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">
            Great Savings Festival
          </span>
          <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">
            Up to 30% Off on Top Electronics, Fashion &amp; Everyday Gear
          </h1>
          <p className="max-w-2xl text-sm text-slate-300">
            Free delivery on orders above ₹999 • Pay via UPI, Card, or Cash on Delivery • Easy 7-day returns.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="/products"
              className="rounded-sm bg-[#FF9F00] px-6 py-2.5 text-sm font-bold text-[#0F1111] transition hover:bg-[#F39700]"
            >
              Shop All Deals
            </Link>
            <Link
              href="/categories/electronics"
              className="rounded-sm border border-slate-400 bg-transparent px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Electronics Store
            </Link>
          </div>
        </div>

        <div className="hidden grid-cols-2 gap-2 md:grid">
          {deals.slice(0, 2).map((item) => (
            <Link
              key={item.id}
              href={`/products/${item.id}`}
              className="bg-white p-3 text-[#0F1111] transition hover:shadow"
            >
              <Image
                src={item.image}
                alt={item.name}
                width={120}
                height={96}
                unoptimized
                className="mx-auto h-24 w-full object-contain"
              />
              <p className="mt-2 truncate text-xs font-medium">{item.name}</p>
              <p className="text-sm font-bold text-[#B12704]">{formatCurrency(item.price)}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Section 1: Best Deals (Amazon/Flipkart Product Shelf) */}
      <section className="border border-slate-200 bg-white p-4 sm:p-5">
        <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-xl font-bold text-[#0F1111]">Today&apos;s Top Deals</h2>
            <p className="text-xs text-[#565959]">Handpicked offers across popular categories</p>
          </div>
          <Link
            href="/products"
            className="rounded-sm bg-[#2874F0] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#1e60d5]"
          >
            VIEW ALL
          </Link>
        </div>

        {catalogLoading ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-80 animate-pulse bg-slate-100" />
            ))}
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {deals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Section 2: Electronics Shelf */}
      {electronics.length > 0 && (
        <section className="border border-slate-200 bg-white p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
            <h2 className="text-xl font-bold text-[#0F1111]">Best of Electronics</h2>
            <Link
              href="/categories/electronics"
              className="text-xs font-bold text-[#2874F0] hover:underline"
            >
              See more in Electronics →
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {electronics.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Section 3: Fashion & Accessories Shelf */}
      {fashionAndAccessories.length > 0 && (
        <section className="border border-slate-200 bg-white p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
            <h2 className="text-xl font-bold text-[#0F1111]">Fashion &amp; Travel Essentials</h2>
            <Link
              href="/categories/fashion"
              className="text-xs font-bold text-[#2874F0] hover:underline"
            >
              See more in Fashion →
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {fashionAndAccessories.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
