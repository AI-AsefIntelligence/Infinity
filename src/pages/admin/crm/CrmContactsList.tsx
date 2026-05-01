import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Users, Mail, ShoppingBag, Ticket } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useContacts, type Workspace } from '@/hooks/use-crm';
import { Skeleton } from '@/components/ui/skeleton';

interface Props {
  workspace: Workspace;
  basePath: string; // e.g. /admin/brands/crm
}

const CrmContactsList = ({ workspace, basePath }: Props) => {
  const [search, setSearch] = useState('');
  const { data: contacts, isLoading } = useContacts(workspace, search);
  const navigate = useNavigate();

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-display font-bold">Customers</h1>
          <p className="text-sm text-muted-foreground">
            {isLoading ? 'Loading…' : `${contacts?.length ?? 0} contacts in ${workspace}`}
          </p>
        </div>
      </div>

      <div className="relative mb-6 max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search by email or name…"
          className="pl-10"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      <div className="rounded-lg border border-border overflow-hidden bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted/30 text-xs uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="text-left p-3">Contact</th>
              <th className="text-left p-3">Source</th>
              <th className="text-left p-3">Brands</th>
              <th className="text-right p-3">Orders</th>
              <th className="text-right p-3">Tickets</th>
              <th className="text-right p-3">Spent</th>
              <th className="text-left p-3">Subscribed</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <tr key={i} className="border-t border-border">
                  <td className="p-3" colSpan={7}>
                    <Skeleton className="h-6 w-full" />
                  </td>
                </tr>
              ))
            ) : (contacts ?? []).length === 0 ? (
              <tr>
                <td colSpan={7} className="p-12 text-center text-muted-foreground">
                  <Users className="w-10 h-10 mx-auto mb-3 opacity-40" />
                  No contacts yet for this workspace.
                </td>
              </tr>
            ) : (
              (contacts ?? []).map(c => (
                <tr
                  key={c.id}
                  className="border-t border-border hover:bg-muted/30 cursor-pointer"
                  onClick={() => navigate(`${basePath}/customers/${c.id}`)}
                >
                  <td className="p-3">
                    <div className="font-medium">
                      {[c.first_name, c.last_name].filter(Boolean).join(' ') || '—'}
                    </div>
                    <div className="text-xs text-muted-foreground flex items-center gap-1">
                      <Mail className="w-3 h-3" />
                      {c.email}
                    </div>
                  </td>
                  <td className="p-3">
                    <Badge variant="outline" className="text-[10px] uppercase">
                      {c.source ?? 'manual'}
                    </Badge>
                  </td>
                  <td className="p-3">
                    <div className="flex gap-1 flex-wrap">
                      {c.brand_affinity.length === 0 ? (
                        <span className="text-muted-foreground text-xs">—</span>
                      ) : (
                        c.brand_affinity.map(b => (
                          <Badge key={b} variant="secondary" className="text-[10px]">
                            {b}
                          </Badge>
                        ))
                      )}
                    </div>
                  </td>
                  <td className="p-3 text-right tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <ShoppingBag className="w-3 h-3 text-muted-foreground" />
                      {c.total_orders}
                    </span>
                  </td>
                  <td className="p-3 text-right tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Ticket className="w-3 h-3 text-muted-foreground" />
                      {c.total_tickets}
                    </span>
                  </td>
                  <td className="p-3 text-right tabular-nums">
                    {Number(c.total_spent).toLocaleString()} BDT
                  </td>
                  <td className="p-3">
                    {c.is_subscribed ? (
                      <Badge className="bg-green-500/15 text-green-400 border-green-500/30">Yes</Badge>
                    ) : (
                      <Badge variant="outline">No</Badge>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CrmContactsList;
