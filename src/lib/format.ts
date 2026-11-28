import type { OrderStatus } from './types';

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso));
}

export function formatShortDate(iso: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
  }).format(new Date(iso));
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string; description: string }
> = {
  pending: {
    label: 'Pending Approval',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
    description: 'Order placed and awaiting admin acceptance.',
  },
  accepted: {
    label: 'Accepted',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    description: 'Accepted by admin and added to confirmed revenue.',
  },
  shipped: {
    label: 'Shipped',
    badgeClass: 'bg-blue-100 text-blue-800 border-blue-200',
    description: 'Dispatched and on the way to your address.',
  },
  delivered: {
    label: 'Delivered',
    badgeClass: 'bg-teal-100 text-teal-800 border-teal-200',
    description: 'Delivered successfully.',
  },
  rejected: {
    label: 'Rejected',
    badgeClass: 'bg-rose-100 text-rose-800 border-rose-200',
    description: 'Order declined by admin; stock restored.',
  },
  return_requested: {
    label: 'Return Requested',
    badgeClass: 'bg-orange-100 text-orange-800 border-orange-200',
    description: 'Customer requested a return; awaiting admin review.',
  },
  returned: {
    label: 'Returned',
    badgeClass: 'bg-purple-100 text-purple-800 border-purple-200',
    description: 'Return approved; refund issued and stock restored.',
  },
};

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}
