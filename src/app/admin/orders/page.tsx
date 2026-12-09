'use client';

import Image from 'next/image';
import { useCallback, useEffect, useState } from 'react';
import { useStore } from '@/components/StoreProvider';
import { formatCurrency, formatDate, ORDER_STATUS_META } from '@/lib/format';
import type { Order, OrderStatus } from '@/lib/types';

export default function AdminOrdersPage() {
  const { notify, refreshCatalog } = useStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<'all' | OrderStatus>('all');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/orders', { cache: 'no-store' });
      if (res.ok) {
        const data = (await res.json()) as { orders: Order[] };
        setOrders(data.orders);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleAction = async (
    orderId: string,
    action: 'accept' | 'reject' | 'ship' | 'deliver' | 'approve_return'
  ) => {
    setBusyId(orderId);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || 'Failed to update order.', 'error');
        return;
      }

      const msgMap: Record<typeof action, string> = {
        accept: 'Order accepted and added to Confirmed Revenue.',
        reject: 'Order rejected and stock restored.',
        ship: 'Order marked as Shipped.',
        deliver: 'Order marked as Delivered.',
        approve_return: 'Return processed: stock restored and net revenue updated.',
      };
      notify(msgMap[action], action === 'reject' || action === 'approve_return' ? 'info' : 'success');
      await Promise.all([loadOrders(), refreshCatalog()]);
    } finally {
      setBusyId(null);
    }
  };

  const visibleOrders =
    filter === 'all' ? orders : orders.filter((o) => o.status === filter);

  const confirmedRevenue = orders
    .filter((o) => ['accepted', 'shipped', 'delivered'].includes(o.status))
    .reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4 border border-slate-200 bg-white px-5 py-4">
        <div>
          <h1 className="text-xl font-bold text-[#0F1111]">Manage Orders &amp; Returns</h1>
          <p className="text-xs text-[#565959]">
            Accept pending orders to count toward revenue, dispatch shipments, or process returns to restock inventory.
          </p>
        </div>

        <div className="border border-slate-200 bg-[#F7F8FA] px-4 py-2 text-right">
          <p className="text-[10px] font-bold uppercase text-[#565959]">Confirmed Revenue</p>
          <p className="text-lg font-bold text-[#007600]">{formatCurrency(confirmedRevenue)}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border border-slate-200 bg-white px-4 py-2.5">
        {(
          [
            { id: 'all', label: `All (${orders.length})` },
            { id: 'pending', label: `Pending (${orders.filter((o) => o.status === 'pending').length})` },
            { id: 'accepted', label: `Accepted (${orders.filter((o) => o.status === 'accepted').length})` },
            { id: 'shipped', label: `Shipped (${orders.filter((o) => o.status === 'shipped').length})` },
            { id: 'delivered', label: `Delivered (${orders.filter((o) => o.status === 'delivered').length})` },
            {
              id: 'return_requested',
              label: `Return Req (${orders.filter((o) => o.status === 'return_requested').length})`,
            },
            { id: 'returned', label: `Returned (${orders.filter((o) => o.status === 'returned').length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id)}
            className={`rounded px-3 py-1 text-xs font-bold ${
              filter === tab.id
                ? 'bg-[#232F3E] text-white'
                : 'bg-[#F0F2F2] text-[#0F1111] hover:bg-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 animate-pulse border border-slate-200 bg-white" />
          ))}
        </div>
      ) : visibleOrders.length === 0 ? (
        <div className="border border-slate-200 bg-white p-10 text-center text-sm text-[#565959]">
          No orders in this filter.
        </div>
      ) : (
        <div className="space-y-3">
          {visibleOrders.map((order) => {
            const meta = ORDER_STATUS_META[order.status];
            const isBusy = busyId === order.id;

            return (
              <div key={order.id} className="border border-slate-300 bg-white">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-[#F0F2F2] px-4 py-2.5 text-xs">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-bold text-[#0F1111]">{order.orderNumber}</span>
                    <span className={`rounded border px-2 py-0.5 text-[11px] font-bold ${meta.badgeClass}`}>
                      {meta.label}
                    </span>
                    <span className="text-[#565959]">
                      {order.customerName} ({order.customerEmail}) • {formatDate(order.createdAt)}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="uppercase text-[#565959]">
                      {order.paymentMethod} ({order.paymentStatus.replace('_', ' ')})
                    </span>
                    <span className="text-sm font-bold text-[#0F1111]">
                      {formatCurrency(order.totalAmount)}
                    </span>
                  </div>
                </div>

                <div className="p-4">
                  <div className="flex flex-wrap gap-3">
                    {order.items.map((item) => (
                      <div
                        key={item.productId}
                        className="flex items-center gap-2.5 border border-slate-200 bg-[#FAFAFA] px-3 py-2 text-xs"
                      >
                        <Image
                          src={item.image}
                          alt={item.productName}
                          width={32}
                          height={32}
                          unoptimized
                          className="h-8 w-8 object-contain"
                        />
                        <div>
                          <p className="font-semibold text-[#0F1111]">{item.productName}</p>
                          <p className="text-[#565959]">
                            Qty: {item.quantity} × {formatCurrency(item.price)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {order.returnReason && (
                    <p className="mt-3 rounded border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs text-orange-900">
                      Return Reason: <strong>{order.returnReason}</strong>
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                    {order.status === 'pending' && (
                      <>
                        <button
                          disabled={isBusy}
                          onClick={() => handleAction(order.id, 'accept')}
                          className="rounded border border-[#FCD200] bg-[#FFD814] px-4 py-1.5 text-xs font-bold text-[#0F1111] hover:bg-[#F7CA00] disabled:opacity-50"
                        >
                          Accept Order (+Revenue)
                        </button>
                        <button
                          disabled={isBusy}
                          onClick={() => handleAction(order.id, 'reject')}
                          className="rounded border border-slate-300 bg-[#F0F2F2] px-3.5 py-1.5 text-xs font-bold text-[#B12704] hover:bg-slate-200 disabled:opacity-50"
                        >
                          Reject &amp; Restore Stock
                        </button>
                      </>
                    )}

                    {order.status === 'accepted' && (
                      <button
                        disabled={isBusy}
                        onClick={() => handleAction(order.id, 'ship')}
                        className="rounded bg-[#2874F0] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#1e60d5] disabled:opacity-50"
                      >
                        Mark Shipped
                      </button>
                    )}

                    {order.status === 'shipped' && (
                      <button
                        disabled={isBusy}
                        onClick={() => handleAction(order.id, 'deliver')}
                        className="rounded bg-[#007600] px-4 py-1.5 text-xs font-bold text-white hover:bg-green-800 disabled:opacity-50"
                      >
                        Mark Delivered
                      </button>
                    )}

                    {order.status === 'return_requested' && (
                      <button
                        disabled={isBusy}
                        onClick={() => handleAction(order.id, 'approve_return')}
                        className="rounded bg-[#2874F0] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#1e60d5] disabled:opacity-50"
                      >
                        Approve Return &amp; Restore Stock
                      </button>
                    )}

                    {['accepted', 'shipped', 'delivered'].includes(order.status) && (
                      <button
                        disabled={isBusy}
                        onClick={() => handleAction(order.id, 'approve_return')}
                        className="rounded border border-slate-300 bg-[#F0F2F2] px-3.5 py-1.5 text-xs font-semibold text-[#0F1111] hover:bg-slate-200 disabled:opacity-50"
                      >
                        Process Return &amp; Restock
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
