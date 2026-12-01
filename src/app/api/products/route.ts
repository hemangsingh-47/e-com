import { NextResponse } from 'next/server';
import { listProducts } from '@/lib/db';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category') || undefined;
  const search = searchParams.get('search') || undefined;
  const featured = searchParams.get('featured') === 'true';

  const products = await listProducts({ category, search, featured });
  return NextResponse.json({ products });
}
