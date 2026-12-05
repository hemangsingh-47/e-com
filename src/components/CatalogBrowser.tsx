'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ProductCard } from './ProductCard';
import { useStore } from './StoreProvider';

interface CatalogBrowserProps {
  initialCategory?: string;
  initialSearch?: string;
  lockCategory?: boolean;
}

export function CatalogBrowser({
  initialCategory = 'all',
  initialSearch = '',
  lockCategory = false,
}: CatalogBrowserProps) {
  const { products, categories, catalogLoading } = useStore();
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [search, setSearch] = useState(initialSearch);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc'>('featured');

  const activeCategoryObj = categories.find((c) => c.slug === selectedCategory);

  const filtered = useMemo(() => {
    let list = [...products];
    if (selectedCategory && selectedCategory !== 'all') {
      list = list.filter((p) => p.categorySlug === selectedCategory);
    }
    if (inStockOnly) {
      list = list.filter((p) => p.stock > 0);
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q)
      );
    }
    if (sortBy === 'price_asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price_desc') {
      list.sort((a, b) => b.price - a.price);
    } else {
      list.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
    }
    return list;
  }, [inStockOnly, products, search, selectedCategory, sortBy]);

  return (
    <div className="mx-auto max-w-[1440px] px-2 py-4 sm:px-4">
      {/* Results Top Bar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 border border-slate-200 bg-white px-4 py-3">
        <div className="text-sm text-[#0F1111]">
          <span className="font-bold">
            {activeCategoryObj ? activeCategoryObj.name : 'All Products'}
          </span>{' '}
          <span className="text-xs text-[#565959]">
            (Showing {filtered.length} products)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search within results..."
            className="rounded border border-slate-300 px-3 py-1.5 text-xs text-[#0F1111] outline-none focus:border-[#2874F0]"
          />
          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as 'featured' | 'price_asc' | 'price_desc')
            }
            className="rounded border border-slate-300 bg-[#F0F2F2] px-3 py-1.5 text-xs font-medium text-[#0F1111] outline-none focus:border-[#2874F0]"
          >
            <option value="featured">Sort by: Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        {/* Amazon/Flipkart Left Sidebar Filters */}
        <aside className="h-fit border border-slate-200 bg-white p-4 lg:col-span-3 xl:col-span-2">
          <h2 className="border-b border-slate-200 pb-2 text-sm font-bold text-[#0F1111]">
            Filters
          </h2>

          <div className="mt-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#565959]">
              Category
            </h3>
            <ul className="mt-2 space-y-1.5 text-sm">
              <li>
                {lockCategory ? (
                  <Link
                    href="/products"
                    className="block text-xs font-medium text-[#2874F0] hover:underline"
                  >
                    ‹ All Categories
                  </Link>
                ) : (
                  <button
                    onClick={() => setSelectedCategory('all')}
                    className={`w-full text-left text-xs ${
                      selectedCategory === 'all'
                        ? 'font-bold text-[#C7511F]'
                        : 'text-[#0F1111] hover:text-[#C7511F]'
                    }`}
                  >
                    All Categories ({products.length})
                  </button>
                )}
              </li>
              {categories.map((cat) => {
                const count = products.filter((p) => p.categorySlug === cat.slug).length;
                const active = selectedCategory === cat.slug;
                return (
                  <li key={cat.id}>
                    {lockCategory ? (
                      <Link
                        href={`/categories/${cat.slug}`}
                        className={`block text-xs ${
                          active
                            ? 'font-bold text-[#C7511F]'
                            : 'text-[#0F1111] hover:text-[#C7511F]'
                        }`}
                      >
                        {cat.name} ({count})
                      </Link>
                    ) : (
                      <button
                        onClick={() => setSelectedCategory(cat.slug)}
                        className={`w-full text-left text-xs ${
                          active
                            ? 'font-bold text-[#C7511F]'
                            : 'text-[#0F1111] hover:text-[#C7511F]'
                        }`}
                      >
                        {cat.name} ({count})
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="mt-5 border-t border-slate-200 pt-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#565959]">
              Availability
            </h3>
            <label className="mt-2 flex cursor-pointer items-center gap-2 text-xs text-[#0F1111]">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
              />
              Exclude Out of Stock
            </label>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9 xl:col-span-10">
          {catalogLoading ? (
            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-80 animate-pulse border border-slate-200 bg-white" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="border border-slate-200 bg-white p-12 text-center">
              <p className="text-base font-bold text-[#0F1111]">No matching products found</p>
              <p className="mt-1 text-xs text-[#565959]">
                Try clearing your filters or searching another keyword.
              </p>
              <button
                onClick={() => {
                  setSearch('');
                  setInStockOnly(false);
                  if (!lockCategory) setSelectedCategory('all');
                }}
                className="mt-4 rounded bg-[#FFD814] px-4 py-2 text-xs font-bold text-[#0F1111] hover:bg-[#F7CA00]"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
