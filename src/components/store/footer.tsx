import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="border-t border-border bg-card mt-auto">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <h3 className="text-xl font-bold">
              <span className="gold-text">Laxmi</span> Ecommerce
            </h3>
            <p className="text-sm text-muted-foreground">
              Your premium shopping destination. Quality products, exceptional service, and
              unbeatable prices.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold uppercase tracking-wider">Quick Links</h4>
            <ul className="space-y-2">
              <li><Link href="/products" className="text-sm text-muted-foreground hover:text-[var(--gold)] transition-colors">All Products</Link></li>
              <li><Link href="/products?featured=true" className="text-sm text-muted-foreground hover:text-[var(--gold)] transition-colors">Featured</Link></li>
              <li><Link href="/products?category=electronics" className="text-sm text-muted-foreground hover:text-[var(--gold)] transition-colors">Electronics</Link></li>
              <li><Link href="/products?category=fashion" className="text-sm text-muted-foreground hover:text-[var(--gold)] transition-colors">Fashion</Link></li>
            </ul>
          </div>

          {/* Customer Service */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold uppercase tracking-wider">Customer Service</h4>
            <ul className="space-y-2">
              <li><Link href="/account/orders" className="text-sm text-muted-foreground hover:text-[var(--gold)] transition-colors">Track Order</Link></li>
              <li><Link href="/account" className="text-sm text-muted-foreground hover:text-[var(--gold)] transition-colors">My Account</Link></li>
              <li><span className="text-sm text-muted-foreground">Returns & Refunds</span></li>
              <li><span className="text-sm text-muted-foreground">Shipping Policy</span></li>
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold uppercase tracking-wider">Contact Us</h4>
            <ul className="space-y-2">
              <li className="text-sm text-muted-foreground">support@laxmiecommerce.com</li>
              <li className="text-sm text-muted-foreground">+91 98765 43210</li>
              <li className="text-sm text-muted-foreground">Mon-Sat: 9AM - 8PM IST</li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-border pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Laxmi Ecommerce. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">Privacy Policy</span>
            <span className="text-sm text-muted-foreground">Terms of Service</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
