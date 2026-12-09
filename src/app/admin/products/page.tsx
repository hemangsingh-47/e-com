'use client';

import Image from 'next/image';
import { useCallback, useEffect, useState } from 'react';
import { useStore } from '@/components/StoreProvider';
import { formatCurrency } from '@/lib/format';
import type { Category, Product } from '@/lib/types';

const IMAGE_PRESETS = [
  { label: 'Headphones', value: '/products/headphones.svg' },
  { label: 'Smartwatch', value: '/products/smartwatch.svg' },
  { label: 'Keyboard', value: '/products/keyboard.svg' },
  { label: 'Jacket', value: '/products/jacket.svg' },
  { label: 'Sneakers', value: '/products/sneakers.svg' },
  { label: 'Desk Lamp', value: '/products/lamp.svg' },
  { label: 'Backpack', value: '/products/backpack.svg' },
  { label: 'Sunglasses', value: '/products/sunglasses.svg' },
  { label: 'Yoga Mat', value: '/products/yogamat.svg' },
  { label: 'Flask', value: '/products/bottle.svg' },
];

export default function AdminProductsPage() {
  const { notify, refreshCatalog } = useStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('1999');
  const [stock, setStock] = useState('15');
  const [categorySlug, setCategorySlug] = useState('electronics');
  const [image, setImage] = useState('/products/headphones.svg');
  const [badge, setBadge] = useState('New');
  const [featured, setFeatured] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const [prodRes, catRes] = await Promise.all([
        fetch('/api/admin/products', { cache: 'no-store' }),
        fetch('/api/categories', { cache: 'no-store' }),
      ]);
      if (prodRes.ok) {
        const d = (await prodRes.json()) as { products: Product[] };
        setProducts(d.products);
      }
      if (catRes.ok) {
        const c = (await catRes.json()) as { categories: Category[] };
        setCategories(c.categories);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        description,
        price: Number(price),
        stock: Number(stock),
        categorySlug,
        image,
        badge,
        featured,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || 'Could not add product.', 'error');
      return;
    }
    notify('Product added to catalog.');
    setName('');
    setDescription('');
    setShowCreate(false);
    await Promise.all([loadData(), refreshCatalog()]);
  };

  const adjustStock = async (product: Product, delta: number) => {
    const nextStock = Math.max(0, product.stock + delta);
    const res = await fetch(`/api/admin/products/${product.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stock: nextStock }),
    });
    if (res.ok) {
      notify(`Updated ${product.name} stock to ${nextStock}.`, 'info');
      await Promise.all([loadData(), refreshCatalog()]);
    }
  };

  const handleDelete = async (product: Product) => {
    const res = await fetch(`/api/admin/products/${product.id}`, { method: 'DELETE' });
    if (res.ok) {
      notify(`Deleted ${product.name}.`, 'info');
      await Promise.all([loadData(), refreshCatalog()]);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4 border border-slate-200 bg-white px-5 py-4">
        <div>
          <h1 className="text-xl font-bold text-[#0F1111]">Manage Inventory &amp; Products</h1>
          <p className="text-xs text-[#565959]">
            Add new catalog listings, assign categories, and update available stock.
          </p>
        </div>

        <button
          onClick={() => setShowCreate((v) => !v)}
          className="rounded border border-[#FCD200] bg-[#FFD814] px-4 py-2 text-xs font-bold text-[#0F1111] hover:bg-[#F7CA00]"
        >
          {showCreate ? 'Close Form' : '+ Add a Product'}
        </button>
      </div>

      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="grid gap-3 border border-slate-300 bg-white p-5 sm:grid-cols-2"
        >
          <div>
            <label className="text-xs font-bold text-[#0F1111]">Product Name</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Studio Wireless Speaker"
              className="mt-1 w-full rounded border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-[#2874F0]"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[#0F1111]">Category</label>
            <select
              value={categorySlug}
              onChange={(e) => setCategorySlug(e.target.value)}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-[#2874F0]"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-bold text-[#0F1111]">Price (INR)</label>
            <input
              type="number"
              min={1}
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-[#2874F0]"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[#0F1111]">Initial Stock</label>
            <input
              type="number"
              min={0}
              required
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-[#2874F0]"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[#0F1111]">Product Image</label>
            <select
              value={image}
              onChange={(e) => setImage(e.target.value)}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-[#2874F0]"
            >
              {IMAGE_PRESETS.map((preset) => (
                <option key={preset.value} value={preset.value}>
                  {preset.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-bold text-[#0F1111]">Badge (optional)</label>
            <input
              value={badge}
              onChange={(e) => setBadge(e.target.value)}
              placeholder="New / Deal"
              className="mt-1 w-full rounded border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-[#2874F0]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs font-bold text-[#0F1111]">Description</label>
            <textarea
              rows={2}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Product specifications and key highlights..."
              className="mt-1 w-full rounded border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-[#2874F0]"
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              id="feat"
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
            />
            <label htmlFor="feat" className="text-xs font-medium text-[#0F1111]">
              Feature on homepage
            </label>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="rounded bg-[#2874F0] px-5 py-2 text-xs font-bold text-white hover:bg-[#1e60d5]"
            >
              Save Product
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="h-64 animate-pulse border border-slate-200 bg-white" />
      ) : (
        <div className="overflow-x-auto border border-slate-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-[#F0F2F2] uppercase text-[#565959]">
              <tr>
                <th className="px-4 py-3 font-bold">Product</th>
                <th className="px-4 py-3 font-bold">Category</th>
                <th className="px-4 py-3 font-bold">Price</th>
                <th className="px-4 py-3 font-bold">Sold</th>
                <th className="px-4 py-3 font-bold">Available Stock</th>
                <th className="px-4 py-3 text-right font-bold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {products.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Image
                        src={p.image}
                        alt={p.name}
                        width={40}
                        height={40}
                        unoptimized
                        className="h-10 w-10 border border-slate-200 bg-white object-contain p-1"
                      />
                      <div>
                        <p className="font-bold text-[#0F1111]">{p.name}</p>
                        <p className="text-[11px] text-[#565959]">{p.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[#565959]">{p.categoryName}</td>
                  <td className="px-4 py-3 font-bold text-[#0F1111]">{formatCurrency(p.price)}</td>
                  <td className="px-4 py-3 font-bold text-[#2874F0]">{p.soldCount}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => adjustStock(p, -1)}
                        className="rounded border border-slate-300 bg-[#F0F2F2] px-2 py-0.5 font-bold hover:bg-slate-200"
                      >
                        −1
                      </button>
                      <span
                        className={`min-w-[2rem] text-center font-bold ${
                          p.stock === 0
                            ? 'text-[#B12704]'
                            : p.stock <= 5
                              ? 'text-amber-700'
                              : 'text-[#007600]'
                        }`}
                      >
                        {p.stock}
                      </span>
                      <button
                        onClick={() => adjustStock(p, 5)}
                        className="rounded border border-slate-300 bg-[#F0F2F2] px-2 py-0.5 font-bold hover:bg-slate-200"
                      >
                        +5
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => handleDelete(p)}
                      className="font-semibold text-[#B12704] hover:underline"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
