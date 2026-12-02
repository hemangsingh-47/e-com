import { NextResponse } from 'next/server';
import { AuthError, requireAuthUser } from '@/lib/auth';
import { createOrderFromUserCart, listOrdersForUser } from '@/lib/db';
import type { PaymentMethod, ShippingAddress } from '@/lib/types';

export async function GET() {
  try {
    const user = await requireAuthUser();
    const orders = await listOrdersForUser(user.id);
    return NextResponse.json({ orders });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: 'Unable to fetch orders.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAuthUser();
    const body = (await request.json()) as {
      paymentMethod?: PaymentMethod;
      shippingAddress?: ShippingAddress;
    };

    const paymentMethod = body.paymentMethod;
    if (!paymentMethod || !['card', 'upi', 'cod'].includes(paymentMethod)) {
      return NextResponse.json({ error: 'Select a valid payment method.' }, { status: 400 });
    }

    const addr = body.shippingAddress;
    if (
      !addr ||
      !addr.fullName?.trim() ||
      !addr.phone?.trim() ||
      !addr.street?.trim() ||
      !addr.city?.trim() ||
      !addr.state?.trim() ||
      !addr.postalCode?.trim()
    ) {
      return NextResponse.json(
        { error: 'Please complete all shipping address fields.' },
        { status: 400 }
      );
    }

    const order = await createOrderFromUserCart({
      userId: user.id,
      paymentMethod,
      shippingAddress: {
        fullName: addr.fullName.trim(),
        phone: addr.phone.trim(),
        street: addr.street.trim(),
        city: addr.city.trim(),
        state: addr.state.trim(),
        postalCode: addr.postalCode.trim(),
      },
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    const message = err instanceof Error ? err.message : 'Unable to place order.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
