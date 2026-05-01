import { useState } from 'react';
import { Plus, ListIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { useLists, useCreateList, type Workspace } from '@/hooks/use-crm';
import { toast } from 'sonner';

interface Props { workspace: Workspace }

const CrmLists = ({ workspace }: Props) => {
  const { data: lists = [], isLoading } = useLists(workspace);
  const create = useCreateList(workspace);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');

  const handleCreate = async () => {
    if (!name.trim()) return toast.error('Name required');
    try {
      await create.mutateAsync({ name: name.trim(), description: desc.trim() || undefined });
      toast.success('List created');
      setOpen(false);
      setName('');
      setDesc('');
    } catch (e: any) { toast.error(e.message); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-display font-bold">Lists</h1>
          <p className="text-sm text-muted-foreground">Static contact lists</p>
        </div>
        <Button onClick={() => setOpen(true)}><Plus className="w-4 h-4 mr-2" /> New list</Button>
      </div>

      {isLoading ? <p className="text-muted-foreground">Loading…</p> : lists.length === 0 ? (
        <Card className="p-12 text-center">
          <ListIcon className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p className="text-muted-foreground">No lists yet.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {lists.map((l: any) => (
            <Card key={l.id} className="p-5">
              <h3 className="font-semibold mb-1">{l.name}</h3>
              {l.description && <p className="text-xs text-muted-foreground">{l.description}</p>}
              <p className="text-xs text-muted-foreground mt-2">Created {new Date(l.created_at).toLocaleDateString()}</p>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>New list</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <Input placeholder="List name" value={name} onChange={e => setName(e.target.value)} />
            <Textarea placeholder="Description (optional)" value={desc} onChange={e => setDesc(e.target.value)} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={handleCreate}>Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CrmLists;
