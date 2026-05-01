/**
 * AddBlockMenu — popover that lists blocks available for the page's workspace
 * and inserts the chosen block at the requested position.
 */
import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { blockList } from './blockRegistry';

interface Props {
  workspace: 'brands' | 'encounter' | 'editions';
  onAdd: (blockType: string) => void;
}

export const AddBlockMenu = ({ workspace, onAdd }: Props) => {
  const [open, setOpen] = useState(false);
  const blocks = blockList(workspace);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Plus className="w-4 h-4" /> Add block
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-2" align="start">
        <div className="grid grid-cols-1 gap-1 max-h-96 overflow-y-auto">
          {blocks.map((b) => {
            const Icon = b.icon;
            return (
              <button
                key={b.type}
                onClick={() => { onAdd(b.type); setOpen(false); }}
                className="flex items-start gap-3 px-3 py-2.5 rounded-md text-left hover:bg-muted/60 transition-colors"
              >
                <Icon className="w-5 h-5 text-muted-foreground mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <div className="text-sm font-medium">{b.label}</div>
                  <div className="text-xs text-muted-foreground line-clamp-2">{b.description}</div>
                </div>
              </button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default AddBlockMenu;
