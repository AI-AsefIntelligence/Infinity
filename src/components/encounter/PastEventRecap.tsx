import { useState, useEffect, useCallback } from 'react';
import { X, ChevronLeft, ChevronRight, Play, Sparkles } from 'lucide-react';
import type { Event, EventVideo } from '@/types';

interface Props {
  event: Event;
}

const kindLabel: Record<string, string> = {
  recap: 'Highlight Recap',
  reel: 'Trendy Reel',
  interview: 'Artist Interview',
  clip: 'Clip',
};

const PastEventRecap = ({ event }: Props) => {
  const gallery = event.gallery ?? [];
  const videos: EventVideo[] = event.videos ?? [];
  const recap = event.recapUrl || videos.find(v => v.kind === 'recap')?.url;
  const otherVideos = videos.filter(v => v.url !== recap);

  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [activeVideo, setActiveVideo] = useState<EventVideo | null>(null);

  const close = useCallback(() => {
    setLightboxIdx(null);
    setActiveVideo(null);
  }, []);

  const next = useCallback(() => {
    if (lightboxIdx === null) return;
    setLightboxIdx((lightboxIdx + 1) % gallery.length);
  }, [lightboxIdx, gallery.length]);

  const prev = useCallback(() => {
    if (lightboxIdx === null) return;
    setLightboxIdx((lightboxIdx - 1 + gallery.length) % gallery.length);
  }, [lightboxIdx, gallery.length]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (lightboxIdx === null && !activeVideo) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') prev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, activeVideo, close, next, prev]);

  return (
    <div className="space-y-12">
      {/* Recap hero video */}
      {recap && (
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-4 h-4 text-primary" />
            <h2 className="font-display font-semibold text-xl">Event Recap</h2>
          </div>
          <div className="relative rounded-2xl overflow-hidden bg-black aspect-video border border-border/30">
            <video
              src={recap}
              controls
              playsInline
              poster={gallery[0]}
              className="w-full h-full object-cover"
            />
          </div>
        </section>
      )}

      {/* Other videos */}
      {otherVideos.length > 0 && (
        <section>
          <h2 className="font-display font-semibold text-xl mb-4">Moments in motion</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {otherVideos.map((v, i) => (
              <button
                key={i}
                onClick={() => setActiveVideo(v)}
                className="group relative aspect-[9/12] rounded-xl overflow-hidden bg-muted border border-border/30 hover:border-primary/50 transition-colors"
              >
                <video
                  src={v.url}
                  muted
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-14 h-14 rounded-full bg-white/15 backdrop-blur-md border border-white/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Play className="w-5 h-5 text-white fill-white ml-0.5" />
                  </div>
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-3 text-left">
                  <p className="text-[10px] uppercase tracking-widest text-white/70">
                    {kindLabel[v.kind ?? 'clip'] ?? 'Clip'}
                  </p>
                  <p className="text-sm font-medium text-white">{v.title}</p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Photo gallery — masonry */}
      {gallery.length > 0 && (
        <section>
          <div className="flex items-end justify-between mb-4">
            <h2 className="font-display font-semibold text-xl">Photo gallery</h2>
            <span className="text-xs text-muted-foreground">{gallery.length} photos</span>
          </div>
          <div className="columns-2 md:columns-3 lg:columns-4 gap-3 [column-fill:_balance]">
            {gallery.map((src, i) => (
              <button
                key={i}
                onClick={() => setLightboxIdx(i)}
                className="block w-full mb-3 break-inside-avoid rounded-lg overflow-hidden bg-muted group relative"
              >
                <img
                  src={src}
                  alt={`${event.title} photo ${i + 1}`}
                  loading="lazy"
                  className="w-full h-auto object-cover group-hover:scale-[1.02] transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Lightbox */}
      {lightboxIdx !== null && gallery[lightboxIdx] && (
        <div
          className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={close}
        >
          <button
            onClick={close}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); prev(); }}
            className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
            aria-label="Previous"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <img
            src={gallery[lightboxIdx]}
            alt={`${event.title} photo ${lightboxIdx + 1}`}
            className="max-h-[90vh] max-w-[90vw] object-contain rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
          <button
            onClick={(e) => { e.stopPropagation(); next(); }}
            className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
            aria-label="Next"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-xs text-white/70 tabular-nums">
            {lightboxIdx + 1} / {gallery.length}
          </div>
        </div>
      )}

      {/* Video modal */}
      {activeVideo && (
        <div
          className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={close}
        >
          <button
            onClick={close}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
          <video
            src={activeVideo.url}
            controls
            autoPlay
            playsInline
            className="max-h-[90vh] max-w-[90vw] rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
};

export default PastEventRecap;
