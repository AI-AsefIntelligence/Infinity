import { Link } from 'react-router-dom';
import { ArrowLeft, BarChart3, Construction } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const MasterAnalytics = () => (
  <div className="min-h-screen bg-background">
    <div className="max-w-6xl mx-auto px-6 py-10">
      <Link
        to="/admin"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Master Portal
      </Link>

      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
          <BarChart3 className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Platform Analytics</h1>
          <p className="text-muted-foreground text-sm">
            PV, UV, CTR, conversion funnel — across all workspaces.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Construction className="w-5 h-5 text-muted-foreground" />
            Coming in Phase 4
          </CardTitle>
          <CardDescription>
            The analytics tracker and dashboard ship in Phase 4 of the Master Portal build.
            Planned KPIs: page views, unique visitors, session duration, bounce rate,
            click-through rates per CTA, conversion funnels, and per-workspace breakdowns.
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  </div>
);

export default MasterAnalytics;
