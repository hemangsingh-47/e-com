import { NextResponse } from 'next/server';
import { AuthError, requireAuthUser } from '@/lib/auth';
import { requestOrderReturn } from '@/lib/db';

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuthUser();
    const { id } = await context.params;
    const body = (await request.json().catch(() => ({}))) as { reason?: string };
    const order = await requestOrderReturn(id, user.id, body.reason ?? '');
    return NextResponse.json({ order });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    const message = err instanceof Error ? err.message : 'Unable to request return.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
