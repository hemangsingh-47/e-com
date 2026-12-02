import { NextResponse } from 'next/server';
import { AuthError, requireAuthUser } from '@/lib/auth';
import { clearUserCart, getUserCart, setUserCartItem } from '@/lib/db';

export async function GET() {
  try {
    const user = await requireAuthUser();
    const items = await getUserCart(user.id);
    return NextResponse.json({ items });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Unable to fetch cart.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAuthUser();
    const body = (await request.json()) as { productId?: string; quantity?: number };
    if (!body.productId || typeof body.quantity !== 'number') {
      return NextResponse.json(
        { error: 'productId and quantity are required.' },
        { status: 400 }
      );
    }
    const items = await setUserCartItem(user.id, body.productId, body.quantity);
    return NextResponse.json({ items });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    const message = err instanceof Error ? err.message : 'Unable to update cart.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE() {
  try {
    const user = await requireAuthUser();
    await clearUserCart(user.id);
    return NextResponse.json({ items: [] });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Unable to clear cart.' }, { status: 500 });
  }
}
