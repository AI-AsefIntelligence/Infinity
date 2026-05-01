import { WorkspaceOverview } from '@/components/admin/WorkspaceOverview';
import { ShoppingBag, Boxes, ClipboardList, Truck, Tag, Users, Mail, BarChart3 } from 'lucide-react';

const EditionsOverview = () => (
  <WorkspaceOverview
    title="Editions — Ecommerce Workspace"
    subtitle="Manage products, inventory, orders, logistics, and shopper CRM."
    items={[
      { title: 'Products', description: 'Catalog, variants, bulk upload, visibility.', href: '/admin/editions/products', icon: ShoppingBag },
      { title: 'Inventory', description: 'Stock levels, movements, low-stock alerts.', href: '/admin/editions/inventory', icon: Boxes },
      { title: 'Orders', description: 'Process, fulfill, refund customer orders.', href: '/admin/editions/orders', icon: ClipboardList },
      { title: 'Logistics', description: 'Shipments, courier handoff, tracking.', href: '/admin/editions/logistics', icon: Truck },
      { title: 'Discounts', description: 'Promo codes, campaigns, brand restrictions.', href: '/admin/editions/discounts', icon: Tag },
      { title: 'Customers', description: 'Shoppers, order history, segments.', href: '/admin/editions/crm/customers', icon: Users },
      { title: 'Messaging', description: 'Order updates, win-back, abandoned cart.', href: '/admin/editions/crm/messaging', icon: Mail },
      { title: 'Analytics', description: 'Revenue, AOV, conversion, top products.', href: '/admin/editions/analytics', icon: BarChart3 },
    ]}
  />
);
export default EditionsOverview;
