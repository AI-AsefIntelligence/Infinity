import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Calendar, MapPin } from 'lucide-react';
import platinumKv from '@/assets/event-platinum-nights-loki.jpg';
import { getEventBySlug } from '@/data/events';

const FEATURED_SLUG = 'platinum-nights-firoj-jong';

const FeaturedEventBanner = () => {
  const event = getEventBySlug(FEATURED_SLUG);
  if (!event) return null;

  const eventDate = new Date(event.date).toLocaleDateString('en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <section className="relative px-4 md:px-6 py-10 md:py-16">
      <div className="container mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="relative rounded-3xl overflow-hidden border border-border/40"
          style={{
            background:
              'linear-gradient(135deg, hsl(var(--background)) 0%, hsl(var(--section-mid)) 100%)',
          }}
        >
          {/* Brand glow */}
          <div
            className="absolute inset-0 pointer-events-none opacity-60"
            style={{
              background:
                'radial-gradient(ellipse at top right, hsl(var(--infinity-pink) / 0.25), transparent 60%), radial-gradient(ellipse at bottom left, hsl(var(--infinity-purple) / 0.25), transparent 60%)',
            }}
          />

          <div className="relative grid md:grid-cols-2 gap-0 items-stretch">
            {/* Left: Visual */}
            <div className="relative aspect-[16/10] md:aspect-auto md:min-h-[420px] overflow-hidden">
              <img
                src={platinumKv}
                alt="LOKI Platinum Nights featuring Firoj Jong"
                className="absolute inset-0 w-full h-full object-cover"
                loading="lazy"
              />
              <div
                className="absolute inset-0 md:bg-gradient-to-r"
                style={{
                  background:
                    'linear-gradient(to right, transparent 60%, hsl(var(--background)) 100%)',
                }}
              />
            </div>

            {/* Right: Content */}
            <div className="relative px-6 py-10 md:px-12 md:py-14 flex flex-col justify-center">
              <p
                className="text-[11px] md:text-xs uppercase tracking-[0.35em] mb-3 font-medium"
                style={{ color: 'hsl(var(--infinity-pink))' }}
              >
                Featured Event · X-Force
              </p>
              <h2 className="font-display text-3xl md:text-5xl font-bold tracking-tight mb-3 leading-tight">
                Register here to join the<br />
                <span
                  className="bg-clip-text text-transparent"
                  style={{
                    backgroundImage:
                      'linear-gradient(90deg, hsl(var(--infinity-cyan)), hsl(var(--infinity-purple)), hsl(var(--infinity-pink)))',
                  }}
                >
                  infinite possibilities
                </span>{' '}
                now
              </h2>
              <p className="text-sm md:text-base text-muted-foreground mb-6 max-w-md">
                {event.description}
              </p>

              <div className="flex flex-wrap items-center gap-4 text-xs md:text-sm text-muted-foreground mb-7">
                <span className="inline-flex items-center gap-2">
                  <Calendar className="w-4 h-4" style={{ color: 'hsl(var(--infinity-pink))' }} />
                  {eventDate} · {event.time}
                </span>
                <span className="inline-flex items-center gap-2">
                  <MapPin className="w-4 h-4" style={{ color: 'hsl(var(--infinity-pink))' }} />
                  {event.venue}, {event.city}
                </span>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  to={`/encounter/e/${event.slug}`}
                  className="group inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium text-background transition-all hover:gap-3"
                  style={{
                    background:
                      'linear-gradient(90deg, hsl(var(--infinity-pink)), hsl(var(--infinity-purple)))',
                    boxShadow: '0 10px 30px -10px hsl(var(--infinity-pink) / 0.5)',
                  }}
                >
                  Register Here
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
                <Link
                  to="/encounter"
                  className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium border border-border/60 hover:border-foreground/40 hover:bg-muted/30 transition-colors"
                >
                  All Events
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default FeaturedEventBanner;
