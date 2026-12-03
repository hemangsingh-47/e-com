import { NextResponse } from 'next/server';
import { AuthError, requireAdminUser } from '@/lib/auth';
import { adminUpdateOrderStatus } from '@/lib/db';

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminUser();
    const { id } = await context.params;
    const body = (await request.json()) as {
      action?: 'accept' | 'reject' | 'ship' | 'deliver' | 'approve_return';
    };

    if (
      !body.action ||
      !['accept', 'reject', 'ship', 'deliver', 'approve_return'].includes(body.action)
    ) {
      return NextResponse.json({ error: 'Invalid admin order action.' }, { status: 400 });
    }

    const order = await adminUpdateOrderStatus(id, body.action);
    return NextResponse.json({ order });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    const message = err instanceof Error ? err.message : 'Unable to update order.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
