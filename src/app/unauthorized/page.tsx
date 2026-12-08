import Link from 'next/link';

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F1F3F6] px-4">
      <div className="max-w-md border border-slate-300 bg-white p-8">
        <p className="text-xs font-bold uppercase tracking-wider text-[#B12704]">Error 403</p>
        <h1 className="mt-1 text-xl font-bold text-[#0F1111]">Admin Access Restricted</h1>
        <p className="mt-2 text-sm text-[#565959]">
          Admin routes cannot be accessed without an authorized administrator account.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href="/"
            className="rounded border border-slate-300 bg-[#F0F2F2] px-4 py-2 text-xs font-bold text-[#0F1111] hover:bg-slate-200"
          >
            Back to Storefront
          </Link>
          <Link
            href="/login?redirect=/admin/dashboard&adminRequired=1"
            className="rounded border border-[#FCD200] bg-[#FFD814] px-4 py-2 text-xs font-bold text-[#0F1111] hover:bg-[#F7CA00]"
          >
            Sign in as Admin
          </Link>
        </div>
      </div>
    </div>
  );
}
