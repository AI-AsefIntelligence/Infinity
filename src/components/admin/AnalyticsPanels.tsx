import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid,
} from 'recharts';
import { format } from 'date-fns';
import {
  useTrafficStats, useTrafficSeries, useTopPages, useTrafficSources,
  useFunnel, useRevenue, useEngagement,
  type DateRange, type AnalyticsWorkspace,
} from '@/hooks/use-analytics';
import { Eye, Users, Activity, UserCheck, MousePointerClick, DollarSign, ShoppingBag, Ticket, Mail, MailOpen, TrendingUp } from 'lucide-react';

interface Props { range: DateRange; workspace: AnalyticsWorkspace }

const Stat = ({ label, value, icon: Icon, accent = 'text-primary', loading, format: fmt }: any) => (
  <Card className="p-5">
    <div className="flex items-center justify-between mb-2">
      <span className="text-xs uppercase tracking-wider text-muted-foreground">{label}</span>
      <Icon className={`w-4 h-4 ${accent}`} />
    </div>
    <div className="text-3xl font-bold tabular-nums">
      {loading ? <Skeleton className="h-8 w-20" /> : fmt ? fmt(value) : (value ?? 0).toLocaleString()}
    </div>
  </Card>
);

const fmtMoney = (n: number) => `৳${(Number(n) || 0).toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
const fmtPct = (n: number) => `${Number(n) || 0}%`;

export const TrafficPanel = ({ range, workspace }: Props) => {
  const stats = useTrafficStats(range, workspace);
  const series = useTrafficSeries(range, workspace);
  const top = useTopPages(range, workspace, 8);
  const sources = useTrafficSources(range, 8);

  const chartData = (series.data ?? []).map((d: any) => ({
    day: format(new Date(d.day), 'MMM d'),
    pageviews: Number(d.pageviews),
    visitors: Number(d.unique_visitors),
  }));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat label="Page views" value={stats.data?.pageviews} icon={Eye} loading={stats.isLoading} />
        <Stat label="Unique visitors" value={stats.data?.unique_visitors} icon={Users} accent="text-secondary" loading={stats.isLoading} />
        <Stat label="Sessions" value={stats.data?.sessions} icon={Activity} accent="text-accent" loading={stats.isLoading} />
        <Stat label="Identified" value={stats.data?.identified_visitors} icon={UserCheck} accent="text-emerald-500" loading={stats.isLoading} />
      </div>

      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold">Traffic over time</h3>
        </div>
        <div className="h-[260px]">
          {series.isLoading ? <Skeleton className="h-full w-full" /> : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="pv" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="uv" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--secondary))" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="hsl(var(--secondary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={11} />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: 8 }} />
                <Area type="monotone" dataKey="pageviews" stroke="hsl(var(--primary))" fill="url(#pv)" />
                <Area type="monotone" dataKey="visitors" stroke="hsl(var(--secondary))" fill="url(#uv)" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-6">
          <h3 className="font-semibold mb-4">Top pages</h3>
          <div className="space-y-2">
            {top.isLoading ? Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-8 w-full" />) :
              (top.data ?? []).map((p: any) => (
                <div key={p.path} className="flex items-center justify-between text-sm py-1.5 border-b border-border/50 last:border-0">
                  <span className="font-mono text-xs truncate max-w-[60%]">{p.path}</span>
                  <span className="tabular-nums text-muted-foreground">{Number(p.views).toLocaleString()} views</span>
                </div>
              ))}
            {!top.isLoading && (top.data ?? []).length === 0 && <p className="text-sm text-muted-foreground">No data yet</p>}
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="font-semibold mb-4">Traffic sources</h3>
          <div className="space-y-2">
            {sources.isLoading ? Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-8 w-full" />) :
              (sources.data ?? []).map((s: any, i: number) => (
                <div key={i} className="flex items-center justify-between text-sm py-1.5 border-b border-border/50 last:border-0">
                  <div className="flex items-center gap-2 truncate max-w-[60%]">
                    <Badge variant="outline" className="text-[10px] uppercase">{s.kind}</Badge>
                    <span className="truncate">{s.source}</span>
                  </div>
                  <span className="tabular-nums text-muted-foreground">{Number(s.visits).toLocaleString()}</span>
                </div>
              ))}
            {!sources.isLoading && (sources.data ?? []).length === 0 && <p className="text-sm text-muted-foreground">No data yet</p>}
          </div>
        </Card>
      </div>
    </div>
  );
};

export const FunnelPanel = ({ range, workspace }: Props) => {
  const { data, isLoading } = useFunnel(range, workspace);
  const steps = [
    { label: 'Visitors', value: Number(data?.visitors ?? 0), color: 'bg-primary' },
    { label: 'Identified', value: Number(data?.identified ?? 0), color: 'bg-secondary' },
    { label: 'Contacts created', value: Number(data?.contacts_created ?? 0), color: 'bg-accent' },
    { label: 'Buyers', value: Number(data?.buyers ?? 0), color: 'bg-emerald-500' },
  ];
  const max = Math.max(...steps.map(s => s.value), 1);

  return (
    <Card className="p-6">
      <h3 className="font-semibold mb-1">Conversion funnel</h3>
      <p className="text-xs text-muted-foreground mb-5">Visitor → identified → contact → buyer</p>
      <div className="space-y-3">
        {steps.map((s, i) => {
          const prev = i > 0 ? steps[i - 1].value : null;
          const conv = prev && prev > 0 ? ((s.value / prev) * 100).toFixed(1) : null;
          return (
            <div key={s.label}>
              <div className="flex items-center justify-between text-sm mb-1">
                <span className="font-medium">{s.label}</span>
                <span className="tabular-nums">
                  {isLoading ? '—' : s.value.toLocaleString()}
                  {conv && <span className="text-xs text-muted-foreground ml-2">({conv}%)</span>}
                </span>
              </div>
              <div className="h-7 bg-muted rounded-md overflow-hidden">
                <div
                  className={`h-full ${s.color} transition-all`}
                  style={{ width: `${(s.value / max) * 100}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};

export const RevenuePanel = ({ range, workspace }: Props) => {
  const { data, isLoading } = useRevenue(range, workspace);
  return (
    <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
      <Stat label="Revenue" value={data?.total_revenue} icon={DollarSign} accent="text-emerald-500" loading={isLoading} format={fmtMoney} />
      <Stat label="Orders" value={data?.total_orders} icon={ShoppingBag} loading={isLoading} />
      <Stat label="Tickets" value={data?.total_tickets} icon={Ticket} accent="text-secondary" loading={isLoading} />
      <Stat label="Paying customers" value={data?.paying_customers} icon={Users} accent="text-accent" loading={isLoading} />
      <Stat label="Avg order value" value={data?.avg_order_value} icon={TrendingUp} accent="text-emerald-500" loading={isLoading} format={fmtMoney} />
    </div>
  );
};

export const EngagementPanel = ({ range, workspace }: Props) => {
  const { data, isLoading } = useEngagement(range, workspace);
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <Stat label="New contacts" value={data?.new_contacts} icon={Users} loading={isLoading} />
      <Stat label="Messages sent" value={data?.messages_sent} icon={Mail} accent="text-secondary" loading={isLoading} />
      <Stat label="Open rate" value={data?.open_rate} icon={MailOpen} accent="text-accent" loading={isLoading} format={fmtPct} />
      <Stat label="Click rate" value={data?.click_rate} icon={MousePointerClick} accent="text-emerald-500" loading={isLoading} format={fmtPct} />
    </div>
  );
};
