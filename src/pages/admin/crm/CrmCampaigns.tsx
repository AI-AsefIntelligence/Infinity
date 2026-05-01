import { useState } from 'react';
import { Plus, Mail, Send, Pencil, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { useCampaigns, useSaveCampaign, useLists, useSegments, type Workspace } from '@/hooks/use-crm';
import { toast } from 'sonner';

interface Props { workspace: Workspace }

const statusStyle: Record<string, string> = {
  draft: 'bg-muted text-muted-foreground',
  scheduled: 'bg-primary/15 text-primary border-primary/30',
  sending: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30',
  sent: 'bg-green-500/15 text-green-400 border-green-500/30',
  failed: 'bg-destructive/15 text-destructive border-destructive/30',
};

const CrmCampaigns = ({ workspace }: Props) => {
  const { data: campaigns = [], isLoading } = useCampaigns(workspace);
  const { data: lists = [] } = useLists(workspace);
  const { data: segments = [] } = useSegments(workspace);
  const save = useSaveCampaign(workspace);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<any>(null);

  const openNew = () => {
    setForm({ name: '', channel: 'email', subject: '', body_html: '', audience_kind: 'list', audience_id: '', status: 'draft' });
    setOpen(true);
  };
  const openEdit = (c: any) => { setForm(c); setOpen(true); };

  const handleSave = async (status?: string) => {
    if (!form.name) return toast.error('Name required');
    if (form.channel === 'email' && !form.subject) return toast.error('Subject required');
    try {
      await save.mutateAsync({ ...form, status: status ?? form.status });
      toast.success(status === 'scheduled' ? 'Campaign scheduled' : 'Saved as draft');
      setOpen(false);
    } catch (e: any) { toast.error(e.message); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-display font-bold">Messaging</h1>
          <p className="text-sm text-muted-foreground">Email campaigns and broadcasts</p>
        </div>
        <Button onClick={openNew}><Plus className="w-4 h-4 mr-2" /> New campaign</Button>
      </div>

      {isLoading ? <p className="text-muted-foreground">Loading…</p> : campaigns.length === 0 ? (
        <Card className="p-12 text-center">
          <Mail className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p className="text-muted-foreground mb-4">No campaigns yet. Provider wiring will be enabled in a later phase.</p>
          <Button variant="outline" onClick={openNew}>Create your first draft</Button>
        </Card>
      ) : (
        <div className="space-y-2">
          {campaigns.map((c: any) => (
            <Card key={c.id} className="p-4 flex items-center gap-4 cursor-pointer hover:border-primary/40" onClick={() => openEdit(c)}>
              <Mail className="w-5 h-5 text-muted-foreground shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="font-medium truncate">{c.name}</div>
                <div className="text-xs text-muted-foreground truncate">{c.subject ?? '—'}</div>
              </div>
              <Badge variant="outline" className="text-[10px] uppercase">{c.channel}</Badge>
              <Badge className={`text-[10px] uppercase border ${statusStyle[c.status] ?? ''}`}>{c.status}</Badge>
              <div className="text-xs text-muted-foreground tabular-nums">
                {c.sent_count}/{c.recipients_count}
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle>{form?.id ? 'Edit campaign' : 'New campaign'}</DialogTitle></DialogHeader>
          {form && (
            <div className="space-y-3">
              <Input placeholder="Campaign name" value={form.name ?? ''} onChange={e => setForm({ ...form, name: e.target.value })} />
              <div className="grid grid-cols-2 gap-3">
                <Select value={form.channel} onValueChange={v => setForm({ ...form, channel: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="email">Email</SelectItem>
                    <SelectItem value="sms">SMS (coming soon)</SelectItem>
                    <SelectItem value="whatsapp">WhatsApp (coming soon)</SelectItem>
                    <SelectItem value="push">Push (coming soon)</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={form.audience_kind} onValueChange={v => setForm({ ...form, audience_kind: v, audience_id: '' })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="list">Static list</SelectItem>
                    <SelectItem value="segment">Dynamic segment</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Select value={form.audience_id ?? ''} onValueChange={v => setForm({ ...form, audience_id: v })}>
                <SelectTrigger><SelectValue placeholder={`Select ${form.audience_kind}`} /></SelectTrigger>
                <SelectContent>
                  {(form.audience_kind === 'list' ? lists : segments).map((a: any) => (
                    <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.channel === 'email' && (
                <Input placeholder="Subject line" value={form.subject ?? ''} onChange={e => setForm({ ...form, subject: e.target.value })} />
              )}
              <Textarea
                placeholder={form.channel === 'email' ? 'Email body (HTML allowed)' : 'Message body'}
                rows={8}
                value={form.body_html ?? ''}
                onChange={e => setForm({ ...form, body_html: e.target.value })}
              />
            </div>
          )}
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button variant="outline" onClick={() => handleSave('draft')}>
              <Pencil className="w-4 h-4 mr-2" /> Save draft
            </Button>
            <Button onClick={() => handleSave('scheduled')}>
              <Clock className="w-4 h-4 mr-2" /> Schedule
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CrmCampaigns;
