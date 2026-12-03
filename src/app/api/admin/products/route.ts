import { NextResponse } from 'next/server';
import { AuthError, requireAdminUser } from '@/lib/auth';
import { createProduct, listProducts } from '@/lib/db';

export async function GET() {
  try {
    await requireAdminUser();
    const products = await listProducts();
    return NextResponse.json({ products });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Unable to fetch products.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    await requireAdminUser();
    const body = (await request.json()) as {
      name?: string;
      description?: string;
      price?: number;
      originalPrice?: number;
      categorySlug?: string;
      stock?: number;
      image?: string;
      featured?: boolean;
      badge?: string;
    };

    if (!body.name?.trim() || !body.categorySlug || typeof body.price !== 'number') {
      return NextResponse.json(
        { error: 'Name, category, and price are required.' },
        { status: 400 }
      );
    }

    const product = await createProduct({
      name: body.name,
      description: body.description || 'Quality NEXORA product.',
      price: body.price,
      originalPrice: body.originalPrice,
      categorySlug: body.categorySlug,
      stock: typeof body.stock === 'number' ? body.stock : 10,
      image: body.image,
      featured: body.featured,
      badge: body.badge,
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    const message = err instanceof Error ? err.message : 'Unable to create product.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
