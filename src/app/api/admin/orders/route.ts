import { NextResponse } from 'next/server';
import { AuthError, requireAdminUser } from '@/lib/auth';
import { listAllOrders } from '@/lib/db';

export async function GET() {
  try {
    await requireAdminUser();
    const orders = await listAllOrders();
    return NextResponse.json({ orders });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Unable to load orders.' }, { status: 500 });
  }
}
