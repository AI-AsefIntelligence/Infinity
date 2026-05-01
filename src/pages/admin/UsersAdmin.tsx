import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAdminAuth, ROLE_LABELS, type AppRole } from '@/contexts/AdminAuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { ArrowLeft, X, Loader2, UserPlus } from 'lucide-react';
import { toast } from 'sonner';

interface UserRow {
  id: string;
  email: string;
  display_name: string | null;
  roles: AppRole[];
}

const ALL_ROLES: AppRole[] = [
  'master_admin',
  'brands_admin', 'brands_editor',
  'encounter_admin', 'encounter_editor',
  'editions_admin', 'editions_editor',
];

const UsersAdmin = () => {
  const { user: me, refreshRoles } = useAdminAuth();
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [pendingRole, setPendingRole] = useState<Record<string, AppRole | ''>>({});

  const load = async () => {
    setLoading(true);
    const [{ data: profiles, error: pErr }, { data: roles, error: rErr }] = await Promise.all([
      supabase.from('profiles' as any).select('id, email, display_name'),
      supabase.from('user_roles' as any).select('user_id, role'),
    ]);
    if (pErr || rErr) {
      toast.error(pErr?.message ?? rErr?.message ?? 'Failed to load');
      setLoading(false);
      return;
    }
    const roleMap: Record<string, AppRole[]> = {};
    (roles ?? []).forEach((r: any) => {
      (roleMap[r.user_id] ??= []).push(r.role as AppRole);
    });
    const rows: UserRow[] = (profiles ?? []).map((p: any) => ({
      id: p.id,
      email: p.email,
      display_name: p.display_name,
      roles: roleMap[p.id] ?? [],
    }));
    setUsers(rows.sort((a, b) => a.email.localeCompare(b.email)));
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const grantRole = async (userId: string, role: AppRole) => {
    const { error } = await supabase
      .from('user_roles' as any)
      .insert({ user_id: userId, role, granted_by: me?.id } as any);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(`Granted ${ROLE_LABELS[role]}`);
    setPendingRole(p => ({ ...p, [userId]: '' }));
    if (userId === me?.id) await refreshRoles();
    await load();
  };

  const revokeRole = async (userId: string, role: AppRole) => {
    const { error } = await supabase
      .from('user_roles' as any)
      .delete()
      .eq('user_id', userId)
      .eq('role', role);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(`Revoked ${ROLE_LABELS[role]}`);
    if (userId === me?.id) await refreshRoles();
    await load();
  };

  return (
    <div>
      <Link
        to="/admin"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Master Portal
      </Link>

      <div className="mb-6">
        <h1 className="text-2xl font-bold">Users & Access</h1>
        <p className="text-muted-foreground text-sm">
          Manage admin users and their workspace roles.
        </p>
      </div>

      <Card className="mb-6 bg-muted/30">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <UserPlus className="w-4 h-4" />
            Adding a new user
          </CardTitle>
          <CardDescription>
            Public sign-up is disabled. To add a new admin: create them in
            Lovable Cloud → Users, then assign roles below. They'll be able to
            sign in at <code className="px-1.5 py-0.5 bg-background rounded text-xs">/admin/login</code>.
          </CardDescription>
        </CardHeader>
      </Card>

      {loading ? (
        <div className="flex justify-center py-10">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="space-y-3">
          {users.length === 0 && (
            <Card>
              <CardContent className="p-8 text-center text-muted-foreground">
                No users yet.
              </CardContent>
            </Card>
          )}

          {users.map(u => {
            const availableRoles = ALL_ROLES.filter(r => !u.roles.includes(r));
            const selected = pendingRole[u.id] ?? '';
            return (
              <Card key={u.id}>
                <CardContent className="p-4">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">
                        {u.display_name ?? u.email.split('@')[0]}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">{u.email}</p>
                    </div>

                    <div className="flex flex-wrap gap-1.5 flex-1">
                      {u.roles.length === 0 && (
                        <span className="text-xs text-muted-foreground italic">No roles</span>
                      )}
                      {u.roles.map(r => (
                        <Badge key={r} variant="secondary" className="gap-1.5">
                          {ROLE_LABELS[r]}
                          <button
                            onClick={() => revokeRole(u.id, r)}
                            className="hover:text-destructive"
                            aria-label={`Revoke ${ROLE_LABELS[r]}`}
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>

                    {availableRoles.length > 0 && (
                      <div className="flex gap-2 shrink-0">
                        <Select
                          value={selected}
                          onValueChange={v => setPendingRole(p => ({ ...p, [u.id]: v as AppRole }))}
                        >
                          <SelectTrigger className="w-[200px]">
                            <SelectValue placeholder="Add role…" />
                          </SelectTrigger>
                          <SelectContent>
                            {availableRoles.map(r => (
                              <SelectItem key={r} value={r}>{ROLE_LABELS[r]}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Button
                          size="sm"
                          disabled={!selected}
                          onClick={() => selected && grantRole(u.id, selected as AppRole)}
                        >
                          Grant
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default UsersAdmin;
