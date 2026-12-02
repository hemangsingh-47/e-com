import { NextResponse } from 'next/server';
import { AuthError, requireAuthUser } from '@/lib/auth';
import { syncGuestCartToUser } from '@/lib/db';
import type { CartItem } from '@/lib/types';

export async function POST(request: Request) {
  try {
    const user = await requireAuthUser();
    const body = (await request.json()) as { items?: CartItem[] };
    const guestItems = Array.isArray(body.items) ? body.items : [];
    const items = await syncGuestCartToUser(user.id, guestItems);
    return NextResponse.json({ items });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Unable to sync cart.' }, { status: 500 });
  }
}
