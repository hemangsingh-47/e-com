'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { useStore } from '@/components/StoreProvider';

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { register } = useStore();
  const redirectTo = searchParams.get('redirect') || '/';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(name, email, password);
      router.push(redirectTo);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-sm rounded border border-slate-300 bg-white p-6">
      <h1 className="text-2xl font-medium text-[#0F1111]">Create Account</h1>

      <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
        <div>
          <label className="text-xs font-bold text-[#0F1111]">Your name</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="First and last name"
            className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#E77600] focus:ring-1 focus:ring-[#E77600]"
          />
        </div>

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
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters"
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
          {loading ? 'Creating account...' : 'Create your NEXORA account'}
        </button>
      </form>

      <p className="mt-5 border-t border-slate-200 pt-4 text-xs text-[#565959]">
        Already have an account?{' '}
        <Link
          href={redirectTo !== '/' ? `/login?redirect=${encodeURIComponent(redirectTo)}` : '/login'}
          className="font-semibold text-[#007185] hover:text-[#C7511F] hover:underline"
        >
          Sign in ›
        </Link>
      </p>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="text-xs text-[#565959]">Loading registration...</div>}>
      <RegisterForm />
    </Suspense>
  );
}
