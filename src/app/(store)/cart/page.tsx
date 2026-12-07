'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useStore } from '@/components/StoreProvider';
import { formatCurrency } from '@/lib/format';

export default function CartPage() {
  const router = useRouter();
  const {
    cart,
    products,
    user,
    updateCartQty,
    removeFromCart,
    clearCart,
  } = useStore();

  const detailedItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const totalUnits = detailedItems.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = detailedItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const shippingFee = subtotal === 0 || subtotal >= 999 ? 0 : 79;
  const total = subtotal + shippingFee;

  const handleProceedToOrder = () => {
    if (!user) {
      router.push('/login?redirect=/checkout');
    } else {
      router.push('/checkout');
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-2 py-5 sm:px-4">
      {detailedItems.length === 0 ? (
        <div className="border border-slate-200 bg-white p-10">
          <h1 className="text-2xl font-medium text-[#0F1111]">Your NEXORA Cart is empty.</h1>
          <p className="mt-2 text-sm text-[#565959]">
            Check out today&apos;s deals or browse by category to add items to your cart.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/products"
              className="rounded-full border border-[#FCD200] bg-[#FFD814] px-6 py-2 text-sm font-medium text-[#0F1111] hover:bg-[#F7CA00]"
            >
              Shop Today&apos;s Deals
            </Link>
            {!user && (
              <Link
                href="/login?redirect=/cart"
                className="rounded-full border border-slate-300 bg-white px-6 py-2 text-sm font-medium text-[#0F1111] hover:bg-slate-50"
              >
                Sign in to your account
              </Link>
            )}
          </div>
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-12">
          {/* Left: Cart Items List */}
          <div className="border border-slate-200 bg-white p-5 lg:col-span-9">
            <div className="flex flex-wrap items-baseline justify-between border-b border-slate-200 pb-3">
              <h1 className="text-2xl font-medium text-[#0F1111]">Shopping Cart</h1>
              <div className="flex items-center gap-4">
                <button
                  onClick={clearCart}
                  className="text-xs font-medium text-[#007185] hover:text-[#C7511F] hover:underline"
                >
                  Deselect all items
                </button>
                <span className="hidden text-xs text-[#565959] sm:inline">Price</span>
              </div>
            </div>

            {!user && (
              <div className="mt-3 rounded border border-amber-300 bg-[#FFF8E6] px-4 py-2.5 text-xs text-[#0F1111]">
                Shopping as guest —{' '}
                <Link href="/login?redirect=/checkout" className="font-bold text-[#007185] hover:underline">
                  Sign in
                </Link>{' '}
                to sync your cart to your account and proceed to payment.
              </div>
            )}

            <div className="divide-y divide-slate-200">
              {detailedItems.map(({ product, quantity }) => (
                <div
                  key={product.id}
                  className="flex flex-col gap-4 py-5 sm:flex-row sm:items-start"
                >
                  <Link
                    href={`/products/${product.id}`}
                    className="flex h-32 w-32 shrink-0 items-center justify-center border border-slate-100 bg-white p-2"
                  >
                    <Image
                      src={product.image}
                      alt={product.name}
                      width={120}
                      height={120}
                      unoptimized
                      className="h-full w-full object-contain"
                    />
                  </Link>

                  <div className="flex-1">
                    <Link
                      href={`/products/${product.id}`}
                      className="text-base font-medium text-[#0F1111] hover:text-[#C7511F]"
                    >
                      {product.name}
                    </Link>
                    <p className="mt-0.5 text-xs font-medium text-[#007600]">
                      In stock ({product.stock} available)
                    </p>
                    <p className="mt-0.5 text-xs text-[#565959]">
                      Category: {product.categoryName} • Eligible for FREE Shipping
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                      <div className="inline-flex items-center rounded border border-slate-300 bg-[#F0F2F2]">
                        <button
                          onClick={() => updateCartQty(product.id, quantity - 1)}
                          className="px-2.5 py-1 font-bold text-[#0F1111] hover:bg-slate-200"
                        >
                          −
                        </button>
                        <span className="bg-white px-3 py-1 font-semibold text-[#0F1111]">
                          Qty: {quantity}
                        </span>
                        <button
                          onClick={() => updateCartQty(product.id, quantity + 1)}
                          disabled={quantity >= product.stock}
                          className="px-2.5 py-1 font-bold text-[#0F1111] hover:bg-slate-200 disabled:opacity-40"
                        >
                          +
                        </button>
                      </div>

                      <span className="text-slate-300">|</span>

                      <button
                        onClick={() => removeFromCart(product.id)}
                        className="font-medium text-[#007185] hover:text-[#C7511F] hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="text-lg font-bold text-[#0F1111]">
                      {formatCurrency(product.price * quantity)}
                    </p>
                    {quantity > 1 && (
                      <p className="text-xs text-[#565959]">
                        {formatCurrency(product.price)} each
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-200 pt-3 text-right text-base">
              Subtotal ({totalUnits} {totalUnits === 1 ? 'item' : 'items'}):{' '}
              <span className="font-bold text-[#0F1111]">{formatCurrency(subtotal)}</span>
            </div>
          </div>

          {/* Right: Amazon-style Checkout Box */}
          <div className="h-fit border border-slate-200 bg-white p-5 lg:col-span-3">
            {shippingFee === 0 ? (
              <p className="text-xs font-medium text-[#007600]">
                ✓ Your order qualifies for FREE Delivery.
              </p>
            ) : (
              <p className="text-xs text-[#565959]">
                Add {formatCurrency(999 - subtotal)} more for FREE Delivery.
              </p>
            )}

            <div className="mt-3 space-y-1.5 border-t border-slate-200 pt-3 text-sm">
              <div className="flex justify-between text-[#565959]">
                <span>Items ({totalUnits}):</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#565959]">
                <span>Delivery:</span>
                <span>{shippingFee === 0 ? 'FREE' : formatCurrency(shippingFee)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-lg font-bold text-[#0F1111]">
                <span>Order Total:</span>
                <span>{formatCurrency(total)}</span>
              </div>
            </div>

            <button
              onClick={handleProceedToOrder}
              className="mt-4 w-full rounded-full border border-[#FCD200] bg-[#FFD814] px-4 py-2.5 text-sm font-medium text-[#0F1111] hover:bg-[#F7CA00]"
            >
              {user ? 'Proceed to Buy' : 'Sign in & Proceed to Buy'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
