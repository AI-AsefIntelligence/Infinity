/**
 * PreviewFrame — renders a managed page in an iframe with a device-size
 * toggle (desktop / tablet / mobile).
 *
 * The iframe loads the public URL with `?cms_preview=1` so the page can
 * (optionally) render draft sections in the future. Today, the renderer
 * already shows live sections only — drafts are visualised via the editor's
 * own list, and saving a draft keeps the live preview unchanged.
 */
import { useState } from 'react';
import { Monitor, Tablet, Smartphone, RefreshCw, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const DEVICES = {
  desktop: { label: 'Desktop', icon: Monitor, width: '100%', maxWidth: 1440 },
  tablet:  { label: 'Tablet',  icon: Tablet,  width: 820,    maxWidth: 820  },
  mobile:  { label: 'Mobile',  icon: Smartphone, width: 390, maxWidth: 390  },
} as const;
type Device = keyof typeof DEVICES;

export const PreviewFrame = ({ url }: { url: string }) => {
  const [device, setDevice] = useState<Device>('desktop');
  const [reloadKey, setReloadKey] = useState(0);

  return (
    <div className="flex flex-col h-full bg-muted/30 rounded-lg border border-border/40 overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-border/40 bg-card">
        <div className="flex items-center gap-1">
          {(Object.keys(DEVICES) as Device[]).map((d) => {
            const Icon = DEVICES[d].icon;
            return (
              <Button
                key={d}
                variant={device === d ? 'secondary' : 'ghost'}
                size="sm"
                className="h-8 gap-1.5"
                onClick={() => setDevice(d)}
                aria-label={DEVICES[d].label}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="text-xs hidden sm:inline">{DEVICES[d].label}</span>
              </Button>
            );
          })}
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0"
            onClick={() => setReloadKey((k) => k + 1)}
            aria-label="Refresh preview"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </Button>
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center h-8 w-8 rounded-md hover:bg-muted text-muted-foreground"
            aria-label="Open in new tab"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Frame */}
      <div className="flex-1 overflow-auto p-4 flex items-start justify-center">
        <div
          className={cn(
            'transition-all duration-300 bg-background rounded-md shadow-lg overflow-hidden border border-border/40',
            device !== 'desktop' && 'mx-auto',
          )}
          style={{
            width: typeof DEVICES[device].width === 'number'
              ? `${DEVICES[device].width}px`
              : DEVICES[device].width,
            maxWidth: '100%',
            height: '100%',
            minHeight: 600,
          }}
        >
          <iframe
            key={reloadKey}
            src={url}
            title="Page preview"
            className="w-full h-full border-0"
            style={{ minHeight: 600 }}
          />
        </div>
      </div>
    </div>
  );
};

export default PreviewFrame;
