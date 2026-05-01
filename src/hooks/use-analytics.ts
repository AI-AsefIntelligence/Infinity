import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export type AnalyticsWorkspace = 'brands' | 'encounter' | 'editions' | null;

export interface DateRange {
  from: Date;
  to: Date;
  label: string;
}

export const PRESETS: Record<string, () => DateRange> = {
  '24h': () => ({ from: new Date(Date.now() - 86400000), to: new Date(), label: 'Last 24h' }),
  '7d': () => ({ from: new Date(Date.now() - 7 * 86400000), to: new Date(), label: 'Last 7 days' }),
  '30d': () => ({ from: new Date(Date.now() - 30 * 86400000), to: new Date(), label: 'Last 30 days' }),
  '90d': () => ({ from: new Date(Date.now() - 90 * 86400000), to: new Date(), label: 'Last 90 days' }),
};

const args = (range: DateRange, workspace: AnalyticsWorkspace) => ({
  _from: range.from.toISOString(),
  _to: range.to.toISOString(),
  _workspace: workspace,
});

export const useTrafficStats = (range: DateRange, workspace: AnalyticsWorkspace = null) =>
  useQuery({
    queryKey: ['analytics', 'traffic', range.from, range.to, workspace],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('analytics_traffic', args(range, workspace));
      if (error) throw error;
      return data?.[0] ?? { pageviews: 0, unique_visitors: 0, sessions: 0, identified_visitors: 0 };
    },
  });

export const useTrafficSeries = (range: DateRange, workspace: AnalyticsWorkspace = null) =>
  useQuery({
    queryKey: ['analytics', 'series', range.from, range.to, workspace],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('analytics_traffic_series', args(range, workspace));
      if (error) throw error;
      return data ?? [];
    },
  });

export const useTopPages = (range: DateRange, workspace: AnalyticsWorkspace = null, limit = 10) =>
  useQuery({
    queryKey: ['analytics', 'top-pages', range.from, range.to, workspace, limit],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('analytics_top_pages', { ...args(range, workspace), _limit: limit });
      if (error) throw error;
      return data ?? [];
    },
  });

export const useTrafficSources = (range: DateRange, limit = 10) =>
  useQuery({
    queryKey: ['analytics', 'sources', range.from, range.to, limit],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('analytics_sources', {
        _from: range.from.toISOString(),
        _to: range.to.toISOString(),
        _limit: limit,
      });
      if (error) throw error;
      return data ?? [];
    },
  });

export const useFunnel = (range: DateRange, workspace: AnalyticsWorkspace = null) =>
  useQuery({
    queryKey: ['analytics', 'funnel', range.from, range.to, workspace],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('analytics_funnel', args(range, workspace));
      if (error) throw error;
      return data?.[0] ?? { visitors: 0, identified: 0, contacts_created: 0, buyers: 0 };
    },
  });

export const useRevenue = (range: DateRange, workspace: AnalyticsWorkspace = null) =>
  useQuery({
    queryKey: ['analytics', 'revenue', range.from, range.to, workspace],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('analytics_revenue', args(range, workspace));
      if (error) throw error;
      return data?.[0] ?? { total_revenue: 0, total_orders: 0, total_tickets: 0, paying_customers: 0, avg_order_value: 0 };
    },
  });

export const useEngagement = (range: DateRange, workspace: AnalyticsWorkspace = null) =>
  useQuery({
    queryKey: ['analytics', 'engagement', range.from, range.to, workspace],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('analytics_engagement', args(range, workspace));
      if (error) throw error;
      return data?.[0] ?? { new_contacts: 0, total_contacts: 0, messages_sent: 0, messages_opened: 0, messages_clicked: 0, open_rate: 0, click_rate: 0 };
    },
  });
