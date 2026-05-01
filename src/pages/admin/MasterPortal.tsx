import { Link } from 'react-router-dom';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Sparkles,
  CalendarDays,
  ShoppingBag,
  BarChart3,
  Users,
  LogOut,
  ChevronRight,
  Shield,
} from 'lucide-react';

const MasterPortal = () => {
  const { profile, roles, isMasterAdmin, hasWorkspace, logout } = useAdminAuth();

  const workspaces = [
    {
      key: 'brands' as const,
      title: 'Brands & Homepage',
      description: 'Nova, Live The Moment, X-Force pages, homepage, banners, and brand CRM.',
      icon: Sparkles,
      href: '/admin/brands',
      accent: 'text-primary',
      ring: 'hover:ring-primary/40',
    },
    {
      key: 'encounter' as const,
      title: 'Encounter (Events)',
      description: 'Event pages, ticket tiers, attendees, and event-goer CRM.',
      icon: CalendarDays,
      href: '/admin/encounter',
      accent: 'text-secondary',
      ring: 'hover:ring-secondary/40',
    },
    {
      key: 'editions' as const,
      title: 'Editions (Ecommerce)',
      description: 'Products, inventory, orders, fulfillment, discounts, and shopper CRM.',
      icon: ShoppingBag,
      href: '/admin/editions',
      accent: 'text-accent',
      ring: 'hover:ring-accent/40',
    },
  ];

  const visibleWorkspaces = workspaces.filter(w => hasWorkspace(w.key));

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground">
              Infinity
            </p>
            <h1 className="text-lg font-semibold">Master Admin Portal</h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium">{profile?.display_name ?? profile?.email}</p>
              <p className="text-xs text-muted-foreground">
                {roles.length === 0 ? 'No roles assigned' : `${roles.length} role${roles.length > 1 ? 's' : ''}`}
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={logout}>
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10">
        {/* Master analytics card */}
        <Link to="/admin/analytics" className="block mb-6 group">
          <Card className="border-primary/30 hover:border-primary transition-colors">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <BarChart3 className="w-6 h-6 text-primary" />
              </div>
              <div className="flex-1">
                <h2 className="font-semibold">Platform Analytics</h2>
                <p className="text-sm text-muted-foreground">
                  Cross-platform PV, UV, CTR, and conversion funnel.
                </p>
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:translate-x-1 transition-transform" />
            </CardContent>
          </Card>
        </Link>

        {/* Workspaces */}
        <h2 className="text-sm uppercase tracking-wider text-muted-foreground mb-4">
          Your Workspaces
        </h2>
        {visibleWorkspaces.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <Shield className="w-10 h-10 mx-auto text-muted-foreground mb-3" />
              <p className="font-medium">No workspace access yet</p>
              <p className="text-sm text-muted-foreground mt-1">
                Ask your master admin to grant you access to a workspace.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {visibleWorkspaces.map(ws => (
              <Link key={ws.key} to={ws.href} className="group">
                <Card className={`h-full transition-all hover:ring-2 ${ws.ring}`}>
                  <CardHeader>
                    <div className={`w-10 h-10 rounded-lg bg-muted flex items-center justify-center mb-2 ${ws.accent}`}>
                      <ws.icon className="w-5 h-5" />
                    </div>
                    <CardTitle className="text-base flex items-center justify-between">
                      {ws.title}
                      <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
                    </CardTitle>
                    <CardDescription>{ws.description}</CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        )}

        {/* Master-only: Users & Access */}
        {isMasterAdmin && (
          <>
            <h2 className="text-sm uppercase tracking-wider text-muted-foreground mt-10 mb-4">
              Master Tools
            </h2>
            <Link to="/admin/users" className="block group">
              <Card className="hover:border-foreground/30 transition-colors">
                <CardContent className="p-5 flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                    <Users className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">Users & Access</p>
                    <p className="text-sm text-muted-foreground">
                      Invite users, assign workspace roles, revoke access.
                    </p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:translate-x-1 transition-transform" />
                </CardContent>
              </Card>
            </Link>
          </>
        )}
      </main>
    </div>
  );
};

export default MasterPortal;
