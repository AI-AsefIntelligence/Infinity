import { WorkspaceOverview } from '@/components/admin/WorkspaceOverview';
import { CalendarDays, Ticket, Users, Mail, BarChart3 } from 'lucide-react';

const EncounterOverview = () => (
  <WorkspaceOverview
    title="Encounter — Events Workspace"
    subtitle="Manage events, ticketing, attendees, and event-goer CRM."
    items={[
      { title: 'Events', description: 'Create and manage events, ticket tiers, schedule, FAQ.', href: '/admin/encounter/events', icon: CalendarDays },
      { title: 'Attendees', description: 'Ticket orders, check-in lists, refunds.', href: '/admin/encounter/attendees', icon: Ticket },
      { title: 'Customers', description: 'Event-goers and their attendance history.', href: '/admin/encounter/crm/customers', icon: Users },
      { title: 'Messaging', description: 'Pre-event reminders, post-event follow-ups.', href: '/admin/encounter/crm/messaging', icon: Mail },
      { title: 'Analytics', description: 'Ticket sales, conversion, attendance.', href: '/admin/encounter/analytics', icon: BarChart3 },
    ]}
  />
);
export default EncounterOverview;
