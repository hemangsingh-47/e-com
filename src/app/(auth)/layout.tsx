import Link from 'next/link';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col justify-between bg-white">
      <header className="border-b border-slate-200 bg-white py-4">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4">
          <Link href="/" className="flex items-baseline gap-0.5">
            <span className="text-2xl font-black tracking-tight text-[#0F1111]">NEXORA</span>
            <span className="text-xs font-bold text-[#FF9900]">.in</span>
          </Link>
          <Link href="/products" className="text-xs font-medium text-[#007185] hover:text-[#C7511F] hover:underline">
            Continue shopping ›
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-start justify-center px-4 py-10">{children}</main>

      <footer className="border-t border-slate-200 bg-[#F7F8FA] py-5 text-center text-xs text-[#565959]">
        © {new Date().getFullYear()} NEXORA.in • Conditions of Use • Privacy Notice
      </footer>
    </div>
  );
}
