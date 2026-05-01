import { LayoutDashboard, ShoppingBag, ClipboardList, Tag, Users, Mail, BarChart3, Boxes, Truck, Sparkles, Filter, ListIcon } from 'lucide-react';
import { WorkspaceLayout } from '@/components/admin/WorkspaceLayout';

const EditionsLayout = () => (
  <WorkspaceLayout
    title="Editions (Ecommerce)"
    workspace="editions"
    accent="text-accent"
    navItems={[
      { label: 'Overview', path: '/admin/editions', icon: LayoutDashboard },
      { label: 'Page Builder', path: '/admin/editions/pages', icon: Sparkles },
      { label: 'Products', path: '/admin/editions/products', icon: ShoppingBag },
      { label: 'Inventory', path: '/admin/editions/inventory', icon: Boxes },
      { label: 'Orders', path: '/admin/editions/orders', icon: ClipboardList },
      { label: 'Logistics', path: '/admin/editions/logistics', icon: Truck },
      { label: 'Discounts', path: '/admin/editions/discounts', icon: Tag },
      { label: 'Customers', path: '/admin/editions/crm/customers', icon: Users },
      { label: 'Segments', path: '/admin/editions/crm/segments', icon: Filter },
      { label: 'Lists', path: '/admin/editions/crm/lists', icon: ListIcon },
      { label: 'Messaging', path: '/admin/editions/crm/messaging', icon: Mail },
      { label: 'Analytics', path: '/admin/editions/analytics', icon: BarChart3 },
    ]}
  />
);

export default EditionsLayout;
