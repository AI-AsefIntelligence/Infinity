/**
 * PageBuilder — drag-and-drop CMS for the seeded pages.
 *
 * Layout: page list (left) ▸ section list with drag handles (middle) ▸
 * device-toggle iframe preview (right). Each row exposes live toggle,
 * duplicate, delete, and an inline props editor accordion.
 *
 * Workspace is passed in by the route wrapper so we only show pages and
 * blocks that the current admin can edit.
 */
import { useState, useMemo, useEffect } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  GripVertical, Eye, EyeOff, Copy, Trash2, ChevronDown, ChevronRight,
  Loader2, Save, FileText,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

import {
  useCmsPages,
  useCmsSectionsAdmin,
  useCreateSection,
  useDeleteSection,
  useReorderSections,
  useUpdateSection,
  useUpdatePage,
  type CmsSection,
  type CmsPage,
} from '@/hooks/use-cms-pages';
import { getBlock } from '@/components/cms/blockRegistry';
import { AddBlockMenu } from '@/components/cms/AddBlockMenu';
import { PropEditor } from '@/components/cms/PropEditor';
import { PreviewFrame } from '@/components/cms/PreviewFrame';
import type { Workspace } from '@/contexts/AdminAuthContext';

interface Props {
  workspace: Workspace;
}

const PAGE_PUBLIC_PATH: Record<string, string> = {
  homepage: '/',
  'brand-nova': '/the-trinity/nova',
  'brand-ltm': '/the-trinity/live-the-moment',
  'brand-x-force': '/the-trinity/x-force',
  encounter: '/encounter',
  editions: '/editions',
};

// ─────── Sortable section row ───────
interface RowProps {
  section: CmsSection;
  expanded: boolean;
  draft: Record<string, any>;
  isDirty: boolean;
  onToggleExpand: () => void;
  onChangeProps: (next: Record<string, any>) => void;
  onSaveProps: () => void;
  onResetProps: () => void;
  onToggleLive: (live: boolean) => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

const SortableRow = ({
  section, expanded, draft, isDirty,
  onToggleExpand, onChangeProps, onSaveProps, onResetProps,
  onToggleLive, onDuplicate, onDelete,
}: RowProps) => {
  const def = getBlock(section.block_type);
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: section.id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const Icon = def?.icon ?? FileText;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'border border-border rounded-lg bg-card overflow-hidden',
        !section.is_live && 'opacity-60',
      )}
    >
      <div className="flex items-center gap-2 px-3 py-2.5">
        <button
          {...attributes}
          {...listeners}
          className="text-muted-foreground hover:text-foreground cursor-grab active:cursor-grabbing"
          aria-label="Drag to reorder"
        >
          <GripVertical className="w-4 h-4" />
        </button>
        <button onClick={onToggleExpand} className="text-muted-foreground hover:text-foreground">
          {expanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </button>
        <Icon className="w-4 h-4 text-muted-foreground shrink-0" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium truncate">
              {def?.label ?? section.block_type}
            </span>
            {!def && (
              <span className="text-[10px] uppercase text-destructive">Unknown</span>
            )}
            {isDirty && (
              <span className="text-[10px] uppercase text-amber-500">Unsaved</span>
            )}
          </div>
          {def?.description && (
            <p className="text-xs text-muted-foreground truncate">{def.description}</p>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-1.5 mr-1">
            {section.is_live ? <Eye className="w-3.5 h-3.5 text-emerald-500" /> : <EyeOff className="w-3.5 h-3.5 text-muted-foreground" />}
            <Switch checked={section.is_live} onCheckedChange={onToggleLive} />
          </div>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onDuplicate} aria-label="Duplicate">
            <Copy className="w-3.5 h-3.5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={onDelete} aria-label="Delete">
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      {expanded && (
        <div className="px-4 py-4 border-t border-border/60 bg-muted/20 space-y-4">
          {def ? (
            <>
              <PropEditor schema={def.schema} value={draft} onChange={onChangeProps} />
              {def.schema.length > 0 && (
                <div className="flex justify-end gap-2">
                  <Button variant="ghost" size="sm" onClick={onResetProps} disabled={!isDirty}>
                    Reset
                  </Button>
                  <Button size="sm" onClick={onSaveProps} disabled={!isDirty} className="gap-1.5">
                    <Save className="w-3.5 h-3.5" /> Save
                  </Button>
                </div>
              )}
            </>
          ) : (
            <p className="text-xs text-muted-foreground italic">
              Block type "{section.block_type}" is not registered. Remove it or update the registry.
            </p>
          )}
        </div>
      )}
    </div>
  );
};

// ─────── Main editor ───────
const PageBuilder = ({ workspace }: Props) => {
  const { data: pages = [], isLoading: pagesLoading } = useCmsPages();
  const workspacePages = useMemo(() => pages.filter((p) => p.workspace === workspace), [pages, workspace]);

  const [activePageId, setActivePageId] = useState<string | null>(null);
  const activePage: CmsPage | undefined = useMemo(
    () => workspacePages.find((p) => p.id === activePageId),
    [workspacePages, activePageId],
  );

  // Pick first page on load
  useEffect(() => {
    if (!activePageId && workspacePages.length > 0) {
      setActivePageId(workspacePages[0].id);
    }
  }, [workspacePages, activePageId]);

  const { data: sections = [], isLoading: sectionsLoading } = useCmsSectionsAdmin(activePageId ?? undefined);
  const updateSection = useUpdateSection();
  const reorder = useReorderSections();
  const createSection = useCreateSection();
  const deleteSection = useDeleteSection();
  const updatePage = useUpdatePage();

  // Local order shadow so drag feels instant
  const [localOrder, setLocalOrder] = useState<CmsSection[]>([]);
  useEffect(() => { setLocalOrder(sections); }, [sections]);

  // Per-section draft props (so editing doesn't auto-save)
  const [drafts, setDrafts] = useState<Record<string, Record<string, any>>>({});
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setDrafts((prev) => {
      const next = { ...prev };
      for (const s of sections) {
        if (!next[s.id]) next[s.id] = s.props ?? {};
      }
      return next;
    });
  }, [sections]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = async (e: DragEndEvent) => {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const oldIndex = localOrder.findIndex((s) => s.id === active.id);
    const newIndex = localOrder.findIndex((s) => s.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    const next = arrayMove(localOrder, oldIndex, newIndex);
    setLocalOrder(next);
    try {
      await reorder.mutateAsync(next.map((s, i) => ({ id: s.id, sort_order: i })));
      toast.success('Order saved');
    } catch (err: any) {
      toast.error('Failed to save order: ' + err.message);
      setLocalOrder(sections);
    }
  };

  const handleAddBlock = async (blockType: string) => {
    if (!activePageId) return;
    const def = getBlock(blockType);
    if (!def) return;
    try {
      await createSection.mutateAsync({
        page_id: activePageId,
        block_type: blockType,
        props: { ...def.defaultProps },
        sort_order: localOrder.length,
        is_live: true,
      });
      toast.success(`${def.label} added`);
    } catch (err: any) {
      toast.error('Add failed: ' + err.message);
    }
  };

  const handleSaveProps = async (id: string) => {
    try {
      await updateSection.mutateAsync({ id, props: drafts[id] ?? {} });
      toast.success('Saved');
    } catch (err: any) {
      toast.error('Save failed: ' + err.message);
    }
  };

  const handleToggleLive = async (s: CmsSection, live: boolean) => {
    try {
      await updateSection.mutateAsync({ id: s.id, is_live: live });
    } catch (err: any) {
      toast.error('Toggle failed: ' + err.message);
    }
  };

  const handleDuplicate = async (s: CmsSection) => {
    try {
      await createSection.mutateAsync({
        page_id: s.page_id,
        block_type: s.block_type,
        props: { ...(drafts[s.id] ?? s.props) },
        sort_order: localOrder.length,
        is_live: s.is_live,
      });
      toast.success('Duplicated');
    } catch (err: any) {
      toast.error('Duplicate failed: ' + err.message);
    }
  };

  const handleDelete = async (s: CmsSection) => {
    if (!confirm('Delete this section? This cannot be undone.')) return;
    try {
      await deleteSection.mutateAsync(s.id);
      toast.success('Deleted');
    } catch (err: any) {
      toast.error('Delete failed: ' + err.message);
    }
  };

  const handleTogglePublished = async (next: boolean) => {
    if (!activePage) return;
    try {
      await updatePage.mutateAsync({ id: activePage.id, is_published: next });
      toast.success(next ? 'Page published' : 'Page unpublished');
    } catch (err: any) {
      toast.error('Update failed: ' + err.message);
    }
  };

  const previewUrl = activePage ? (PAGE_PUBLIC_PATH[activePage.key] ?? '/') : '/';

  if (pagesLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (workspacePages.length === 0) {
    return (
      <div className="text-center py-20 text-muted-foreground">
        No pages found for this workspace yet.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Page Builder</h1>
        <p className="text-sm text-muted-foreground">
          Drag to reorder, toggle live, and edit each block. Changes go live as soon as you save.
        </p>
      </div>

      <div className="grid grid-cols-12 gap-4 h-[calc(100vh-180px)]">
        {/* Pages rail */}
        <aside className="col-span-12 md:col-span-2 border border-border rounded-lg bg-card p-2 overflow-y-auto">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground px-2 py-1.5">
            Pages
          </div>
          {workspacePages.map((p) => (
            <button
              key={p.id}
              onClick={() => setActivePageId(p.id)}
              className={cn(
                'w-full text-left px-3 py-2 rounded-md text-sm flex items-center gap-2 transition-colors',
                p.id === activePageId
                  ? 'bg-primary/10 text-primary font-medium'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted/50',
              )}
            >
              <FileText className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate flex-1">{p.title}</span>
              {!p.is_published && (
                <span className="text-[9px] uppercase text-amber-500">Draft</span>
              )}
            </button>
          ))}
        </aside>

        {/* Editor column */}
        <section className="col-span-12 md:col-span-5 flex flex-col border border-border rounded-lg bg-card overflow-hidden">
          {activePage && (
            <div className="flex items-center justify-between px-4 py-3 border-b border-border/60">
              <div className="min-w-0">
                <div className="text-sm font-semibold truncate">{activePage.title}</div>
                <div className="text-xs text-muted-foreground">{previewUrl}</div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  Published
                  <Switch checked={activePage.is_published} onCheckedChange={handleTogglePublished} />
                </div>
                <AddBlockMenu workspace={workspace} onAdd={handleAddBlock} />
              </div>
            </div>
          )}
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {sectionsLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
              </div>
            ) : localOrder.length === 0 ? (
              <div className="text-center py-12 text-sm text-muted-foreground">
                No blocks yet. Click <strong>Add block</strong> to start building.
              </div>
            ) : (
              <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                <SortableContext items={localOrder.map((s) => s.id)} strategy={verticalListSortingStrategy}>
                  {localOrder.map((s) => {
                    const draft = drafts[s.id] ?? s.props ?? {};
                    const isDirty = JSON.stringify(draft) !== JSON.stringify(s.props ?? {});
                    return (
                      <SortableRow
                        key={s.id}
                        section={s}
                        expanded={!!expanded[s.id]}
                        draft={draft}
                        isDirty={isDirty}
                        onToggleExpand={() => setExpanded((e) => ({ ...e, [s.id]: !e[s.id] }))}
                        onChangeProps={(next) => setDrafts((d) => ({ ...d, [s.id]: next }))}
                        onSaveProps={() => handleSaveProps(s.id)}
                        onResetProps={() => setDrafts((d) => ({ ...d, [s.id]: s.props ?? {} }))}
                        onToggleLive={(live) => handleToggleLive(s, live)}
                        onDuplicate={() => handleDuplicate(s)}
                        onDelete={() => handleDelete(s)}
                      />
                    );
                  })}
                </SortableContext>
              </DndContext>
            )}
          </div>
        </section>

        {/* Preview column */}
        <section className="col-span-12 md:col-span-5">
          <PreviewFrame url={previewUrl} />
        </section>
      </div>
    </div>
  );
};

export default PageBuilder;
