import { useState } from 'react';
import { Calendar as CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PRESETS, type DateRange, type AnalyticsWorkspace } from '@/hooks/use-analytics';

interface Props {
  range: DateRange;
  onRangeChange: (r: DateRange) => void;
  workspace: AnalyticsWorkspace;
  onWorkspaceChange?: (w: AnalyticsWorkspace) => void;
  showWorkspaceFilter?: boolean;
}

const AnalyticsFilters = ({ range, onRangeChange, workspace, onWorkspaceChange, showWorkspaceFilter = true }: Props) => {
  const [preset, setPreset] = useState('7d');
  const [open, setOpen] = useState(false);

  const handlePreset = (key: string) => {
    setPreset(key);
    onRangeChange(PRESETS[key]());
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="inline-flex rounded-md border bg-card p-0.5">
        {Object.entries(PRESETS).map(([key, fn]) => (
          <button
            key={key}
            onClick={() => handlePreset(key)}
            className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors ${
              preset === key ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {fn().label.replace('Last ', '')}
          </button>
        ))}
      </div>

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm" className="gap-2">
            <CalendarIcon className="w-3.5 h-3.5" />
            {format(range.from, 'MMM d')} – {format(range.to, 'MMM d')}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="end">
          <Calendar
            mode="range"
            selected={{ from: range.from, to: range.to }}
            onSelect={(r) => {
              if (r?.from && r?.to) {
                onRangeChange({ from: r.from, to: r.to, label: 'Custom' });
                setPreset('');
                setOpen(false);
              }
            }}
            numberOfMonths={2}
          />
        </PopoverContent>
      </Popover>

      {showWorkspaceFilter && onWorkspaceChange && (
        <Select value={workspace ?? 'all'} onValueChange={(v) => onWorkspaceChange(v === 'all' ? null : (v as AnalyticsWorkspace))}>
          <SelectTrigger className="w-[160px] h-9">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All workspaces</SelectItem>
            <SelectItem value="brands">Brands</SelectItem>
            <SelectItem value="encounter">Encounter</SelectItem>
            <SelectItem value="editions">Editions</SelectItem>
          </SelectContent>
        </Select>
      )}
    </div>
  );
};

export default AnalyticsFilters;
