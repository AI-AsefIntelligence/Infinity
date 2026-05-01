import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface CmsPage {
  id: string;
  key: string;
  title: string;
  workspace: 'brands' | 'encounter' | 'editions';
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface CmsSection {
  id: string;
  page_id: string;
  block_type: string;
  props: Record<string, any>;
  sort_order: number;
  is_live: boolean;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
}

// ── Pages ──
export function useCmsPages() {
  return useQuery({
    queryKey: ['cms_pages'],
    queryFn: async (): Promise<CmsPage[]> => {
      const { data, error } = await supabase
        .from('cms_pages' as any)
        .select('*')
        .order('workspace')
        .order('title');
      if (error) throw error;
      return (data ?? []) as unknown as CmsPage[];
    },
  });
}

export function useCmsPage(key: string) {
  return useQuery({
    queryKey: ['cms_page', key],
    queryFn: async (): Promise<CmsPage | null> => {
      const { data, error } = await supabase
        .from('cms_pages' as any)
        .select('*')
        .eq('key', key)
        .maybeSingle();
      if (error) throw error;
      return (data as unknown as CmsPage) ?? null;
    },
  });
}

// ── Sections (public) ──
/** Returns ONLY live sections (RLS hides drafts from public reads). */
export function useCmsSections(pageKey: string) {
  return useQuery({
    queryKey: ['cms_sections', pageKey],
    queryFn: async (): Promise<CmsSection[]> => {
      const { data: page } = await supabase
        .from('cms_pages' as any)
        .select('id')
        .eq('key', pageKey)
        .maybeSingle();
      if (!page) return [];
      const { data, error } = await supabase
        .from('cms_sections' as any)
        .select('*')
        .eq('page_id', (page as any).id)
        .order('sort_order');
      if (error) throw error;
      return (data ?? []) as unknown as CmsSection[];
    },
    staleTime: 60_000,
  });
}

/** Admin variant — fetches ALL sections (including drafts) by page id. */
export function useCmsSectionsAdmin(pageId: string | undefined) {
  return useQuery({
    enabled: !!pageId,
    queryKey: ['cms_sections_admin', pageId],
    queryFn: async (): Promise<CmsSection[]> => {
      const { data, error } = await supabase
        .from('cms_sections' as any)
        .select('*')
        .eq('page_id', pageId!)
        .order('sort_order');
      if (error) throw error;
      return (data ?? []) as unknown as CmsSection[];
    },
  });
}

// ── Mutations ──
export function useUpdateSection() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (s: Partial<CmsSection> & { id: string }) => {
      const { id, ...rest } = s;
      const { error } = await supabase.from('cms_sections' as any).update(rest).eq('id', id);
      if (error) throw error;
    },
    onSuccess: (_d, vars) => {
      qc.invalidateQueries({ queryKey: ['cms_sections_admin'] });
      qc.invalidateQueries({ queryKey: ['cms_sections'] });
    },
  });
}

export function useReorderSections() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (items: { id: string; sort_order: number }[]) => {
      // Update in parallel
      await Promise.all(
        items.map((it) =>
          supabase.from('cms_sections' as any).update({ sort_order: it.sort_order }).eq('id', it.id),
        ),
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['cms_sections_admin'] });
      qc.invalidateQueries({ queryKey: ['cms_sections'] });
    },
  });
}

export function useCreateSection() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      page_id: string;
      block_type: string;
      props: Record<string, any>;
      sort_order: number;
      is_live?: boolean;
    }) => {
      const { data, error } = await supabase
        .from('cms_sections' as any)
        .insert(input)
        .select()
        .single();
      if (error) throw error;
      return data as unknown as CmsSection;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['cms_sections_admin'] });
      qc.invalidateQueries({ queryKey: ['cms_sections'] });
    },
  });
}

export function useDeleteSection() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('cms_sections' as any).delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['cms_sections_admin'] });
      qc.invalidateQueries({ queryKey: ['cms_sections'] });
    },
  });
}

export function useUpdatePage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (p: Partial<CmsPage> & { id: string }) => {
      const { id, ...rest } = p;
      const { error } = await supabase.from('cms_pages' as any).update(rest).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['cms_pages'] });
      qc.invalidateQueries({ queryKey: ['cms_page'] });
    },
  });
}
