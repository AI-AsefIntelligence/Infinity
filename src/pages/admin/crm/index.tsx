import CrmContactsList from './CrmContactsList';
import CrmContactDetail from './CrmContactDetail';
import CrmSegments from './CrmSegments';
import CrmLists from './CrmLists';
import CrmCampaigns from './CrmCampaigns';
import CrmAnalytics from './CrmAnalytics';
import type { Workspace } from '@/hooks/use-crm';

export const makeCrmPages = (workspace: Workspace) => {
  const basePath = `/admin/${workspace}/crm`;
  return {
    Contacts: () => <CrmContactsList workspace={workspace} basePath={basePath} />,
    ContactDetail: () => <CrmContactDetail workspace={workspace} basePath={basePath} />,
    Segments: () => <CrmSegments workspace={workspace} />,
    Lists: () => <CrmLists workspace={workspace} />,
    Campaigns: () => <CrmCampaigns workspace={workspace} />,
    Analytics: () => <CrmAnalytics workspace={workspace} />,
  };
};
