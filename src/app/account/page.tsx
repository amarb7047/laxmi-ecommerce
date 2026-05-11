'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/store/navbar';
import Footer from '@/components/store/footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Package, Heart, MapPin, User, Settings } from 'lucide-react';
import { useAuthStore } from '@/lib/store';

export default function AccountPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [profile, setProfile] = useState<{ _count: { orders: number; wishlistItems: number; addresses: number } } | null>(null);

  useEffect(() => {
    if (!user) { router.push('/login'); return; }
    fetch('/api/user/profile')
      .then((r) => r.json())
      .then((d) => setProfile(d.user || null))
      .catch(console.error);
  }, [user, router]);

  if (!user) return null;

  const quickLinks = [
    { href: '/account/orders', icon: Package, label: 'My Orders', desc: profile ? `${profile._count.orders} orders` : '...' },
    { href: '/account/wishlist', icon: Heart, label: 'Wishlist', desc: profile ? `${profile._count.wishlistItems} items` : '...' },
    { href: '/account/addresses', icon: MapPin, label: 'Addresses', desc: profile ? `${profile._count.addresses} saved` : '...' },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center gap-4 mb-8">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--gold)] text-[var(--gold-foreground)] text-2xl font-bold">
              {user.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div>
              <h1 className="text-2xl font-bold">{user.name}</h1>
              <p className="text-muted-foreground">{user.email}</p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3 mb-8">
            {quickLinks.map((link) => (
              <Link key={link.href} href={link.href}>
                <Card className="hover:border-[var(--gold)]/30 transition-colors cursor-pointer">
                  <CardContent className="p-6 flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[var(--gold)]/10">
                      <link.icon className="h-6 w-6 text-[var(--gold)]" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{link.label}</h3>
                      <p className="text-sm text-muted-foreground">{link.desc}</p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>

          {user.role === 'admin' && (
            <Link href="/admin">
              <Card className="hover:border-[var(--gold)]/30 transition-colors cursor-pointer border-dashed">
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[var(--gold)]/10">
                    <Settings className="h-6 w-6 text-[var(--gold)]" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Admin Panel</h3>
                    <p className="text-sm text-muted-foreground">Manage your store</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
