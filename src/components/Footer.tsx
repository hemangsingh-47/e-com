import Link from 'next/link';

export function Footer() {
  return (
    <footer className="mt-12 text-white">
      <a
        href="#top"
        className="block bg-[#37475A] py-3 text-center text-xs font-semibold text-white hover:bg-[#485769]"
      >
        Back to top
      </a>

      <div className="bg-[#232F3E]">
        <div className="mx-auto grid max-w-6xl gap-8 px-6 py-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <h3 className="text-sm font-bold text-white">Get to Know Us</h3>
            <ul className="mt-3 space-y-2 text-xs text-slate-300">
              <li><Link href="/" className="hover:underline">About NEXORA</Link></li>
              <li><Link href="/products" className="hover:underline">Marketplace Catalog</Link></li>
              <li><Link href="/categories/electronics" className="hover:underline">Electronics Store</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-white">Shop by Category</h3>
            <ul className="mt-3 space-y-2 text-xs text-slate-300">
              <li><Link href="/categories/electronics" className="hover:underline">Electronics</Link></li>
              <li><Link href="/categories/fashion" className="hover:underline">Fashion</Link></li>
              <li><Link href="/categories/home-living" className="hover:underline">Home &amp; Living</Link></li>
              <li><Link href="/categories/accessories" className="hover:underline">Accessories</Link></li>
              <li><Link href="/categories/fitness" className="hover:underline">Fitness &amp; Gear</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-white">Your Account</h3>
            <ul className="mt-3 space-y-2 text-xs text-slate-300">
              <li><Link href="/cart" className="hover:underline">Shopping Cart</Link></li>
              <li><Link href="/orders" className="hover:underline">Track Orders</Link></li>
              <li><Link href="/orders" className="hover:underline">Returns &amp; Refunds</Link></li>
              <li><Link href="/login" className="hover:underline">Sign In</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-white">Seller &amp; Operations</h3>
            <ul className="mt-3 space-y-2 text-xs text-slate-300">
              <li><Link href="/admin/dashboard" className="hover:underline">Seller Central / Admin</Link></li>
              <li><Link href="/admin/orders" className="hover:underline">Manage Orders</Link></li>
              <li><Link href="/admin/products" className="hover:underline">Manage Inventory</Link></li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-700 bg-[#131921] py-5 text-center text-xs text-slate-400">
        <span className="font-bold text-white">NEXORA.in</span> • Conditions of Use &amp; Sale • Privacy Notice • © {new Date().getFullYear()} NEXORA
      </div>
    </footer>
  );
}
