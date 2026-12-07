'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { useStore } from '@/components/StoreProvider';
import { formatCurrency, formatDate, ORDER_STATUS_META } from '@/lib/format';
import type { Order } from '@/lib/types';

export default function OrdersPage() {
  const router = useRouter();
  const { user, authLoading, notify } = useStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [returningOrderId, setReturningOrderId] = useState<string | null>(null);
  const [returnReason, setReturnReason] = useState('Item damaged / mismatch');

  const fetchOrders = useCallback(async () => {
    try {
      const res = await fetch('/api/orders', { cache: 'no-store' });
      if (res.ok) {
        const data = (await res.json()) as { orders: Order[] };
        setOrders(data.orders);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/login?redirect=/orders');
      return;
    }
    if (!user) return;
    let active = true;
    fetch('/api/orders', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { orders: Order[] } | null) => {
        if (active && data) setOrders(data.orders);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authLoading, router, user]);

  const submitReturn = async (orderId: string) => {
    const res = await fetch(`/api/orders/${orderId}/return`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason: returnReason }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || 'Could not request return.', 'error');
      return;
    }
    notify('Return requested. Awaiting admin verification.', 'info');
    setReturningOrderId(null);
    await fetchOrders();
  };

  if (authLoading || !user) {
    return <div className="p-10 text-center text-sm text-[#565959]">Loading your orders...</div>;
  }

  return (
    <div className="mx-auto max-w-5xl px-2 py-5 sm:px-4">
      <div className="mb-4 flex items-center justify-between border-b border-slate-300 pb-3">
        <h1 className="text-2xl font-medium text-[#0F1111]">Your Orders</h1>
        <Link href="/products" className="text-xs font-semibold text-[#007185] hover:underline">
          Continue Shopping ›
        </Link>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="h-36 animate-pulse border border-slate-200 bg-white" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="border border-slate-200 bg-white p-10 text-center">
          <p className="text-base font-medium text-[#0F1111]">You have not placed any orders yet.</p>
          <Link
            href="/products"
            className="mt-4 inline-block rounded-full bg-[#FFD814] px-6 py-2 text-xs font-bold text-[#0F1111]"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const meta = ORDER_STATUS_META[order.status];
            const canReturn = ['accepted', 'shipped', 'delivered'].includes(order.status);

            return (
              <div key={order.id} className="border border-slate-300 bg-white">
                {/* Amazon-style gray order header bar */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-[#F0F2F2] px-4 py-3 text-xs text-[#565959]">
                  <div className="flex flex-wrap gap-6">
                    <div>
                      <span className="block text-[10px] uppercase">Order Placed</span>
                      <span className="font-medium text-[#0F1111]">{formatDate(order.createdAt)}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase">Total</span>
                      <span className="font-bold text-[#0F1111]">{formatCurrency(order.totalAmount)}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase">Payment</span>
                      <span className="font-medium uppercase text-[#0F1111]">
                        {order.paymentMethod} ({order.paymentStatus.replace('_', ' ')})
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="block text-[10px] uppercase">Order # {order.orderNumber}</span>
                    <Link
                      href={`/orders/${order.id}`}
                      className="font-semibold text-[#007185] hover:underline"
                    >
                      View order details
                    </Link>
                  </div>
                </div>

                <div className="p-4">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <span className={`rounded border px-2.5 py-0.5 text-xs font-bold ${meta.badgeClass}`}>
                      {meta.label}
                    </span>
                    {canReturn && returningOrderId !== order.id && (
                      <button
                        onClick={() => setReturningOrderId(order.id)}
                        className="rounded border border-slate-300 bg-[#F0F2F2] px-3 py-1 text-xs font-medium text-[#0F1111] hover:bg-slate-200"
                      >
                        Return Items
                      </button>
                    )}
                  </div>

                  <div className="space-y-3">
                    {order.items.map((item) => (
                      <div key={item.productId} className="flex items-center gap-4">
                        <Image
                          src={item.image}
                          alt={item.productName}
                          width={56}
                          height={56}
                          unoptimized
                          className="h-14 w-14 border border-slate-100 bg-white object-contain p-1"
                        />
                        <div className="flex-1">
                          <Link
                            href={`/products/${item.productId}`}
                            className="text-sm font-medium text-[#007185] hover:text-[#C7511F] hover:underline"
                          >
                            {item.productName}
                          </Link>
                          <p className="text-xs text-[#565959]">
                            Qty: {item.quantity} • {formatCurrency(item.price)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {returningOrderId === order.id && (
                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-3">
                      <input
                        value={returnReason}
                        onChange={(e) => setReturnReason(e.target.value)}
                        placeholder="Reason for return..."
                        className="flex-1 rounded border border-slate-300 px-3 py-1.5 text-xs outline-none focus:border-[#2874F0]"
                      />
                      <button
                        onClick={() => submitReturn(order.id)}
                        className="rounded bg-[#FFD814] px-3.5 py-1.5 text-xs font-bold text-[#0F1111] hover:bg-[#F7CA00]"
                      >
                        Submit Return Request
                      </button>
                      <button
                        onClick={() => setReturningOrderId(null)}
                        className="rounded border border-slate-300 px-3 py-1.5 text-xs text-[#565959]"
                      >
                        Cancel
                      </button>
                    </div>
                  )}

                  {order.returnReason && (
                    <p className="mt-3 text-xs text-[#565959]">
                      Return reason: <span className="font-semibold text-[#0F1111]">{order.returnReason}</span>
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
