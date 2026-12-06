import { notFound } from 'next/navigation';
import { CatalogBrowser } from '@/components/CatalogBrowser';
import { listCategories } from '@/lib/db';

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const categories = await listCategories();
  const exists = categories.some((c) => c.slug === slug);
  if (!exists) {
    notFound();
  }

  return <CatalogBrowser initialCategory={slug} lockCategory />;
}
