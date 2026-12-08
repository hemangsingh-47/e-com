'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { useStore } from '@/components/StoreProvider';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, cartCount } = useStore();

  const redirectTo = searchParams.get('redirect') || '';
  const adminRequired = searchParams.get('adminRequired') === '1';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const loggedInUser = await login(email, password);
      if (redirectTo) {
        if (redirectTo.startsWith('/admin') && loggedInUser.role !== 'admin') {
          router.push('/unauthorized');
          return;
        }
        router.push(redirectTo);
      } else {
        router.push(loggedInUser.role === 'admin' ? '/admin/dashboard' : '/');
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-sm">
      <div className="rounded border border-slate-300 bg-white p-6">
        <h1 className="text-2xl font-medium text-[#0F1111]">Sign in</h1>

        {adminRequired && (
          <div className="mt-3 rounded border border-amber-300 bg-[#FFF8E6] px-3 py-2 text-xs text-[#0F1111]">
            Admin account authentication is required to access Seller / Admin pages.
          </div>
        )}

        {cartCount > 0 && (
          <div className="mt-3 rounded border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-[#565959]">
            You have <strong>{cartCount}</strong> item(s) in your cart — they will stay saved in your account after sign in.
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div>
            <label className="text-xs font-bold text-[#0F1111]">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#E77600] focus:ring-1 focus:ring-[#E77600]"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-[#0F1111]">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#E77600] focus:ring-1 focus:ring-[#E77600]"
            />
          </div>

          {error && (
            <p className="rounded border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-medium text-[#B12704]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded border border-[#FCD200] bg-[#FFD814] py-2 text-sm font-medium text-[#0F1111] hover:bg-[#F7CA00] disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <div className="mt-5 border-t border-slate-200 pt-4 text-xs">
          <p className="font-bold text-[#565959]">Demo credentials:</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setEmail('user@nexora.com');
                setPassword('user123');
              }}
              className="rounded border border-slate-300 bg-[#F7F8FA] px-2.5 py-1.5 text-left hover:bg-slate-100"
            >
              <span className="block font-bold text-[#0F1111]">Customer</span>
              <span className="text-[11px] text-[#565959]">user@nexora.com</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setEmail('admin@nexora.com');
                setPassword('admin123');
              }}
              className="rounded border border-slate-300 bg-[#F7F8FA] px-2.5 py-1.5 text-left hover:bg-slate-100"
            >
              <span className="block font-bold text-[#0F1111]">Admin</span>
              <span className="text-[11px] text-[#565959]">admin@nexora.com</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mt-5 text-center">
        <p className="text-xs text-[#565959]">New to NEXORA?</p>
        <Link
          href={redirectTo ? `/register?redirect=${encodeURIComponent(redirectTo)}` : '/register'}
          className="mt-2 block w-full rounded border border-slate-300 bg-[#F0F2F2] py-2 text-xs font-medium text-[#0F1111] hover:bg-slate-200"
        >
          Create your NEXORA account
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="text-xs text-[#565959]">Loading sign in...</div>}>
      <LoginForm />
    </Suspense>
  );
}
