import { useState } from 'react';
import { Plus, Filter, Trash2, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { useSegments, useSaveSegment, type Workspace, type SegmentRule, type SegmentRules } from '@/hooks/use-crm';
import { toast } from 'sonner';

interface Props {
  workspace: Workspace;
}

const FIELDS = [
  { value: 'is_subscribed', label: 'Subscribed' },
  { value: 'source', label: 'Source' },
  { value: 'brand_affinity', label: 'Brand affinity' },
  { value: 'total_orders', label: 'Total orders' },
  { value: 'total_spent', label: 'Total spent' },
  { value: 'total_tickets', label: 'Total tickets' },
];
const OPS: { value: SegmentRule['op']; label: string }[] = [
  { value: 'eq', label: 'equals' },
  { value: 'neq', label: 'not equals' },
  { value: 'contains', label: 'contains' },
  { value: 'gt', label: 'greater than' },
  { value: 'lt', label: 'less than' },
  { value: 'in', label: 'is in' },
];

const CrmSegments = ({ workspace }: Props) => {
  const { data: segments = [], isLoading } = useSegments(workspace);
  const save = useSaveSegment(workspace);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<{
    id?: string;
    name: string;
    description: string;
    rules: SegmentRules;
  } | null>(null);

  const openNew = () => {
    setEditing({ name: '', description: '', rules: { match: 'all', rules: [{ field: 'is_subscribed', op: 'eq', value: 'true' }] } });
    setOpen(true);
  };

  const openEdit = (s: any) => {
    setEditing({ id: s.id, name: s.name, description: s.description ?? '', rules: s.rules });
    setOpen(true);
  };

  const updateRule = (i: number, patch: Partial<SegmentRule>) => {
    if (!editing) return;
    const rules = [...editing.rules.rules];
    rules[i] = { ...rules[i], ...patch };
    setEditing({ ...editing, rules: { ...editing.rules, rules } });
  };

  const addRule = () => {
    if (!editing) return;
    setEditing({
      ...editing,
      rules: { ...editing.rules, rules: [...editing.rules.rules, { field: 'source', op: 'eq', value: '' }] },
    });
  };

  const removeRule = (i: number) => {
    if (!editing) return;
    const rules = editing.rules.rules.filter((_, idx) => idx !== i);
    setEditing({ ...editing, rules: { ...editing.rules, rules } });
  };

  const handleSave = async () => {
    if (!editing?.name.trim()) return toast.error('Name required');
    try {
      await save.mutateAsync(editing);
      toast.success('Segment saved');
      setOpen(false);
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-display font-bold">Segments</h1>
          <p className="text-sm text-muted-foreground">Rule-based dynamic audiences</p>
        </div>
        <Button onClick={openNew}>
          <Plus className="w-4 h-4 mr-2" /> New segment
        </Button>
      </div>

      {isLoading ? (
        <p className="text-muted-foreground">Loading…</p>
      ) : segments.length === 0 ? (
        <Card className="p-12 text-center">
          <Filter className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p className="text-muted-foreground">No segments yet.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {segments.map((s: any) => (
            <Card key={s.id} className="p-5 cursor-pointer hover:border-primary/40" onClick={() => openEdit(s)}>
              <h3 className="font-semibold mb-1">{s.name}</h3>
              {s.description && <p className="text-xs text-muted-foreground mb-2">{s.description}</p>}
              <Badge variant="outline" className="text-[10px]">
                {s.rules?.match ?? 'all'} of {s.rules?.rules?.length ?? 0} rules
              </Badge>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing?.id ? 'Edit segment' : 'New segment'}</DialogTitle>
          </DialogHeader>
          {editing && (
            <div className="space-y-4">
              <Input
                placeholder="Segment name"
                value={editing.name}
                onChange={e => setEditing({ ...editing, name: e.target.value })}
              />
              <Textarea
                placeholder="Description (optional)"
                value={editing.description}
                onChange={e => setEditing({ ...editing, description: e.target.value })}
              />
              <div className="flex items-center gap-2 text-sm">
                Match
                <Select
                  value={editing.rules.match}
                  onValueChange={v =>
                    setEditing({ ...editing, rules: { ...editing.rules, match: v as 'all' | 'any' } })
                  }
                >
                  <SelectTrigger className="w-24 h-8"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">all</SelectItem>
                    <SelectItem value="any">any</SelectItem>
                  </SelectContent>
                </Select>
                of the following:
              </div>
              <div className="space-y-2">
                {editing.rules.rules.map((r, i) => (
                  <div key={i} className="flex gap-2">
                    <Select value={r.field} onValueChange={v => updateRule(i, { field: v })}>
                      <SelectTrigger className="w-40 h-9"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {FIELDS.map(f => <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <Select value={r.op} onValueChange={v => updateRule(i, { op: v as SegmentRule['op'] })}>
                      <SelectTrigger className="w-32 h-9"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {OPS.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <Input
                      placeholder="value"
                      className="h-9 flex-1"
                      value={r.value}
                      onChange={e => updateRule(i, { value: e.target.value })}
                    />
                    <Button variant="ghost" size="icon" onClick={() => removeRule(i)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
              <Button variant="outline" size="sm" onClick={addRule}>
                <Plus className="w-3 h-3 mr-1" /> Add rule
              </Button>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={save.isPending}>
              <Save className="w-4 h-4 mr-2" /> Save segment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CrmSegments;
