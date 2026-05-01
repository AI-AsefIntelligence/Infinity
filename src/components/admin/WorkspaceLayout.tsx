import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAdminAuth, type Workspace } from '@/contexts/AdminAuthContext';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { LogOut, ArrowLeft, type LucideIcon } from 'lucide-react';
import { useState } from 'react';
import { ChevronLeft, Menu } from 'lucide-react';

export interface WorkspaceNavItem {
  label: string;
  path: string;
  icon: LucideIcon;
  badge?: number;
}

interface WorkspaceLayoutProps {
  title: string;
  workspace: Workspace;
  accent: string; // tailwind text/border accent class, e.g. "text-primary"
  navItems: WorkspaceNavItem[];
}

export const WorkspaceLayout = ({ title, workspace, accent, navItems }: WorkspaceLayoutProps) => {
  const { profile, logout } = useAdminAuth();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-background flex">
      <aside
        className={cn(
          'fixed left-0 top-0 h-full bg-card border-r border-border z-50 flex flex-col transition-all duration-300',
          collapsed ? 'w-16' : 'w-60'
        )}
      >
        <div className="h-14 flex items-center justify-between px-4 border-b border-border">
          {!collapsed && (
            <div className="flex flex-col">
              <span className={cn('text-[10px] uppercase tracking-wider', accent)}>Workspace</span>
              <span className="font-semibold text-sm leading-tight">{title}</span>
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="text-muted-foreground hover:text-foreground"
            aria-label="Toggle sidebar"
          >
            {collapsed ? <Menu className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          </button>
        </div>

        {!collapsed && (
          <Link
            to="/admin"
            className="mx-3 mt-3 flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground transition-colors px-2 py-1.5 rounded-md hover:bg-muted/50"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Master Portal
          </Link>
        )}

        <nav className="flex-1 py-3 space-y-1 px-2 overflow-y-auto">
          {navItems.map(item => {
            const active =
              location.pathname === item.path ||
              (item.path !== `/admin/${workspace}` && location.pathname.startsWith(item.path));
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors relative',
                  active
                    ? 'bg-primary/10 text-primary font-medium'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                )}
              >
                <span className="relative shrink-0">
                  <item.icon className="w-5 h-5" />
                  {!!item.badge && collapsed && (
                    <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-4 px-1 flex items-center justify-center rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold leading-none">
                      {item.badge > 9 ? '9+' : item.badge}
                    </span>
                  )}
                </span>
                {!collapsed && (
                  <>
                    <span className="flex-1">{item.label}</span>
                    {!!item.badge && (
                      <span className="min-w-[20px] h-5 px-1.5 flex items-center justify-center rounded-full bg-destructive text-destructive-foreground text-[11px] font-bold leading-none">
                        {item.badge > 99 ? '99+' : item.badge}
                      </span>
                    )}
                  </>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-border p-3">
          {!collapsed && (
            <p className="text-xs text-muted-foreground mb-2 truncate">
              {profile?.email ?? '—'}
            </p>
          )}
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start gap-2 text-muted-foreground hover:text-destructive"
            onClick={logout}
          >
            <LogOut className="w-4 h-4" />
            {!collapsed && 'Logout'}
          </Button>
        </div>
      </aside>

      <main className={cn('flex-1 transition-all duration-300', collapsed ? 'ml-16' : 'ml-60')}>
        <div className="p-6 max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
