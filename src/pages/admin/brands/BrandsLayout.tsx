import { LayoutDashboard, Image, FileText, Users, MessageCircle, Mail, BarChart3, Sparkles, Filter, ListIcon } from 'lucide-react';
import { WorkspaceLayout } from '@/components/admin/WorkspaceLayout';

const BrandsLayout = () => (
  <WorkspaceLayout
    title="Brands & Homepage"
    workspace="brands"
    accent="text-primary"
    navItems={[
      { label: 'Overview', path: '/admin/brands', icon: LayoutDashboard },
      { label: 'Page Builder', path: '/admin/brands/pages', icon: Sparkles },
      { label: 'Banners & Media', path: '/admin/brands/banners', icon: Image },
      { label: 'Site Content', path: '/admin/brands/content', icon: FileText },
      { label: 'Customers', path: '/admin/brands/crm/customers', icon: Users },
      { label: 'Segments', path: '/admin/brands/crm/segments', icon: Filter },
      { label: 'Lists', path: '/admin/brands/crm/lists', icon: ListIcon },
      { label: 'Messaging', path: '/admin/brands/crm/messaging', icon: Mail },
      { label: 'Chatbot', path: '/admin/brands/crm/chatbot', icon: MessageCircle },
      { label: 'Analytics', path: '/admin/brands/analytics', icon: BarChart3 },
    ]}
  />
);

export default BrandsLayout;
