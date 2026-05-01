import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { ChevronRight, type LucideIcon } from 'lucide-react';

interface OverviewItem {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
}

interface WorkspaceOverviewProps {
  title: string;
  subtitle?: string;
  items: OverviewItem[];
}

export const WorkspaceOverview = ({ title, subtitle, items }: WorkspaceOverviewProps) => (
  <div>
    <h1 className="text-2xl font-bold mb-1">{title}</h1>
    {subtitle && <p className="text-muted-foreground mb-6">{subtitle}</p>}

    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {items.map(it => (
        <Link key={it.href} to={it.href} className="group">
          <Card className="h-full hover:border-foreground/30 transition-colors">
            <CardContent className="p-5">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                  <it.icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium flex items-center justify-between gap-2">
                    {it.title}
                    <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-1 transition-transform shrink-0" />
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">{it.description}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  </div>
);
