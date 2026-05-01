import { LayoutDashboard, CalendarDays, Users, Mail, BarChart3, Ticket, Sparkles, Filter, ListIcon } from 'lucide-react';
import { WorkspaceLayout } from '@/components/admin/WorkspaceLayout';

const EncounterLayout = () => (
  <WorkspaceLayout
    title="Encounter (Events)"
    workspace="encounter"
    accent="text-secondary"
    navItems={[
      { label: 'Overview', path: '/admin/encounter', icon: LayoutDashboard },
      { label: 'Page Builder', path: '/admin/encounter/pages', icon: Sparkles },
      { label: 'Events', path: '/admin/encounter/events', icon: CalendarDays },
      { label: 'Attendees', path: '/admin/encounter/attendees', icon: Ticket },
      { label: 'Customers', path: '/admin/encounter/crm/customers', icon: Users },
      { label: 'Segments', path: '/admin/encounter/crm/segments', icon: Filter },
      { label: 'Lists', path: '/admin/encounter/crm/lists', icon: ListIcon },
      { label: 'Messaging', path: '/admin/encounter/crm/messaging', icon: Mail },
      { label: 'Analytics', path: '/admin/encounter/analytics', icon: BarChart3 },
    ]}
  />
);

export default EncounterLayout;
