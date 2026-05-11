import { cn } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';
import { type LucideIcon } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  className?: string;
}

export default function StatsCard({ title, value, icon: Icon, trend, className }: StatsCardProps) {
  return (
    <Card className={cn('relative overflow-hidden', className)}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold">{value}</p>
            {trend && (
              <p className="text-xs text-emerald-600 dark:text-emerald-400">{trend}</p>
            )}
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[var(--gold)]/10">
            <Icon className="h-6 w-6 text-[var(--gold)]" />
          </div>
        </div>
      </CardContent>
      <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-[var(--gold)] to-[var(--gold)]/30" />
    </Card>
  );
}
