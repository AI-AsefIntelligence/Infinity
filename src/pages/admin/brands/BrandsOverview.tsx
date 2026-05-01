import { WorkspaceOverview } from '@/components/admin/WorkspaceOverview';
import { Sparkles, Image, FileText, Users, Mail, MessageCircle, BarChart3 } from 'lucide-react';

const BrandsOverview = () => (
  <WorkspaceOverview
    title="Brands & Homepage"
    subtitle="Manage Nova, Live The Moment, X-Force pages and the brand-level CRM."
    items={[
      { title: 'Page Builder', description: 'Drag-and-drop sections for homepage and brand pages.', href: '/admin/brands/pages', icon: Sparkles },
      { title: 'Banners & Media', description: 'Hero banners, featured event banners, media assets.', href: '/admin/brands/banners', icon: Image },
      { title: 'Site Content', description: 'Headlines, body copy, taglines, navigation labels.', href: '/admin/brands/content', icon: FileText },
      { title: 'Customers', description: 'Brand-followers and unified customer profiles.', href: '/admin/brands/crm/customers', icon: Users },
      { title: 'Messaging', description: 'Email, SMS, push campaigns to brand audience.', href: '/admin/brands/crm/messaging', icon: Mail },
      { title: 'Chatbot', description: 'Conversation inbox and bot configuration.', href: '/admin/brands/crm/chatbot', icon: MessageCircle },
      { title: 'Analytics', description: 'Traffic, engagement, and CTR per brand page.', href: '/admin/brands/analytics', icon: BarChart3 },
    ]}
  />
);
export default BrandsOverview;
