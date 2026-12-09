'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useStore } from './StoreProvider';
import type { PublicUser } from '@/lib/types';

export function AdminShell({
  adminUser,
  children,
}: {
  adminUser: PublicUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useStore();

  const navItems = [
    { href: '/admin/dashboard', label: 'Analytics & Revenue' },
    { href: '/admin/orders', label: 'Orders & Returns' },
    { href: '/admin/products', label: 'Inventory & Products' },
  ];

  const handleLogout = async () => {
    await logout();
    router.push('/login');
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[#F1F3F6]">
      {/* Seller Central Top Bar */}
      <header className="bg-[#131921] text-white">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-4">
            <Link href="/admin/dashboard" className="flex items-baseline gap-1">
              <span className="text-lg font-black tracking-tight text-white">NEXORA</span>
              <span className="text-xs font-bold text-[#FF9900]">Seller Hub</span>
            </Link>

            <nav className="hidden items-center gap-1 md:flex">
              {navItems.map((item) => {
                const active = pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`rounded px-3 py-1.5 text-xs font-semibold ${
                      active
                        ? 'bg-[#232F3E] text-[#FF9900]'
                        : 'text-slate-200 hover:bg-[#232F3E] hover:text-white'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="hidden text-slate-300 sm:inline">
              Signed in as <strong className="text-white">{adminUser.email}</strong>
            </span>
            <Link
              href="/"
              className="rounded border border-slate-600 px-3 py-1 text-xs font-semibold text-slate-200 hover:bg-[#232F3E]"
            >
              Storefront
            </Link>
            <button
              onClick={handleLogout}
              className="rounded bg-[#232F3E] px-3 py-1 text-xs font-semibold text-slate-200 hover:bg-[#37475A]"
            >
              Sign Out
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        <div className="flex gap-2 overflow-x-auto border-t border-slate-800 bg-[#232F3E] px-4 py-1.5 md:hidden">
          {navItems.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`shrink-0 rounded px-2.5 py-1 text-xs font-semibold ${
                  active ? 'text-[#FF9900]' : 'text-slate-200'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] p-4 sm:p-6">{children}</main>
    </div>
  );
}
