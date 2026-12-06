import { Suspense } from 'react';
import { CatalogBrowser } from '@/components/CatalogBrowser';

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; search?: string }>;
}) {
  const params = await searchParams;
  return (
    <Suspense fallback={<div className="p-10 text-center text-slate-500">Loading catalog...</div>}>
      <CatalogBrowser
        initialCategory={params.category || 'all'}
        initialSearch={params.search || ''}
      />
    </Suspense>
  );
}
