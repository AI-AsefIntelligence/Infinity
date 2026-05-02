import { useEffect, useRef, useCallback, useState } from "react";
import { motion, useScroll, useTransform, useMotionValue, useSpring } from "framer-motion";
import { Link } from "react-router-dom";
import ScrollReveal from "@/components/ScrollReveal";
import MagneticButton from "@/components/MagneticButton";
import { useSiteContent, contentToMap } from "@/hooks/use-cms";

interface HeroSectionProps {
  onNavigate: (section: string) => void;
}

// ─── Unified sparkle system: path + free particles ───
interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  hue: number;
  life: number;
  mode: "path" | "free"; // path = on infinity, free = floating
  pathAngle: number; // used when mode === "path"
  throwTimer: number; // cooldown before it can be thrown again
}

const TOTAL_PARTICLES = 100;
const PATH_PARTICLES = 40;
const FREE_PARTICLES = TOTAL_PARTICLES - PATH_PARTICLES;

const UnifiedHeroCanvas = ({
  mouseX,
  mouseY,
}: {
  mouseX: number;
  mouseY: number;
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const timeRef = useRef(0);
  const particlesRef = useRef<Particle[]>([]);
  const mouseRef = useRef({ x: mouseX, y: mouseY });

  // Keep mouse ref updated without re-creating effect
  mouseRef.current = { x: mouseX, y: mouseY };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    let w = 0, h = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    // Initialize particles
    if (particlesRef.current.length === 0) {
      const particles: Particle[] = [];
      // Path particles
      for (let i = 0; i < PATH_PARTICLES; i++) {
        particles.push({
          x: 0, y: 0,
          vx: 0, vy: 0,
          size: Math.random() * 2 + 1.5,
          hue: Math.random() * 360,
          life: Math.random(),
          mode: "path",
          pathAngle: (i / PATH_PARTICLES) * Math.PI * 2,
          throwTimer: 0,
        });
      }
      // Free particles
      for (let i = 0; i < FREE_PARTICLES; i++) {
        particles.push({
          x: Math.random() * 2000,
          y: Math.random() * 1200,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
          size: Math.random() * 2.5 + 0.5,
          hue: Math.random() * 360,
          life: Math.random(),
          mode: "free",
          pathAngle: 0,
          throwTimer: 0,
        });
      }
      particlesRef.current = particles;
    }

    // Helper: get position on infinity path
    const getInfinityPos = (angle: number, t: number, cx: number, cy: number, scaleX: number, scaleY: number) => {
      const denom = 1 + Math.sin(angle) * Math.sin(angle);
      let x = (Math.cos(angle) / denom) * scaleX;
      let y = (Math.sin(angle) * Math.cos(angle) / denom) * scaleY;
      x += Math.sin(angle * 3 + t * 2) * 6;
      y += Math.cos(angle * 2 + t * 1.5) * 4;
      return { x: cx + x, y: cy + y };
    };

    const draw = () => {
      timeRef.current += 0.008;
      const t = timeRef.current;
      const mouse = mouseRef.current;
      ctx.clearRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h / 2;
      const scaleX = Math.min(w * 0.42, 500);
      const scaleY = Math.min(h * 0.45, 420);
      const mx = (mouse.x - 0.5) * 30;
      const my = (mouse.y - 0.5) * 20;

      // ── Helper: build infinity path points ──
      const buildPath = (offset: number): { x: number; y: number }[] => {
        const pts: { x: number; y: number }[] = [];
        const steps = 150; // Restore step count for smoothness
        const phase = t * 0.5 + offset;
        for (let i = 0; i <= steps; i++) {
          const angle = (i / steps) * Math.PI * 2;
          const denom = 1 + Math.sin(angle) * Math.sin(angle);
          let x = (Math.cos(angle) / denom) * scaleX;
          let y = (Math.sin(angle) * Math.cos(angle) / denom) * scaleY;
          x += Math.sin(angle * 3 + phase * 4) * 8 * Math.sin(t + offset);
          y += Math.cos(angle * 2 + phase * 3) * 6 * Math.cos(t * 1.3 + offset);
          const distFromMouse = Math.hypot((cx + x) / w - mouse.x, (cy + y) / h - mouse.y);
          const push = Math.max(0, 1 - distFromMouse * 3) * 25;
          x += mx * push * 0.3;
          y += my * push * 0.3;
          pts.push({ x: cx + x, y: cy + y });
        }
        return pts;
      };

      const strokePath = (pts: { x: number; y: number }[]) => {
        if (pts.length < 2) return;
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        // Use quadratic curves through midpoints for smooth edges
        for (let i = 0; i < pts.length - 1; i++) {
          const midX = (pts[i].x + pts[i + 1].x) / 2;
          const midY = (pts[i].y + pts[i + 1].y) / 2;
          ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
        }
        // Close smoothly back to start
        ctx.quadraticCurveTo(
          pts[pts.length - 1].x, pts[pts.length - 1].y,
          (pts[pts.length - 1].x + pts[0].x) / 2,
          (pts[pts.length - 1].y + pts[0].y) / 2
        );
        ctx.stroke();
      };

      // ── Draw infinity path with smooth glow (using shadowBlur) ──
      const pts = buildPath(0);
      
      // Dynamic gradient
      const hue1 = (t * 55) % 360;
      const hue2 = (hue1 + 90) % 360;
      const hue3 = (hue1 + 180) % 360;
      const hue4 = (hue1 + 270) % 360;
      const grad = ctx.createLinearGradient(cx - scaleX, cy, cx + scaleX, cy);
      grad.addColorStop(0, `hsl(${hue1}, 100%, 72%)`);
      grad.addColorStop(0.25, `hsl(${hue2}, 100%, 68%)`);
      grad.addColorStop(0.5, `hsl(${hue3}, 100%, 72%)`);
      grad.addColorStop(0.75, `hsl(${hue4}, 100%, 68%)`);
      grad.addColorStop(1, `hsl(${hue1}, 100%, 72%)`);

      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      // Pass 1: Crisp gradient stroke
      ctx.save();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = grad;
      ctx.lineWidth = 4;
      strokePath(pts);
      ctx.restore();

      // Pass 2: Sharp white core
      ctx.save();
      ctx.globalAlpha = 0.95;
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.4;
      strokePath(pts);
      ctx.restore();

      // ── Check if mouse is near infinity path ──
      const mousePixelX = mouse.x * w;
      const mousePixelY = mouse.y * h;
      let mouseNearInfinity = false;
      // Sample a few points on the path to check proximity
      for (let i = 0; i < 16; i++) {
        const sampleAngle = (i / 16) * Math.PI * 2;
        const pos = getInfinityPos(sampleAngle, t, cx, cy, scaleX, scaleY);
        if (Math.hypot(pos.x - mousePixelX, pos.y - mousePixelY) < 120) {
          mouseNearInfinity = true;
          break;
        }
      }

      // ── Occasionally throw a path particle to free when hovering ──
      if (mouseNearInfinity && Math.random() < 0.08) {
        // Find a path particle near mouse to throw
        const pathParticles = particlesRef.current.filter(p => p.mode === "path" && p.throwTimer <= 0);
        if (pathParticles.length > 20) { // keep at least 20 on path
          // Pick the one closest to mouse
          let closest: Particle | null = null;
          let closestDist = Infinity;
          for (const p of pathParticles) {
            const pos = getInfinityPos(p.pathAngle + t * 1.5, t, cx, cy, scaleX, scaleY);
            const d = Math.hypot(pos.x - mousePixelX, pos.y - mousePixelY);
            if (d < closestDist && d < 150) {
              closestDist = d;
              closest = p;
            }
          }
          if (closest) {
            const pos = getInfinityPos(closest.pathAngle + t * 1.5, t, cx, cy, scaleX, scaleY);
            // Throw direction: away from mouse
            const throwDx = pos.x - mousePixelX;
            const throwDy = pos.y - mousePixelY;
            const throwDist = Math.hypot(throwDx, throwDy) || 1;
            const speed = 3 + Math.random() * 4;
            closest.mode = "free";
            closest.x = pos.x;
            closest.y = pos.y;
            closest.vx = (throwDx / throwDist) * speed + (Math.random() - 0.5) * 2;
            closest.vy = (throwDy / throwDist) * speed + (Math.random() - 0.5) * 2;
            closest.throwTimer = 300; // frames before it can return
          }
        }
      }

      // ── Reclaim: free particles slowly return to path when far and timer expired ──
      const freeParticles = particlesRef.current.filter(p => p.mode === "free");
      const pathCount = TOTAL_PARTICLES - freeParticles.length;
      if (pathCount < PATH_PARTICLES) {
        for (const p of freeParticles) {
          if (p.throwTimer > 0) { p.throwTimer--; continue; }
          // If far from mouse and slow, reclaim it
          const dToMouse = Math.hypot(p.x / w - mouse.x, p.y / h - mouse.y);
          const speed = Math.hypot(p.vx, p.vy);
          if (dToMouse > 0.3 && speed < 1) {
            p.mode = "path";
            p.pathAngle = Math.random() * Math.PI * 2;
            p.throwTimer = 0;
            if (particlesRef.current.filter(pp => pp.mode === "free").length <= FREE_PARTICLES) break;
          }
        }
      }

      // ── Cross-section clash: particles near the center crossing scatter automatically ──
      const crossX = cx;
      const crossY = cy;
      const crossRadius = Math.min(scaleX, scaleY) * 0.12; // zone around center crossing
      
      const pathParticlesAll = particlesRef.current.filter(p => p.mode === "path" && p.throwTimer <= 0);
      // Collect particles currently in the cross-section zone
      const inCrossSection: Particle[] = [];
      for (const p of pathParticlesAll) {
        const pos = getInfinityPos(p.pathAngle + t * 1.5, t, cx, cy, scaleX, scaleY);
        if (Math.hypot(pos.x - crossX, pos.y - crossY) < crossRadius) {
          inCrossSection.push(p);
        }
      }
      
      // When 2+ particles are near the crossing, randomly scatter some outward
      if (inCrossSection.length >= 2 && Math.random() < 0.15) {
        const toThrow = inCrossSection[Math.floor(Math.random() * inCrossSection.length)];
        // Keep at least 20 path particles
        if (pathParticlesAll.length > 20) {
          const pos = getInfinityPos(toThrow.pathAngle + t * 1.5, t, cx, cy, scaleX, scaleY);
          // Scatter in a random direction from center
          const scatterAngle = Math.random() * Math.PI * 2;
          const speed = 4 + Math.random() * 5;
          toThrow.mode = "free";
          toThrow.x = pos.x;
          toThrow.y = pos.y;
          toThrow.vx = Math.cos(scatterAngle) * speed;
          toThrow.vy = Math.sin(scatterAngle) * speed;
          toThrow.throwTimer = 250;
        }
      }

      // ── Draw all particles ──
      for (const p of particlesRef.current) {
        p.hue = (p.hue + 0.3) % 360;

        if (p.mode === "path") {
          // Move along infinity path
          p.pathAngle += 0.02;
          const pos = getInfinityPos(p.pathAngle + t * 1.5, t, cx, cy, scaleX, scaleY);
          p.x = pos.x;
          p.y = pos.y;

          const alpha = 0.4 + Math.sin(t * 2 + p.pathAngle * 3) * 0.3;
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = `hsl(${p.hue}, 95%, 75%)`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          // Free floating particle
          // Mouse repulsion
          const dx = p.x / w - mouse.x;
          const dy = p.y / h - mouse.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 0.15 && dist > 0) {
            const force = (0.15 - dist) * 2;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
          }

          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.98;
          p.vy *= 0.98;
          p.life = (Math.sin(t * 10 + p.hue * 0.01) + 1) / 2;
          if (p.throwTimer > 0) p.throwTimer--;

          // Wrap around
          if (p.x < 0) p.x = w;
          if (p.x > w) p.x = 0;
          if (p.y < 0) p.y = h;
          if (p.y > h) p.y = 0;

          ctx.save();
          ctx.globalAlpha = 0.4 + p.life * 0.5;
          ctx.fillStyle = `hsl(${p.hue}, 90%, 72%)`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      animRef.current = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
    />
  );
};

// ─── Main Hero Section ───
const HeroSection = ({ onNavigate }: HeroSectionProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const [mousePos, setMousePos] = useState({ x: 0.5, y: 0.5 });
  const [pixelMouse, setPixelMouse] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const [isCtaHovered, setIsCtaHovered] = useState(false);

  // Smooth springs for parallax
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const smoothX = useSpring(mx, { damping: 30, stiffness: 100 });
  const smoothY = useSpring(my, { damping: 30, stiffness: 100 });

  // Parallax transforms
  const layer1X = useTransform(smoothX, [0, 1], [20, -20]);
  const layer1Y = useTransform(smoothY, [0, 1], [15, -15]);
  const layer2X = useTransform(smoothX, [0, 1], [-10, 10]);
  const layer2Y = useTransform(smoothY, [0, 1], [-8, 8]);
  const layer3X = useTransform(smoothX, [0, 1], [8, -8]);
  const layer3Y = useTransform(smoothY, [0, 1], [6, -6]);

  // Scroll parallax
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const scrollOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const scrollScale = useTransform(scrollYProgress, [0, 1], [1, 0.9]);
  const scrollY = useTransform(scrollYProgress, [0, 1], [0, -120]);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (!sectionRef.current) return;

      const target = e.target as HTMLElement | null;
      if (target?.closest("[data-hero-cta='true']")) {
        setIsHovering(false);
        return;
      }

      const rect = sectionRef.current.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      mx.set(x);
      my.set(y);
      setMousePos({ x, y });
      setPixelMouse({ x: e.clientX - rect.left, y: e.clientY - rect.top });
      setIsHovering(true);
    },
    [mx, my]
  );

  const handleMouseLeave = useCallback(() => {
    setIsHovering(false);
  }, []);

  // Mask size based on hover
  const maskSize = isHovering && !isCtaHovered ? 220 : 0;

  // CMS content
  const { data: heroContent } = useSiteContent('hero');
  const hcm = heroContent ? contentToMap(heroContent) : {};
  const ht = hcm['hero'] ?? {};

  const HeroTagline = () => (
    <div className="absolute bottom-24 sm:bottom-28 md:bottom-32 left-0 right-0 z-20 flex flex-col items-center text-center px-4 pointer-events-none">
      <motion.p
        className="font-body text-xs sm:text-sm md:text-base tracking-[0.3em] sm:tracking-[0.5em] text-muted-foreground uppercase"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.6 }}
      >
        {ht['tagline'] ?? 'Towards infinite possibilities'}
      </motion.p>
      <motion.p
        className="hidden md:block font-body text-xs tracking-[0.3em] text-muted-foreground/50 uppercase mt-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.2 }}
      >
        {ht['cursor_hint'] ?? 'move cursor to reveal'}
      </motion.p>

      {/* Hero CTA — Register for infinite experience */}
      <motion.div
        data-hero-cta="true"
        className="mt-6 sm:mt-8 flex flex-col items-center gap-2 pointer-events-auto relative z-40"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 1.6 }}
        onMouseEnter={() => {
          setIsCtaHovered(true);
          setIsHovering(false);
        }}
        onMouseLeave={() => setIsCtaHovered(false)}
      >
        <Link
          to="/signup"
          aria-label="Register for the infinite experience — limited slots"
          className="group relative btn-infinity rounded-full px-6 sm:px-9 py-3 sm:py-3.5 text-[11px] sm:text-sm font-display font-semibold tracking-[0.18em] sm:tracking-[0.22em] uppercase bg-background text-foreground inline-flex items-center gap-2 sm:gap-3 overflow-hidden cursor-pointer"
        >
          <span
            aria-hidden
            className="absolute inset-0 rounded-full opacity-60 blur-md -z-10 animate-pulse pointer-events-none"
            style={{
              background:
                "linear-gradient(135deg, hsl(var(--primary)/0.55), hsl(var(--secondary)/0.45), hsl(var(--infinity-pink)/0.55))",
            }}
          />
          <span className="relative pointer-events-none">Register for the infinite experience</span>
          <span aria-hidden className="relative text-base sm:text-lg leading-none transition-transform duration-300 group-hover:translate-x-1 pointer-events-none">
            →
          </span>
        </Link>
        <motion.span
          className="font-body text-[10px] sm:text-[11px] tracking-[0.32em] text-muted-foreground/60 uppercase"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 2 }}
        >
          Limited slots available
        </motion.span>
      </motion.div>
    </div>
  );

  return (
    <>
    <section
      ref={sectionRef}
      id="ground-zero"
      className="relative h-screen flex flex-col items-center justify-center overflow-hidden bg-background"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* ── Layer 0: Solid background ── */}
      <div className="absolute inset-0 bg-background" />

      {/* ── Unified sparkle + infinity canvas ── */}
      <motion.div
        className="absolute inset-0"
        style={{ x: layer2X, y: layer2Y, scale: scrollScale, opacity: scrollOpacity }}
      >
        <UnifiedHeroCanvas mouseX={mousePos.x} mouseY={mousePos.y} />
      </motion.div>

      {/* ── Layer 3: INFINITY text revealed by cursor mask ── */}
      <motion.div
        className="absolute inset-0 z-[5] pointer-events-none"
        style={{ x: layer3X, y: layer3Y, opacity: scrollOpacity }}
      >
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{
            WebkitMaskImage: `radial-gradient(circle ${maskSize}px at ${pixelMouse.x}px ${pixelMouse.y}px, black 30%, transparent 100%)`,
            maskImage: `radial-gradient(circle ${maskSize}px at ${pixelMouse.x}px ${pixelMouse.y}px, black 30%, transparent 100%)`,
            transition: isHovering ? "none" : "mask-size 0.5s ease-out, -webkit-mask-size 0.5s ease-out",
          }}
        >
          {/* Clean background behind text — no blur */}
          <div className="absolute inset-0 bg-background/40" />
          <h1
            className="relative font-display font-black text-[clamp(5rem,18vw,16rem)] leading-[0.85] tracking-[-0.04em] select-none"
            style={{
              background: "linear-gradient(135deg, hsl(var(--primary)), hsl(var(--secondary)), hsl(var(--infinity-pink)), hsl(var(--primary)))",
              backgroundSize: "300% 300%",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              animation: "gradient-shift 4s ease infinite",
            }}
          >
            INFINITY
          </h1>
        </div>
      </motion.div>

      {/* ── Layer 4: Tagline only ── */}
      <HeroTagline />


      {/* ── Scroll indicator ── */}
      <motion.div
        className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-10"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.5, duration: 0.8 }}
      >
        <span className="text-[10px] tracking-[0.4em] text-muted-foreground font-display font-bold uppercase">
          Scroll
        </span>
        <div className="w-5 h-8 rounded-full border border-muted-foreground/30 flex items-start justify-center p-1">
          <div className="w-1 h-1 rounded-full bg-foreground animate-scroll-bounce" />
        </div>
      </motion.div>

      {/* Bottom fade — subtle */}
      <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-background/80 to-transparent z-[3] pointer-events-none" />
    </section>

    {/* ── Below-fold reveal section ── */}
    <section className="relative z-10 flex flex-col items-center text-center py-16 md:py-24 bg-background px-4">
      {/* Sub-brands - scroll-synced 3D from left */}
      <ScrollReveal
        className="flex flex-wrap items-center justify-center gap-3 sm:gap-6"
        offsetY={60}
        offsetX={-120}
        rotateY={40}
        blur={16}
      >
        {[
          { name: "NOVA", route: "/the-trinity/nova" },
          { name: "LIVE THE MOMENT", route: "/the-trinity/live-the-moment" },
          { name: "XFORCE", route: "/the-trinity/x-force" },
        ].map((brand, i) => (
          <span key={brand.name} className="flex items-center gap-3 sm:gap-6">
            {i > 0 && <span className="w-px h-4 bg-muted-foreground/30" />}
            <Link
              to={brand.route}
              className="text-[10px] sm:text-xs font-display font-bold tracking-[0.15em] sm:tracking-[0.3em] text-foreground/60 hover:text-primary transition-colors cursor-pointer"
              data-magnetic
            >
              {brand.name}
            </Link>
          </span>
        ))}
      </ScrollReveal>

      {/* Editions & Encounter buttons - scroll-synced 3D from left */}
      <ScrollReveal
        className="flex items-center gap-5 mt-10"
        offsetY={60}
        offsetX={-120}
        rotateY={40}
        blur={16}
      >
        <MagneticButton strength={0.4}>
          <Link
            to="/editions"
            className="btn-infinity rounded-full px-8 py-3 text-sm font-medium tracking-wide bg-background/80 text-foreground transition-all inline-block"
          >
            {ht['cta_editions'] ?? 'EDITIONS'}
          </Link>
        </MagneticButton>
        <MagneticButton strength={0.4}>
          <Link
            to="/encounter"
            className="btn-infinity rounded-full px-8 py-3 text-sm font-medium tracking-wide bg-background/80 text-foreground transition-all inline-block"
          >
            {ht['cta_encounter'] ?? 'ENCOUNTER'}
          </Link>
        </MagneticButton>
      </ScrollReveal>
    </section>
    </>
  );
};

export default HeroSection;
