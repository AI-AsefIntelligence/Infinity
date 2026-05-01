import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { Session, User } from '@supabase/supabase-js';

export type AppRole =
  | 'master_admin'
  | 'brands_admin'
  | 'brands_editor'
  | 'encounter_admin'
  | 'encounter_editor'
  | 'editions_admin'
  | 'editions_editor';

export type Workspace = 'brands' | 'encounter' | 'editions';

interface AdminProfile {
  id: string;
  email: string;
  display_name: string | null;
  avatar_url: string | null;
}

interface AdminAuthContextType {
  user: User | null;
  session: Session | null;
  profile: AdminProfile | null;
  roles: AppRole[];
  loading: boolean;
  isAuthenticated: boolean;
  isMasterAdmin: boolean;
  hasWorkspace: (ws: Workspace) => boolean;
  canWriteWorkspace: (ws: Workspace) => boolean;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  refreshRoles: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextType | null>(null);

export const AdminAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [roles, setRoles] = useState<AppRole[]>([]);
  const [loading, setLoading] = useState(true);

  const loadProfileAndRoles = async (uid: string) => {
    const [{ data: prof }, { data: roleRows }] = await Promise.all([
      supabase.from('profiles' as any).select('*').eq('id', uid).maybeSingle(),
      supabase.from('user_roles' as any).select('role').eq('user_id', uid),
    ]);
    setProfile((prof as unknown as AdminProfile) ?? null);
    setRoles(((roleRows ?? []) as unknown as { role: AppRole }[]).map(r => r.role));
  };

  useEffect(() => {
    // Set up listener FIRST
    const { data: sub } = supabase.auth.onAuthStateChange((_event, sess) => {
      setSession(sess);
      setUser(sess?.user ?? null);
      if (sess?.user) {
        // Defer to avoid deadlock with the auth callback
        setTimeout(() => loadProfileAndRoles(sess.user.id), 0);
      } else {
        setProfile(null);
        setRoles([]);
      }
    });

    // Then fetch existing session
    supabase.auth.getSession().then(({ data: { session: sess } }) => {
      setSession(sess);
      setUser(sess?.user ?? null);
      if (sess?.user) {
        loadProfileAndRoles(sess.user.id).finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  const value = useMemo<AdminAuthContextType>(() => {
    const isMasterAdmin = roles.includes('master_admin');
    const hasWorkspace = (ws: Workspace) =>
      isMasterAdmin || roles.some(r => r.startsWith(`${ws}_`));
    const canWriteWorkspace = (ws: Workspace) =>
      isMasterAdmin || roles.includes(`${ws}_admin` as AppRole) || roles.includes(`${ws}_editor` as AppRole);

    return {
      user,
      session,
      profile,
      roles,
      loading,
      isAuthenticated: !!user,
      isMasterAdmin,
      hasWorkspace,
      canWriteWorkspace,
      login: async (email, password) => {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) return { ok: false, error: error.message };
        return { ok: true };
      },
      logout: async () => {
        await supabase.auth.signOut();
      },
      refreshRoles: async () => {
        if (user) await loadProfileAndRoles(user.id);
      },
    };
  }, [user, session, profile, roles, loading]);

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
};

export const useAdminAuth = () => {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used within AdminAuthProvider');
  return ctx;
};

export const ROLE_LABELS: Record<AppRole, string> = {
  master_admin: 'Master Admin',
  brands_admin: 'Brands Admin',
  brands_editor: 'Brands Editor',
  encounter_admin: 'Encounter Admin',
  encounter_editor: 'Encounter Editor',
  editions_admin: 'Editions Admin',
  editions_editor: 'Editions Editor',
};

export const WORKSPACE_LABELS: Record<Workspace, string> = {
  brands: 'Brands & Homepage',
  encounter: 'Encounter (Events)',
  editions: 'Editions (Ecommerce)',
};
