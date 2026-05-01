import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Mail, Phone, Tag as TagIcon, MessageSquare, Activity, Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import {
  useContact,
  useContactActivity,
  useNotes,
  useAddNote,
  useTags,
  useContactTags,
  useAttachTag,
  useDetachTag,
  useCreateTag,
  type Workspace,
} from '@/hooks/use-crm';
import { useState } from 'react';
import { toast } from 'sonner';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface Props {
  workspace: Workspace;
  basePath: string;
}

const CrmContactDetail = ({ workspace, basePath }: Props) => {
  const { contactId } = useParams<{ contactId: string }>();
  const navigate = useNavigate();
  const { data: contact, isLoading } = useContact(contactId);
  const { data: activity = [] } = useContactActivity(contactId);
  const { data: notes = [] } = useNotes(contactId);
  const { data: tags = [] } = useTags(workspace);
  const { data: contactTags = [] } = useContactTags(contactId);
  const addNote = useAddNote();
  const attachTag = useAttachTag();
  const detachTag = useDetachTag();
  const createTag = useCreateTag(workspace);
  const [noteBody, setNoteBody] = useState('');
  const [newTag, setNewTag] = useState('');

  if (isLoading) return <div className="p-6 text-muted-foreground">Loading…</div>;
  if (!contact) return <div className="p-6 text-muted-foreground">Contact not found</div>;

  const submitNote = async () => {
    if (!noteBody.trim() || !contactId) return;
    try {
      await addNote.mutateAsync({ contact_id: contactId, workspace, body: noteBody.trim() });
      setNoteBody('');
      toast.success('Note added');
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const handleAttachTag = async (tagId: string) => {
    if (!contactId) return;
    try {
      await attachTag.mutateAsync({ contact_id: contactId, tag_id: tagId });
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const handleCreateTag = async () => {
    if (!newTag.trim()) return;
    try {
      await createTag.mutateAsync({ name: newTag.trim() });
      setNewTag('');
      toast.success('Tag created');
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const availableTags = tags.filter(t => !contactTags.some((ct: any) => ct.id === t.id));

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" onClick={() => navigate(`${basePath}/customers`)}>
        <ArrowLeft className="w-4 h-4 mr-2" /> Back
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: identity + tags + notes */}
        <div className="space-y-4">
          <Card className="p-5">
            <h2 className="text-lg font-semibold mb-1">
              {[contact.first_name, contact.last_name].filter(Boolean).join(' ') || 'Unnamed contact'}
            </h2>
            <div className="text-sm text-muted-foreground space-y-1">
              <div className="flex items-center gap-2"><Mail className="w-4 h-4" /> {contact.email}</div>
              {contact.phone && (
                <div className="flex items-center gap-2"><Phone className="w-4 h-4" /> {contact.phone}</div>
              )}
            </div>
            <div className="grid grid-cols-3 gap-2 mt-4 text-center">
              <div>
                <div className="text-xs text-muted-foreground">Orders</div>
                <div className="font-semibold">{contact.total_orders}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Tickets</div>
                <div className="font-semibold">{contact.total_tickets}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Spent</div>
                <div className="font-semibold">{Number(contact.total_spent).toLocaleString()} BDT</div>
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2 mb-3">
              <TagIcon className="w-4 h-4" />
              <h3 className="font-semibold">Tags</h3>
            </div>
            <div className="flex flex-wrap gap-2 mb-3">
              {contactTags.length === 0 && (
                <span className="text-xs text-muted-foreground">No tags yet</span>
              )}
              {contactTags.map((t: any) => (
                <Badge
                  key={t.id}
                  className="gap-1"
                  style={{ backgroundColor: t.color + '22', color: t.color, borderColor: t.color + '55' }}
                  variant="outline"
                >
                  {t.name}
                  <button
                    onClick={() => contactId && detachTag.mutate({ contact_id: contactId, tag_id: t.id })}
                    className="ml-1 hover:opacity-70"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
            </div>
            {availableTags.length > 0 && (
              <Select onValueChange={handleAttachTag}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue placeholder="Add existing tag…" />
                </SelectTrigger>
                <SelectContent>
                  {availableTags.map(t => (
                    <SelectItem key={t.id} value={t.id}>
                      {t.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            <div className="flex gap-2 mt-2">
              <Input
                placeholder="New tag name"
                value={newTag}
                onChange={e => setNewTag(e.target.value)}
                className="h-8 text-xs"
              />
              <Button size="sm" variant="outline" onClick={handleCreateTag}>
                <Plus className="w-3 h-3" />
              </Button>
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2 mb-3">
              <MessageSquare className="w-4 h-4" />
              <h3 className="font-semibold">Notes</h3>
            </div>
            <Textarea
              placeholder="Internal note…"
              value={noteBody}
              onChange={e => setNoteBody(e.target.value)}
              className="mb-2"
              rows={2}
            />
            <Button size="sm" onClick={submitNote} disabled={addNote.isPending}>
              Add note
            </Button>
            <div className="mt-4 space-y-3">
              {notes.length === 0 && (
                <p className="text-xs text-muted-foreground">No notes yet</p>
              )}
              {notes.map((n: any) => (
                <div key={n.id} className="text-sm border-l-2 border-primary/40 pl-3">
                  <p>{n.body}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {new Date(n.created_at).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right: timeline */}
        <Card className="p-5 lg:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-4 h-4" />
            <h3 className="font-semibold">Activity timeline</h3>
            <Badge variant="outline" className="ml-auto">{activity.length}</Badge>
          </div>
          {activity.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No activity recorded yet. Page views, orders, tickets, and messages will appear here.
            </p>
          ) : (
            <ol className="relative border-l border-border pl-5 space-y-4">
              {activity.map((a: any) => (
                <li key={a.id} className="relative">
                  <span className="absolute -left-[27px] top-1.5 w-3 h-3 rounded-full bg-primary/60 border-2 border-background" />
                  <div className="text-xs uppercase tracking-wider text-muted-foreground">
                    {a.activity_type.replace(/_/g, ' ')}
                  </div>
                  <div className="text-sm">{a.title ?? '—'}</div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(a.occurred_at).toLocaleString()}
                    {a.workspace && ` · ${a.workspace}`}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </Card>
      </div>
    </div>
  );
};

export default CrmContactDetail;
