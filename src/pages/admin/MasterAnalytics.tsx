import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, BarChart3 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AnalyticsFilters from '@/components/admin/AnalyticsFilters';
import { TrafficPanel, FunnelPanel, RevenuePanel, EngagementPanel } from '@/components/admin/AnalyticsPanels';
import { PRESETS, type DateRange, type AnalyticsWorkspace } from '@/hooks/use-analytics';

const MasterAnalytics = () => {
  const [range, setRange] = useState<DateRange>(PRESETS['7d']());
  const [workspace, setWorkspace] = useState<AnalyticsWorkspace>(null);

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-6 py-10">
        <Link to="/admin" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4">
          <ArrowLeft className="w-4 h-4" /> Back to Master Portal
        </Link>

        <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Platform Analytics</h1>
              <p className="text-muted-foreground text-sm">Cross-workspace performance & engagement</p>
            </div>
          </div>
          <AnalyticsFilters range={range} onRangeChange={setRange} workspace={workspace} onWorkspaceChange={setWorkspace} />
        </div>

        <Tabs defaultValue="traffic" className="w-full">
          <TabsList>
            <TabsTrigger value="traffic">Traffic</TabsTrigger>
            <TabsTrigger value="funnel">Conversion</TabsTrigger>
            <TabsTrigger value="revenue">Revenue</TabsTrigger>
            <TabsTrigger value="crm">CRM & Engagement</TabsTrigger>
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
          <TabsContent value="crm" className="mt-6 space-y-6">
            <EngagementPanel range={range} workspace={workspace} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default MasterAnalytics;
