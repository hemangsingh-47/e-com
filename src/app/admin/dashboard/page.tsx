'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { useStore } from '@/components/StoreProvider';
import { formatCurrency, formatDate, ORDER_STATUS_META } from '@/lib/format';
import type { Order, OrderStatus, Product, StockLog } from '@/lib/types';

interface AdminAnalyticsData {
  confirmedRevenue: number;
  grossAcceptedRevenue: number;
  returnedValue: number;
  pendingOrderValue: number;
  averageOrderValue: number;
  totalOrders: number;
  acceptedOrdersCount: number;
  statusCounts: Record<OrderStatus, number>;
  customerCount: number;
  totalProducts: number;
  totalStockUnits: number;
  lowStockProducts: Product[];
  outOfStockProducts: Product[];
  categoryAnalytics: {
    categoryName: string;
    revenue: number;
    unitsSold: number;
    orders: number;
  }[];
  dailyRevenue: {
    dateKey: string;
    label: string;
    revenue: number;
    orders: number;
  }[];
  topProducts: Product[];
  recentStockLogs: StockLog[];
  recentOrders: Order[];
}

export default function AdminDashboardPage() {
  const { notify, refreshCatalog } = useStore();
  const [data, setData] = useState<AdminAnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/analytics', { cache: 'no-store' });
      if (res.ok) {
        const json = (await res.json()) as AdminAnalyticsData;
        setData(json);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const handleQuickOrderAction = async (
    orderId: string,
    action: 'accept' | 'reject' | 'approve_return'
  ) => {
    setBusyId(orderId);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify(json.error || 'Action failed.', 'error');
        return;
      }
      if (action === 'accept') {
        notify('Order accepted and added to Confirmed Revenue.');
      } else if (action === 'approve_return') {
        notify('Return approved: stock restored and net revenue adjusted.', 'info');
      } else {
        notify('Order rejected and stock restored.', 'info');
      }
      await Promise.all([loadAnalytics(), refreshCatalog()]);
    } finally {
      setBusyId(null);
    }
  };

  if (loading || !data) {
    return (
      <div className="space-y-4">
        <div className="h-10 w-64 animate-pulse bg-white" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 animate-pulse border border-slate-200 bg-white" />
          ))}
        </div>
      </div>
    );
  }

  const maxDailyRev = Math.max(1, ...data.dailyRevenue.map((d) => d.revenue));
  const maxCatRev = Math.max(1, ...data.categoryAnalytics.map((c) => c.revenue));
  const pendingOrders = data.recentOrders.filter(
    (o) => o.status === 'pending' || o.status === 'return_requested'
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 border border-slate-200 bg-white px-5 py-4">
        <div>
          <h1 className="text-xl font-bold text-[#0F1111]">
            Business Overview &amp; Analytics
          </h1>
          <p className="text-xs text-[#565959]">
            Live store revenue, order approvals, category sales, and inventory audit logs.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/orders"
            className="rounded bg-[#2874F0] px-4 py-2 text-xs font-bold text-white hover:bg-[#1e60d5]"
          >
            Manage Orders ({data.statusCounts.pending} Pending)
          </Link>
          <Link
            href="/admin/products"
            className="rounded border border-slate-300 bg-[#F0F2F2] px-4 py-2 text-xs font-bold text-[#0F1111] hover:bg-slate-200"
          >
            Manage Inventory
          </Link>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="border border-slate-200 border-t-4 border-t-[#007600] bg-white p-4">
          <p className="text-xs font-bold uppercase text-[#565959]">Confirmed Net Revenue</p>
          <p className="mt-1.5 text-2xl font-bold text-[#0F1111]">
            {formatCurrency(data.confirmedRevenue)}
          </p>
          <p className="mt-1.5 text-xs text-[#565959]">
            Gross: {formatCurrency(data.grossAcceptedRevenue)} • Returns:{' '}
            <span className="font-semibold text-[#B12704]">
              -{formatCurrency(data.returnedValue)}
            </span>
          </p>
        </div>

        <div className="border border-slate-200 border-t-4 border-t-[#FF9900] bg-white p-4">
          <p className="text-xs font-bold uppercase text-[#565959]">Pending Order Value</p>
          <p className="mt-1.5 text-2xl font-bold text-[#0F1111]">
            {formatCurrency(data.pendingOrderValue)}
          </p>
          <p className="mt-1.5 text-xs text-[#565959]">
            <strong>{data.statusCounts.pending}</strong> order(s) awaiting acceptance
          </p>
        </div>

        <div className="border border-slate-200 border-t-4 border-t-[#2874F0] bg-white p-4">
          <p className="text-xs font-bold uppercase text-[#565959]">Orders &amp; Average Value</p>
          <p className="mt-1.5 text-2xl font-bold text-[#0F1111]">{data.totalOrders}</p>
          <p className="mt-1.5 text-xs text-[#565959]">
            Accepted: {data.acceptedOrdersCount} • AOV: {formatCurrency(data.averageOrderValue)}
          </p>
        </div>

        <div className="border border-slate-200 border-t-4 border-t-[#232F3E] bg-white p-4">
          <p className="text-xs font-bold uppercase text-[#565959]">Inventory Health</p>
          <p className="mt-1.5 text-2xl font-bold text-[#0F1111]">
            {data.totalStockUnits} <span className="text-sm font-normal text-[#565959]">units</span>
          </p>
          <p className="mt-1.5 text-xs text-[#565959]">
            {data.totalProducts} SKUs •{' '}
            <span className="font-semibold text-[#B12704]">
              {data.lowStockProducts.length} low / {data.outOfStockProducts.length} out
            </span>
          </p>
        </div>
      </div>

      {/* Action Queue */}
      {pendingOrders.length > 0 && (
        <div className="border border-amber-300 bg-[#FFFDF7] p-4">
          <div className="flex items-center justify-between border-b border-amber-200 pb-2.5">
            <h2 className="text-sm font-bold text-[#0F1111]">
              Pending Approvals &amp; Return Requests
            </h2>
            <Link href="/admin/orders" className="text-xs font-bold text-[#2874F0] hover:underline">
              View all orders ›
            </Link>
          </div>
          <div className="mt-3 space-y-2.5">
            {pendingOrders.map((order) => (
              <div
                key={order.id}
                className="flex flex-wrap items-center justify-between gap-3 border border-slate-200 bg-white px-4 py-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-[#0F1111]">{order.orderNumber}</span>
                    <span
                      className={`rounded border px-2 py-0.5 text-[11px] font-bold ${
                        ORDER_STATUS_META[order.status].badgeClass
                      }`}
                    >
                      {ORDER_STATUS_META[order.status].label}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[#565959]">
                    {order.customerName} ({order.customerEmail}) • {order.items.length} item(s) •{' '}
                    <strong className="text-[#0F1111]">{formatCurrency(order.totalAmount)}</strong>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {order.status === 'pending' && (
                    <>
                      <button
                        disabled={busyId === order.id}
                        onClick={() => handleQuickOrderAction(order.id, 'accept')}
                        className="rounded border border-[#FCD200] bg-[#FFD814] px-3 py-1.5 text-xs font-bold text-[#0F1111] hover:bg-[#F7CA00] disabled:opacity-50"
                      >
                        Accept Order (+Revenue)
                      </button>
                      <button
                        disabled={busyId === order.id}
                        onClick={() => handleQuickOrderAction(order.id, 'reject')}
                        className="rounded border border-slate-300 bg-[#F0F2F2] px-3 py-1.5 text-xs font-semibold text-[#B12704] hover:bg-slate-200 disabled:opacity-50"
                      >
                        Reject
                      </button>
                    </>
                  )}
                  {order.status === 'return_requested' && (
                    <button
                      disabled={busyId === order.id}
                      onClick={() => handleQuickOrderAction(order.id, 'approve_return')}
                      className="rounded bg-[#2874F0] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1e60d5] disabled:opacity-50"
                    >
                      Approve Return &amp; Restock
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="border border-slate-200 bg-white p-5">
          <h2 className="border-b border-slate-200 pb-2 text-sm font-bold text-[#0F1111]">
            7-Day Confirmed Revenue
          </h2>
          <div className="mt-5 flex h-48 items-end gap-3">
            {data.dailyRevenue.map((day) => {
              const heightPct =
                day.revenue > 0 ? Math.max(10, Math.round((day.revenue / maxDailyRev) * 100)) : 4;
              return (
                <div key={day.dateKey} className="flex flex-1 flex-col items-center gap-1.5">
                  <span className="text-[10px] font-bold text-[#565959]">
                    {day.revenue > 0 ? formatCurrency(day.revenue) : '₹0'}
                  </span>
                  <div className="flex h-36 w-full items-end">
                    <div
                      className={`w-full ${day.revenue > 0 ? 'bg-[#2874F0]' : 'bg-slate-200'}`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-[11px] text-[#565959]">{day.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="border border-slate-200 bg-white p-5">
          <h2 className="border-b border-slate-200 pb-2 text-sm font-bold text-[#0F1111]">
            Sales by Category
          </h2>
          <div className="mt-4 space-y-3.5">
            {data.categoryAnalytics.map((cat) => {
              const widthPct =
                cat.revenue > 0 ? Math.max(4, Math.round((cat.revenue / maxCatRev) * 100)) : 0;
              return (
                <div key={cat.categoryName}>
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-[#0F1111]">{cat.categoryName}</span>
                    <span className="text-[#565959]">
                      {formatCurrency(cat.revenue)} ({cat.unitsSold} units)
                    </span>
                  </div>
                  <div className="mt-1 h-2.5 w-full bg-slate-100">
                    <div className="h-full bg-[#FF9900]" style={{ width: `${widthPct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Status Breakdown & Top Products */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="border border-slate-200 bg-white p-5">
          <h2 className="border-b border-slate-200 pb-2 text-sm font-bold text-[#0F1111]">
            Order Status Summary
          </h2>
          <div className="mt-3 divide-y divide-slate-100 text-xs">
            {(Object.keys(data.statusCounts) as OrderStatus[]).map((status) => (
              <div key={status} className="flex items-center justify-between py-2">
                <span className="text-[#565959]">{ORDER_STATUS_META[status].label}</span>
                <span className="font-bold text-[#0F1111]">{data.statusCounts[status]}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="border border-slate-200 bg-white p-5 lg:col-span-2">
          <h2 className="border-b border-slate-200 pb-2 text-sm font-bold text-[#0F1111]">
            Top Selling Products
          </h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[#565959]">
                  <th className="pb-2 font-bold">Product</th>
                  <th className="pb-2 font-bold">Category</th>
                  <th className="pb-2 font-bold">Price</th>
                  <th className="pb-2 font-bold">Units Sold</th>
                  <th className="pb-2 font-bold">Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.topProducts.map((p) => (
                  <tr key={p.id}>
                    <td className="py-2 font-semibold text-[#0F1111]">{p.name}</td>
                    <td className="py-2 text-[#565959]">{p.categoryName}</td>
                    <td className="py-2 font-semibold text-[#0F1111]">{formatCurrency(p.price)}</td>
                    <td className="py-2 font-bold text-[#2874F0]">{p.soldCount}</td>
                    <td className="py-2 font-bold text-[#0F1111]">{p.stock}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Stock Movement Audit Log */}
      <div className="border border-slate-200 bg-white p-5">
        <h2 className="border-b border-slate-200 pb-2 text-sm font-bold text-[#0F1111]">
          Stock Movement History (Orders, Returns &amp; Restocks)
        </h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[#565959]">
                <th className="pb-2 font-bold">Product</th>
                <th className="pb-2 font-bold">Change</th>
                <th className="pb-2 font-bold">Before → After</th>
                <th className="pb-2 font-bold">Reason</th>
                <th className="pb-2 font-bold">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.recentStockLogs.map((log) => (
                <tr key={log.id}>
                  <td className="py-2 font-semibold text-[#0F1111]">{log.productName}</td>
                  <td className="py-2 font-bold">
                    <span className={log.change >= 0 ? 'text-[#007600]' : 'text-[#B12704]'}>
                      {log.change >= 0 ? `+${log.change}` : log.change}
                    </span>
                  </td>
                  <td className="py-2 text-[#565959]">
                    {log.previousStock} → <strong className="text-[#0F1111]">{log.newStock}</strong>
                  </td>
                  <td className="py-2 text-[#0F1111]">{log.reason}</td>
                  <td className="py-2 text-[#565959]">{formatDate(log.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
