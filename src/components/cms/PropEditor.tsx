/**
 * PropEditor — renders form fields for a block based on its FieldSchema.
 * Keeps changes in local draft state; parent calls `onChange` with a new
 * props object that can be saved.
 */
import { useState } from 'react';
import type { FieldSchema } from './blockRegistry';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { ImageUploadField } from '@/components/admin/ImageUploadField';
import { Plus, Trash2 } from 'lucide-react';

interface Props {
  schema: FieldSchema[];
  value: Record<string, any>;
  onChange: (next: Record<string, any>) => void;
}

const Field = ({
  field, value, onChange,
}: { field: FieldSchema; value: any; onChange: (v: any) => void }) => {
  switch (field.type) {
    case 'text':
    case 'link':
      return (
        <Input
          value={value ?? ''}
          placeholder={field.placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      );
    case 'textarea':
      return (
        <Textarea
          value={value ?? ''}
          rows={4}
          placeholder={field.placeholder}
          onChange={(e) => onChange(e.target.value)}
        />
      );
    case 'number':
      return (
        <Input
          type="number"
          value={value ?? ''}
          onChange={(e) => onChange(Number(e.target.value))}
        />
      );
    case 'boolean':
      return <Switch checked={!!value} onCheckedChange={onChange} />;
    case 'select':
      return (
        <Select value={String(value ?? '')} onValueChange={onChange}>
          <SelectTrigger>
            <SelectValue placeholder="Select…" />
          </SelectTrigger>
          <SelectContent>
            {field.options?.map((o) => (
              <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      );
    case 'image':
      return (
        <ImageUploadField
          value={value ?? ''}
          onChange={onChange}
          label=""
        />
      );
    case 'list-images': {
      const items: any[] = Array.isArray(value) ? value : [];
      return (
        <div className="space-y-3">
          {items.map((item, idx) => (
            <div key={idx} className="border border-border/40 rounded-md p-3 space-y-2">
              {field.itemFields?.map((sub) => (
                <div key={sub.key}>
                  <Label className="text-xs">{sub.label}</Label>
                  <Field
                    field={sub}
                    value={item[sub.key]}
                    onChange={(v) => {
                      const next = [...items];
                      next[idx] = { ...next[idx], [sub.key]: v };
                      onChange(next);
                    }}
                  />
                </div>
              ))}
              <Button
                size="sm"
                variant="ghost"
                onClick={() => onChange(items.filter((_, i) => i !== idx))}
                className="text-destructive"
              >
                <Trash2 className="w-3.5 h-3.5 mr-1" /> Remove
              </Button>
            </div>
          ))}
          <Button
            size="sm"
            variant="outline"
            onClick={() => onChange([...items, {}])}
          >
            <Plus className="w-3.5 h-3.5 mr-1" /> Add image
          </Button>
        </div>
      );
    }
    default:
      return null;
  }
};

export const PropEditor = ({ schema, value, onChange }: Props) => {
  if (!schema.length) {
    return (
      <p className="text-xs text-muted-foreground italic">
        This block has no editable properties.
      </p>
    );
  }
  return (
    <div className="space-y-4">
      {schema.map((f) => (
        <div key={f.key} className="space-y-1.5">
          <Label className="text-xs uppercase tracking-wide text-muted-foreground">
            {f.label}
          </Label>
          <Field
            field={f}
            value={value[f.key]}
            onChange={(v) => onChange({ ...value, [f.key]: v })}
          />
        </div>
      ))}
    </div>
  );
};

export default PropEditor;
