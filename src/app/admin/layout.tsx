'use client';

import AdminSidebar, { useAdminSidebar } from '@/components/admin/sidebar';
import { cn } from '@/lib/utils';

function AdminMainContent({ children }: { children: React.ReactNode }) {
  const { collapsed } = useAdminSidebar();

  return (
    <main
      className={cn(
        'min-h-screen p-6 pt-20 transition-all duration-300 md:pt-6',
        collapsed ? 'md:ml-16' : 'md:ml-64'
      )}
    >
      {children}
    </main>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <AdminSidebar />
      <AdminMainContent>{children}</AdminMainContent>
    </div>
  );
}
