'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { useStore } from './StoreProvider';

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, cartCount, categories, logout } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [searchCat, setSearchCat] = useState('all');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchCat !== 'all') params.set('category', searchCat);
    if (searchTerm.trim()) params.set('search', searchTerm.trim());
    const qs = params.toString();
    router.push(qs ? `/products?${qs}` : '/products');
  };

  const handleLogout = async () => {
    await logout();
    router.push('/');
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-40">
      {/* Main Amazon/Flipkart Dark Header */}
      <div className="bg-[#131921] text-white">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-3 px-4 py-2.5 sm:px-6">
          {/* Brand Logo */}
          <Link
            href="/"
            className="flex items-baseline gap-0.5 rounded px-2 py-1 ring-1 ring-transparent hover:ring-white/60"
          >
            <span className="text-xl font-black tracking-tight text-white">NEXORA</span>
            <span className="text-xs font-bold text-[#FF9900]">.in</span>
          </Link>

          {/* Delivery Location */}
          <div className="hidden items-center gap-1.5 rounded px-2 py-1 text-xs ring-1 ring-transparent hover:ring-white/60 xl:flex">
            <svg className="h-4 w-4 text-slate-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            <div className="leading-tight">
              <span className="block text-[11px] text-slate-300">Delivering across</span>
              <span className="font-bold text-white">India • Free ≥ ₹999</span>
            </div>
          </div>

          {/* Wide Marketplace Search Bar */}
          <form onSubmit={handleSearch} className="order-last flex w-full flex-1 md:order-none md:w-auto">
            <div className="flex w-full overflow-hidden rounded-md bg-white focus-within:ring-2 focus-within:ring-[#FF9900]">
              <select
                aria-label="Search category"
                value={searchCat}
                onChange={(e) => setSearchCat(e.target.value)}
                className="hidden border-r border-slate-300 bg-[#E6E6E6] px-2.5 py-2 text-xs font-medium text-[#0F1111] outline-none sm:block"
              >
                <option value="all">All</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search NEXORA.in for electronics, fashion, gear..."
                className="w-full px-3 py-2 text-sm text-[#0F1111] placeholder-slate-500 outline-none"
              />
              <button
                type="submit"
                aria-label="Search"
                className="flex items-center justify-center bg-[#FEBD69] px-4 text-[#0F1111] transition hover:bg-[#F3A847]"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
              </button>
            </div>
          </form>

          {/* Right Action Links */}
          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            {user ? (
              <div className="flex items-center gap-1">
                <Link
                  href="/orders"
                  className="rounded px-2.5 py-1 text-left leading-tight ring-1 ring-transparent hover:ring-white/60"
                >
                  <span className="block text-[11px] text-slate-300">
                    Hello, {user.name.split(' ')[0]}
                  </span>
                  <span className="text-xs font-bold text-white">Account &amp; Orders</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="rounded px-2 py-1.5 text-xs font-semibold text-slate-300 hover:bg-white/10 hover:text-white"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="rounded px-2.5 py-1 text-left leading-tight ring-1 ring-transparent hover:ring-white/60"
              >
                <span className="block text-[11px] text-slate-300">Hello, Sign in</span>
                <span className="text-xs font-bold text-white">Account &amp; Orders</span>
              </Link>
            )}

            <Link
              href={user ? '/orders' : '/login?redirect=/orders'}
              className="hidden rounded px-2.5 py-1 text-left leading-tight ring-1 ring-transparent hover:ring-white/60 sm:block"
            >
              <span className="block text-[11px] text-slate-300">Returns</span>
              <span className="text-xs font-bold text-white">&amp; Orders</span>
            </Link>

            {user?.role === 'admin' && (
              <Link
                href="/admin/dashboard"
                className="rounded border border-[#FF9900] bg-[#232F3E] px-2.5 py-1.5 text-xs font-bold text-[#FF9900] hover:bg-[#37475A]"
              >
                Admin Hub
              </Link>
            )}

            <Link
              href="/cart"
              className="flex items-center gap-1.5 rounded px-2.5 py-1 ring-1 ring-transparent hover:ring-white/60"
            >
              <div className="relative">
                <svg className="h-7 w-7 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                  <circle cx="9" cy="21" r="1" />
                  <circle cx="20" cy="21" r="1" />
                  <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                </svg>
                <span className="absolute -right-1.5 -top-1 rounded-full bg-[#FF9900] px-1.5 text-[11px] font-black text-[#0F1111]">
                  {cartCount}
                </span>
              </div>
              <span className="hidden text-xs font-bold text-white sm:inline">Cart</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Secondary Category Strip */}
      <nav className="bg-[#232F3E] text-white">
        <div className="mx-auto flex max-w-[1440px] items-center gap-1 overflow-x-auto px-4 py-1.5 text-xs font-medium sm:px-6">
          <Link
            href="/products"
            className={`shrink-0 rounded px-2.5 py-1 ring-1 ring-transparent hover:ring-white/60 ${
              pathname === '/products' ? 'font-bold text-[#FF9900]' : 'text-slate-100'
            }`}
          >
            All Products
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/categories/${cat.slug}`}
              className={`shrink-0 rounded px-2.5 py-1 ring-1 ring-transparent hover:ring-white/60 ${
                pathname === `/categories/${cat.slug}`
                  ? 'font-bold text-[#FF9900]'
                  : 'text-slate-100'
              }`}
            >
              {cat.name}
            </Link>
          ))}
          <Link
            href="/cart"
            className="ml-auto shrink-0 rounded px-2.5 py-1 text-slate-200 ring-1 ring-transparent hover:ring-white/60"
          >
            Today&apos;s Deals
          </Link>
        </div>
      </nav>
    </header>
  );
}
