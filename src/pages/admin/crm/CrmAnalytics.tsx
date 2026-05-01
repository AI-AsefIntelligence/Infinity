import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AnalyticsFilters from '@/components/admin/AnalyticsFilters';
import { TrafficPanel, FunnelPanel, RevenuePanel, EngagementPanel } from '@/components/admin/AnalyticsPanels';
import { PRESETS, type DateRange } from '@/hooks/use-analytics';
import { useCrmStats, type Workspace } from '@/hooks/use-crm';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Users, Eye, Activity } from 'lucide-react';

interface Props { workspace: Workspace }

const CrmAnalytics = ({ workspace }: Props) => {
  const [range, setRange] = useState<DateRange>(PRESETS['7d']());
  const stats = useCrmStats(workspace);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold capitalize">{workspace} Analytics</h1>
          <p className="text-sm text-muted-foreground">Workspace performance & customer engagement</p>
        </div>
        <AnalyticsFilters range={range} onRangeChange={setRange} workspace={workspace} showWorkspaceFilter={false} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs uppercase tracking-wider text-muted-foreground">All-time contacts</span>
            <Users className="w-4 h-4 text-primary" />
          </div>
          <div className="text-3xl font-bold tabular-nums">
            {stats.isLoading ? <Skeleton className="h-8 w-16" /> : (stats.data?.contacts ?? 0).toLocaleString()}
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs uppercase tracking-wider text-muted-foreground">Page views (30d)</span>
            <Eye className="w-4 h-4 text-secondary" />
          </div>
          <div className="text-3xl font-bold tabular-nums">
            {stats.isLoading ? <Skeleton className="h-8 w-16" /> : (stats.data?.pageviews30d ?? 0).toLocaleString()}
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs uppercase tracking-wider text-muted-foreground">Sessions (30d)</span>
            <Activity className="w-4 h-4 text-accent" />
          </div>
          <div className="text-3xl font-bold tabular-nums">
            {stats.isLoading ? <Skeleton className="h-8 w-16" /> : (stats.data?.sessions30d ?? 0).toLocaleString()}
          </div>
        </Card>
      </div>

      <Tabs defaultValue="traffic" className="w-full">
        <TabsList>
          <TabsTrigger value="traffic">Traffic</TabsTrigger>
          <TabsTrigger value="funnel">Conversion</TabsTrigger>
          <TabsTrigger value="revenue">Revenue</TabsTrigger>
          <TabsTrigger value="engagement">Engagement</TabsTrigger>
        </TabsList>

        <TabsContent value="traffic" className="mt-6">
          <TrafficPanel range={range} workspace={workspace} />
        </TabsContent>
        <TabsContent value="funnel" className="mt-6">
          <FunnelPanel range={range} workspace={workspace} />
        </TabsContent>
        <TabsContent value="revenue" className="mt-6 space-y-6">
          <RevenuePanel range={range} workspace={workspace} />
        </TabsContent>
        <TabsContent value="engagement" className="mt-6 space-y-6">
          <EngagementPanel range={range} workspace={workspace} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CrmAnalytics;
