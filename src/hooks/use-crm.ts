import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export type Workspace = 'brands' | 'encounter' | 'editions';

export interface Contact {
  id: string;
  email: string;
  phone: string | null;
  first_name: string | null;
  last_name: string | null;
  workspaces: string[];
  brand_affinity: string[];
  source: string | null;
  is_subscribed: boolean;
  total_orders: number;
  total_spent: number;
  total_tickets: number;
  last_seen_at: string | null;
  created_at: string;
}

export const useContacts = (workspace: Workspace, search = '') => {
  return useQuery({
    queryKey: ['crm-contacts', workspace, search],
    queryFn: async () => {
      let q = supabase
        .from('crm_contacts')
        .select('*')
        .contains('workspaces', [workspace])
        .order('created_at', { ascending: false })
        .limit(500);
      if (search.trim()) {
        q = q.or(`email.ilike.%${search}%,first_name.ilike.%${search}%,last_name.ilike.%${search}%`);
      }
      const { data, error } = await q;
      if (error) throw error;
      return (data ?? []) as Contact[];
    },
  });
};

export const useAllContacts = (search = '') => {
  return useQuery({
    queryKey: ['crm-contacts-all', search],
    queryFn: async () => {
      let q = supabase.from('crm_contacts').select('*').order('created_at', { ascending: false }).limit(500);
      if (search.trim()) {
        q = q.or(`email.ilike.%${search}%,first_name.ilike.%${search}%,last_name.ilike.%${search}%`);
      }
      const { data, error } = await q;
      if (error) throw error;
      return (data ?? []) as Contact[];
    },
  });
};

export const useContact = (id: string | undefined) => {
  return useQuery({
    queryKey: ['crm-contact', id],
    enabled: !!id,
    queryFn: async () => {
      const { data, error } = await supabase.from('crm_contacts').select('*').eq('id', id!).maybeSingle();
      if (error) throw error;
      return data as Contact | null;
    },
  });
};

export const useContactActivity = (contactId: string | undefined) => {
  return useQuery({
    queryKey: ['crm-activity', contactId],
    enabled: !!contactId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('crm_activity')
        .select('*')
        .eq('contact_id', contactId!)
        .order('occurred_at', { ascending: false })
        .limit(100);
      if (error) throw error;
      return data ?? [];
    },
  });
};

export const useNotes = (contactId: string | undefined) => {
  return useQuery({
    queryKey: ['crm-notes', contactId],
    enabled: !!contactId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('crm_notes')
        .select('*')
        .eq('contact_id', contactId!)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
};

export const useAddNote = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: { contact_id: string; workspace: Workspace; body: string }) => {
      const { data: u } = await supabase.auth.getUser();
      const { error } = await supabase
        .from('crm_notes')
        .insert({ ...vars, author_id: u.user?.id ?? null });
      if (error) throw error;
    },
    onSuccess: (_d, v) => qc.invalidateQueries({ queryKey: ['crm-notes', v.contact_id] }),
  });
};

export const useTags = (workspace: Workspace) => {
  return useQuery({
    queryKey: ['crm-tags', workspace],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('crm_tags')
        .select('*')
        .eq('workspace', workspace)
        .order('name');
      if (error) throw error;
      return data ?? [];
    },
  });
};

export const useCreateTag = (workspace: Workspace) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: { name: string; color?: string }) => {
      const { error } = await supabase
        .from('crm_tags')
        .insert({ workspace, name: vars.name, color: vars.color ?? '#6366f1' });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['crm-tags', workspace] }),
  });
};

export const useContactTags = (contactId: string | undefined) => {
  return useQuery({
    queryKey: ['crm-contact-tags', contactId],
    enabled: !!contactId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('crm_contact_tags')
        .select('tag_id, crm_tags!inner(id, name, color, workspace)')
        .eq('contact_id', contactId!);
      if (error) throw error;
      return (data ?? []).map((r: any) => r.crm_tags);
    },
  });
};

export const useAttachTag = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: { contact_id: string; tag_id: string }) => {
      const { error } = await supabase.from('crm_contact_tags').insert(vars);
      if (error) throw error;
    },
    onSuccess: (_d, v) => qc.invalidateQueries({ queryKey: ['crm-contact-tags', v.contact_id] }),
  });
};

export const useDetachTag = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: { contact_id: string; tag_id: string }) => {
      const { error } = await supabase
        .from('crm_contact_tags')
        .delete()
        .eq('contact_id', vars.contact_id)
        .eq('tag_id', vars.tag_id);
      if (error) throw error;
    },
    onSuccess: (_d, v) => qc.invalidateQueries({ queryKey: ['crm-contact-tags', v.contact_id] }),
  });
};

// ---- Lists ----
export const useLists = (workspace: Workspace) => {
  return useQuery({
    queryKey: ['crm-lists', workspace],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('crm_lists')
        .select('*')
        .eq('workspace', workspace)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
};

export const useCreateList = (workspace: Workspace) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: { name: string; description?: string }) => {
      const { data: u } = await supabase.auth.getUser();
      const { error } = await supabase
        .from('crm_lists')
        .insert({ workspace, name: vars.name, description: vars.description, created_by: u.user?.id ?? null });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['crm-lists', workspace] }),
  });
};

// ---- Segments ----
export interface SegmentRule {
  field: string;
  op: 'eq' | 'neq' | 'contains' | 'gt' | 'lt' | 'in';
  value: string;
}
export interface SegmentRules {
  match: 'all' | 'any';
  rules: SegmentRule[];
}

export const useSegments = (workspace: Workspace) => {
  return useQuery({
    queryKey: ['crm-segments', workspace],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('crm_segments')
        .select('*')
        .eq('workspace', workspace)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
};

export const useSaveSegment = (workspace: Workspace) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: { id?: string; name: string; description?: string; rules: SegmentRules }) => {
      const { data: u } = await supabase.auth.getUser();
      if (vars.id) {
        const { error } = await supabase
          .from('crm_segments')
          .update({ name: vars.name, description: vars.description, rules: vars.rules as never })
          .eq('id', vars.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('crm_segments').insert({
          workspace,
          name: vars.name,
          description: vars.description,
          rules: vars.rules as never,
          created_by: u.user?.id ?? null,
        });
        if (error) throw error;
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['crm-segments', workspace] }),
  });
};

// ---- Campaigns ----
export const useCampaigns = (workspace: Workspace) => {
  return useQuery({
    queryKey: ['crm-campaigns', workspace],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('crm_campaigns')
        .select('*')
        .eq('workspace', workspace)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
};

export const useSaveCampaign = (workspace: Workspace) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: any) => {
      const { data: u } = await supabase.auth.getUser();
      if (vars.id) {
        const { id, ...rest } = vars;
        const { error } = await supabase.from('crm_campaigns').update(rest).eq('id', id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('crm_campaigns')
          .insert({ ...vars, workspace, created_by: u.user?.id ?? null });
        if (error) throw error;
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['crm-campaigns', workspace] }),
  });
};

// ---- Analytics ----
export const useCrmStats = (workspace: Workspace) => {
  return useQuery({
    queryKey: ['crm-stats', workspace],
    queryFn: async () => {
      const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
      const [contactsRes, pvRes, sessionsRes] = await Promise.all([
        supabase
          .from('crm_contacts')
          .select('*', { count: 'exact', head: true })
          .contains('workspaces', [workspace]),
        supabase
          .from('crm_pageviews')
          .select('*', { count: 'exact', head: true })
          .gte('occurred_at', since),
        supabase.from('crm_pageviews').select('session_id').gte('occurred_at', since).limit(5000),
      ]);
      const uniqueSessions = new Set((sessionsRes.data ?? []).map(r => r.session_id)).size;
      return {
        contacts: contactsRes.count ?? 0,
        pageviews30d: pvRes.count ?? 0,
        sessions30d: uniqueSessions,
      };
    },
  });
};
