'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useStore } from '@/components/StoreProvider';
import { formatCurrency } from '@/lib/format';
import type { PaymentMethod } from '@/lib/types';

export default function CheckoutPage() {
  const router = useRouter();
  const { user, authLoading, cart, products, refreshCart, refreshCatalog, notify } =
    useStore();

  const [fullNameInput, setFullNameInput] = useState<string | null>(null);
  const [phone, setPhone] = useState('9876543210');
  const [street, setStreet] = useState('42 MG Road, Indiranagar');
  const [city, setCity] = useState('Bengaluru');
  const [state, setState] = useState('Karnataka');
  const [postalCode, setPostalCode] = useState('560038');

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [upiId, setUpiId] = useState('user@okaxis');
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [cardExpiry, setCardExpiry] = useState('08/29');
  const [cardCvv, setCardCvv] = useState('424');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const fullName = fullNameInput ?? user?.name ?? '';

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/login?redirect=/checkout');
    }
  }, [authLoading, router, user]);

  const detailedItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const subtotal = detailedItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const shippingFee = subtotal === 0 || subtotal >= 999 ? 0 : 79;
  const total = subtotal + shippingFee;

  if (authLoading || !user) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center text-sm text-[#565959]">
        Loading checkout...
      </div>
    );
  }

  if (detailedItems.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 text-center">
        <div className="border border-slate-200 bg-white p-8">
          <h1 className="text-xl font-bold text-[#0F1111]">Your Cart is Empty</h1>
          <p className="mt-1 text-sm text-[#565959]">Add items to proceed to checkout.</p>
          <Link
            href="/products"
            className="mt-4 inline-block rounded-full bg-[#FFD814] px-6 py-2 text-sm font-medium text-[#0F1111] hover:bg-[#F7CA00]"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (paymentMethod === 'upi' && !upiId.includes('@')) {
      setError('Enter a valid UPI ID (e.g. name@okaxis).');
      return;
    }
    if (paymentMethod === 'card' && (cardNumber.trim().length < 12 || cardCvv.trim().length < 3)) {
      setError('Enter valid card payment details.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentMethod,
          shippingAddress: {
            fullName,
            phone,
            street,
            city,
            state,
            postalCode,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not place order.');
        return;
      }

      await Promise.all([refreshCart(), refreshCatalog()]);
      notify('Order placed successfully!');
      router.push(`/orders/${data.order.id}?placed=1`);
    } catch {
      setError('Network error while placing order.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-2 py-5 sm:px-4">
      <div className="mb-4 border-b border-slate-300 pb-3">
        <h1 className="text-2xl font-medium text-[#0F1111]">
          Checkout ({detailedItems.reduce((s, i) => s + i.quantity, 0)} items)
        </h1>
      </div>

      <form onSubmit={handlePlaceOrder} className="grid gap-4 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          {/* 1. Delivery Address */}
          <div className="border border-slate-200 bg-white p-5">
            <h2 className="border-b border-slate-200 pb-2 text-base font-bold text-[#0F1111]">
              1. Delivery Address
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-bold text-[#0F1111]">Full name</label>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullNameInput(e.target.value)}
                  className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#2874F0]"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-[#0F1111]">Mobile number</label>
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#2874F0]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-[#0F1111]">Flat, House no., Building, Street</label>
                <input
                  required
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#2874F0]"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-[#0F1111]">Town/City</label>
                <input
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#2874F0]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-[#0F1111]">State</label>
                  <input
                    required
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#2874F0]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-[#0F1111]">Pincode</label>
                  <input
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    className="mt-1 w-full rounded border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#2874F0]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 2. Payment Method */}
          <div className="border border-slate-200 bg-white p-5">
            <h2 className="border-b border-slate-200 pb-2 text-base font-bold text-[#0F1111]">
              2. Payment Method
            </h2>

            <div className="mt-4 space-y-2.5">
              <label
                className={`block cursor-pointer rounded border p-3.5 ${
                  paymentMethod === 'upi'
                    ? 'border-[#E77600] bg-[#FCF5EE]'
                    : 'border-slate-200'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <input
                    type="radio"
                    name="pay"
                    checked={paymentMethod === 'upi'}
                    onChange={() => setPaymentMethod('upi')}
                  />
                  <span className="text-sm font-bold text-[#0F1111]">
                    UPI (GPay, PhonePe, Paytm)
                  </span>
                </div>
                {paymentMethod === 'upi' && (
                  <div className="mt-3 pl-6">
                    <label className="text-xs font-semibold text-[#565959]">Please enter your UPI ID</label>
                    <input
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="yourname@okaxis"
                      className="mt-1 w-full max-w-xs rounded border border-slate-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-[#2874F0]"
                    />
                  </div>
                )}
              </label>

              <label
                className={`block cursor-pointer rounded border p-3.5 ${
                  paymentMethod === 'card'
                    ? 'border-[#E77600] bg-[#FCF5EE]'
                    : 'border-slate-200'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <input
                    type="radio"
                    name="pay"
                    checked={paymentMethod === 'card'}
                    onChange={() => setPaymentMethod('card')}
                  />
                  <span className="text-sm font-bold text-[#0F1111]">
                    Credit or Debit Card
                  </span>
                </div>
                {paymentMethod === 'card' && (
                  <div className="mt-3 grid max-w-md gap-2.5 pl-6 sm:grid-cols-3">
                    <div className="sm:col-span-3">
                      <input
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        placeholder="Card Number"
                        className="w-full rounded border border-slate-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-[#2874F0]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <input
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        placeholder="MM/YY"
                        className="w-full rounded border border-slate-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-[#2874F0]"
                      />
                    </div>
                    <div>
                      <input
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        placeholder="CVV"
                        className="w-full rounded border border-slate-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-[#2874F0]"
                      />
                    </div>
                  </div>
                )}
              </label>

              <label
                className={`block cursor-pointer rounded border p-3.5 ${
                  paymentMethod === 'cod'
                    ? 'border-[#E77600] bg-[#FCF5EE]'
                    : 'border-slate-200'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <input
                    type="radio"
                    name="pay"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                  />
                  <span className="text-sm font-bold text-[#0F1111]">
                    Cash on Delivery / Pay on Delivery
                  </span>
                </div>
              </label>
            </div>
          </div>

          {error && (
            <div className="border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-bold text-[#B12704]">
              {error}
            </div>
          )}
        </div>

        {/* Right: Place Order Summary Box */}
        <div className="h-fit border border-slate-300 bg-white p-5 lg:col-span-4">
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full border border-[#FCD200] bg-[#FFD814] px-4 py-2.5 text-sm font-medium text-[#0F1111] hover:bg-[#F7CA00] disabled:opacity-60"
          >
            {submitting
              ? 'Placing your order...'
              : paymentMethod === 'cod'
                ? 'Place your order'
                : `Pay ${formatCurrency(total)} & Place Order`}
          </button>

          <p className="mt-2 text-center text-[11px] text-[#565959]">
            By placing your order, you agree to NEXORA&apos;s privacy notice and conditions of use.
          </p>

          <div className="mt-4 border-t border-slate-200 pt-3">
            <h3 className="text-sm font-bold text-[#0F1111]">Order Summary</h3>
            <div className="mt-2 space-y-1.5 text-xs text-[#565959]">
              {detailedItems.map(({ product, quantity }) => (
                <div key={product.id} className="flex justify-between">
                  <span className="truncate pr-2">
                    {product.name} (×{quantity})
                  </span>
                  <span className="shrink-0 font-medium text-[#0F1111]">
                    {formatCurrency(product.price * quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-3 space-y-1.5 border-t border-slate-200 pt-3 text-xs">
              <div className="flex justify-between text-[#565959]">
                <span>Items:</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#565959]">
                <span>Delivery:</span>
                <span>{shippingFee === 0 ? 'FREE' : formatCurrency(shippingFee)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-[#B12704]">
                <span>Order Total:</span>
                <span>{formatCurrency(total)}</span>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
