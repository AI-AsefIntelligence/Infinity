import { Card } from '@/components/ui/card';
import { Users, Eye, Activity, TrendingUp } from 'lucide-react';
import { useCrmStats, type Workspace } from '@/hooks/use-crm';
import { Skeleton } from '@/components/ui/skeleton';

interface Props { workspace: Workspace }

const CrmAnalytics = ({ workspace }: Props) => {
  const { data, isLoading } = useCrmStats(workspace);

  const stats = [
    { label: 'Contacts', value: data?.contacts ?? 0, icon: Users, accent: 'text-primary' },
    { label: 'Page views (30d)', value: data?.pageviews30d ?? 0, icon: Eye, accent: 'text-secondary' },
    { label: 'Sessions (30d)', value: data?.sessions30d ?? 0, icon: Activity, accent: 'text-accent' },
    { label: 'Conversion', value: '—', icon: TrendingUp, accent: 'text-muted-foreground' },
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-display font-bold">Analytics</h1>
        <p className="text-sm text-muted-foreground">Workspace performance overview</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(s => (
          <Card key={s.label} className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-wider text-muted-foreground">{s.label}</span>
              <s.icon className={`w-4 h-4 ${s.accent}`} />
            </div>
            <div className="text-3xl font-bold mt-2 tabular-nums">
              {isLoading ? <Skeleton className="h-8 w-16" /> : typeof s.value === 'number' ? s.value.toLocaleString() : s.value}
            </div>
          </Card>
        ))}
      </div>
      <Card className="p-6 mt-6">
        <p className="text-sm text-muted-foreground">
          Detailed charts (PV/UV time-series, top pages, funnel, retention) will be added in the next iteration.
          Page views are already being captured for every visit.
        </p>
      </Card>
    </div>
  );
};

export default CrmAnalytics;
