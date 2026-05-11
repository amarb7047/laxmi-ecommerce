'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  FolderOpen,
  ShoppingCart,
  Users,
  MessageSquare,
  CreditCard,
  Tag,
  Percent,
  Store,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Menu,
} from 'lucide-react';
import { useState, createContext, useContext } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';

/* ---------- Context for sharing collapsed state with layout ---------- */

interface AdminSidebarContextValue {
  collapsed: boolean;
}

const AdminSidebarContext = createContext<AdminSidebarContextValue>({
  collapsed: false,
});

export function useAdminSidebar() {
  return useContext(AdminSidebarContext);
}

/* ---------- Nav items ---------- */

const navItems = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/products', label: 'Products', icon: Package },
  { href: '/admin/categories', label: 'Categories', icon: FolderOpen },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/crm', label: 'CRM', icon: MessageSquare },
  { href: '/admin/payments', label: 'Payments', icon: CreditCard },
  { href: '/admin/offers', label: 'Offers', icon: Tag },
  { href: '/admin/coupons', label: 'Coupons', icon: Percent },
];

/* ---------- Shared nav rendering ---------- */

function NavContent({
  pathname,
  collapsed,
  onNavigate,
}: {
  pathname: string;
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  return (
    <>
      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-2">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== '/admin' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-[var(--gold)] text-[var(--gold-foreground)]'
                  : 'text-muted-foreground hover:bg-accent hover:text-foreground'
              )}
            >
              <item.icon className="h-5 w-5 shrink-0" />
              {(!collapsed || onNavigate) && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border p-2">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
        >
          <Store className="h-5 w-5 shrink-0" />
          {(!collapsed || onNavigate) && <span>View Store</span>}
        </Link>
        <button
          onClick={() => {
            document.cookie =
              'token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT';
            window.location.href = '/admin/login';
          }}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors"
        >
          <LogOut className="h-5 w-5 shrink-0" />
          {(!collapsed || onNavigate) && <span>Logout</span>}
        </button>
      </div>
    </>
  );
}

/* ---------- Main component ---------- */

export default function AdminSidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <AdminSidebarContext.Provider value={{ collapsed }}>
      {/* ====== Mobile top bar (visible < md) ====== */}
      <header className="fixed top-0 left-0 right-0 z-50 flex h-16 items-center gap-2 border-b border-border bg-card px-4 md:hidden">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="h-9 w-9 shrink-0">
              <Menu className="h-5 w-5" />
              <span className="sr-only">Toggle navigation</span>
            </Button>
          </SheetTrigger>

          <SheetContent side="left" className="w-72 p-0">
            <SheetHeader className="border-b border-border px-4 py-4">
              <SheetTitle className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--gold)]">
                  <Store className="h-4 w-4 text-[var(--gold-foreground)]" />
                </div>
                <span className="text-lg font-bold">Laxmi Admin</span>
              </SheetTitle>
            </SheetHeader>

            <div className="flex h-[calc(100%-73px)] flex-col">
              <NavContent
                pathname={pathname}
                collapsed={false}
                onNavigate={() => setMobileOpen(false)}
              />
            </div>
          </SheetContent>
        </Sheet>

        <Link href="/admin" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--gold)]">
            <Store className="h-4 w-4 text-[var(--gold-foreground)]" />
          </div>
          <span className="text-lg font-bold">Laxmi Admin</span>
        </Link>
      </header>

      {/* ====== Desktop sidebar (visible >= md) ====== */}
      <aside
        className={cn(
          'fixed left-0 top-0 z-40 hidden h-screen flex-col border-r border-border bg-card transition-all duration-300 md:flex',
          collapsed ? 'w-16' : 'w-64'
        )}
      >
        {/* Brand header */}
        <div className="flex h-16 items-center justify-between border-b border-border px-4">
          {!collapsed && (
            <Link href="/admin" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--gold)]">
                <Store className="h-4 w-4 text-[var(--gold-foreground)]" />
              </div>
              <span className="text-lg font-bold">Laxmi Admin</span>
            </Link>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setCollapsed(!collapsed)}
            className={cn('h-8 w-8 shrink-0', collapsed && 'mx-auto')}
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </Button>
        </div>

        {/* Nav items */}
        <NavContent pathname={pathname} collapsed={collapsed} />
      </aside>
    </AdminSidebarContext.Provider>
  );
}
