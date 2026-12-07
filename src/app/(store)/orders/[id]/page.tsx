'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useState } from 'react';
import { useStore } from '@/components/StoreProvider';
import { formatCurrency, formatDate, ORDER_STATUS_META } from '@/lib/format';
import type { Order } from '@/lib/types';

function OrderDetailContent() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, authLoading, notify } = useStore();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [reason, setReason] = useState('Item not needed / damaged');
  const [showReturnBox, setShowReturnBox] = useState(false);

  const placedJustNow = searchParams.get('placed') === '1';

  const loadOrder = useCallback(async () => {
    try {
      const res = await fetch(`/api/orders/${params.id}`, { cache: 'no-store' });
      if (res.ok) {
        const data = (await res.json()) as { order: Order };
        setOrder(data.order);
      }
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace(`/login?redirect=/orders/${params.id}`);
      return;
    }
    if (!user) return;
    let active = true;
    fetch(`/api/orders/${params.id}`, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { order: Order } | null) => {
        if (active && data) setOrder(data.order);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authLoading, params.id, router, user]);

  const handleReturnRequest = async () => {
    if (!order) return;
    const res = await fetch(`/api/orders/${order.id}/return`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || 'Unable to submit return request.', 'error');
      return;
    }
    notify('Return requested. Awaiting admin verification.', 'info');
    setShowReturnBox(false);
    await loadOrder();
  };

  if (loading || !user) {
    return <div className="p-10 text-center text-sm text-[#565959]">Loading order...</div>;
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 text-center">
        <h1 className="text-lg font-bold text-[#0F1111]">Order Not Found</h1>
        <Link href="/orders" className="mt-3 inline-block text-xs font-bold text-[#007185] hover:underline">
          Back to Your Orders
        </Link>
      </div>
    );
  }

  const meta = ORDER_STATUS_META[order.status];
  const canReturn = ['accepted', 'shipped', 'delivered'].includes(order.status);

  return (
    <div className="mx-auto max-w-4xl px-2 py-5 sm:px-4">
      {placedJustNow && (
        <div className="mb-4 border-l-4 border-[#067D62] bg-white p-4 shadow-sm">
          <h2 className="text-base font-bold text-[#067D62]">
            ✓ Order placed, thank you!
          </h2>
          <p className="mt-1 text-xs text-[#0F1111]">
            Confirmation for order <strong>{order.orderNumber}</strong>. Your order has been submitted to the seller for acceptance and dispatch.
          </p>
        </div>
      )}

      <div className="border border-slate-300 bg-white p-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-xl font-medium text-[#0F1111]">Order Details</h1>
            <p className="mt-1 text-xs text-[#565959]">
              Ordered on {formatDate(order.createdAt)} | Order# {order.orderNumber}
            </p>
          </div>
          <span className={`rounded border px-2.5 py-0.5 text-xs font-bold ${meta.badgeClass}`}>
            {meta.label}
          </span>
        </div>

        <div className="mt-4 grid gap-4 border-b border-slate-200 pb-4 text-xs sm:grid-cols-3">
          <div>
            <h3 className="font-bold text-[#0F1111]">Shipping Address</h3>
            <p className="mt-1 text-[#0F1111]">{order.shippingAddress.fullName}</p>
            <p className="text-[#565959]">{order.shippingAddress.street}</p>
            <p className="text-[#565959]">
              {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}
            </p>
            <p className="text-[#565959]">Phone: {order.shippingAddress.phone}</p>
          </div>

          <div>
            <h3 className="font-bold text-[#0F1111]">Payment Method</h3>
            <p className="mt-1 uppercase text-[#0F1111]">{order.paymentMethod}</p>
            <p className="capitalize text-[#565959]">
              Status: {order.paymentStatus.replace('_', ' ')}
            </p>
          </div>

          <div>
            <h3 className="font-bold text-[#0F1111]">Order Summary</h3>
            <div className="mt-1 space-y-1 text-[#565959]">
              <div className="flex justify-between">
                <span>Item(s) Subtotal:</span>
                <span>{formatCurrency(order.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping:</span>
                <span>{order.shippingFee === 0 ? 'FREE' : formatCurrency(order.shippingFee)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-1 font-bold text-[#0F1111]">
                <span>Grand Total:</span>
                <span>{formatCurrency(order.totalAmount)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {order.items.map((item) => (
            <div
              key={item.productId}
              className="flex items-center justify-between gap-4 border-b border-slate-100 pb-3 last:border-0"
            >
              <div className="flex items-center gap-4">
                <Image
                  src={item.image}
                  alt={item.productName}
                  width={56}
                  height={56}
                  unoptimized
                  className="h-14 w-14 border border-slate-100 bg-white object-contain p-1"
                />
                <div>
                  <Link
                    href={`/products/${item.productId}`}
                    className="text-sm font-medium text-[#007185] hover:underline"
                  >
                    {item.productName}
                  </Link>
                  <p className="text-xs text-[#565959]">
                    Qty: {item.quantity} × {formatCurrency(item.price)}
                  </p>
                </div>
              </div>
              <p className="text-sm font-bold text-[#0F1111]">
                {formatCurrency(item.price * item.quantity)}
              </p>
            </div>
          ))}
        </div>

        {canReturn && (
          <div className="mt-4 border-t border-slate-200 pt-4">
            {showReturnBox ? (
              <div className="flex flex-wrap items-center gap-2">
                <input
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="flex-1 rounded border border-slate-300 px-3 py-1.5 text-xs outline-none focus:border-[#2874F0]"
                />
                <button
                  onClick={handleReturnRequest}
                  className="rounded bg-[#FFD814] px-4 py-1.5 text-xs font-bold text-[#0F1111] hover:bg-[#F7CA00]"
                >
                  Submit Return Request
                </button>
                <button
                  onClick={() => setShowReturnBox(false)}
                  className="rounded border border-slate-300 px-3 py-1.5 text-xs text-[#565959]"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowReturnBox(true)}
                className="rounded border border-slate-300 bg-[#F0F2F2] px-4 py-1.5 text-xs font-medium text-[#0F1111] hover:bg-slate-200"
              >
                Return or replace items
              </button>
            )}
          </div>
        )}

        <div className="mt-5 flex gap-3 border-t border-slate-200 pt-4">
          <Link
            href="/orders"
            className="rounded border border-slate-300 bg-[#F0F2F2] px-4 py-1.5 text-xs font-bold text-[#0F1111] hover:bg-slate-200"
          >
            All Orders
          </Link>
          <Link
            href="/products"
            className="rounded bg-[#FFD814] px-4 py-1.5 text-xs font-bold text-[#0F1111] hover:bg-[#F7CA00]"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function OrderDetailPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-xs text-[#565959]">Loading order...</div>}>
      <OrderDetailContent />
    </Suspense>
  );
}
