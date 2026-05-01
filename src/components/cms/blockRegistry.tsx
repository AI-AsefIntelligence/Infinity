/**
 * Block Registry — central catalog of every editable section that can be
 * placed on a CMS-managed page.
 *
 * Each entry defines:
 *  - component:     the React component to render on the public site
 *  - defaultProps:  shape used when the editor inserts a new block
 *  - schema:        prop editor field metadata (drives the right-side panel)
 *  - workspaces:    which workspaces are allowed to use this block (optional)
 *  - icon / label:  UI for the "+ Add block" picker
 */
import {
  Type, Image as ImageIcon, Quote, Layout, Sparkles, Newspaper,
  CalendarDays, ShoppingBag, Mail, Megaphone, Boxes, Star,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import HeroSection from '@/components/HeroSection';
import FeaturedEventBanner from '@/components/FeaturedEventBanner';
import HomepageBanner from '@/components/HomepageBanner';
import TrinitySection from '@/components/TrinitySection';
import DefineStyleSection from '@/components/DefineStyleSection';

import HeroBlock from '@/components/blocks/HeroBlock';
import EditorialText from '@/components/blocks/EditorialText';
import QuoteBlock from '@/components/blocks/QuoteBlock';
import MediaGallery from '@/components/blocks/MediaGallery';
import CTABand from '@/components/blocks/CTABand';
import SplitFeature from '@/components/blocks/SplitFeature';
import NewsletterModule from '@/components/blocks/NewsletterModule';
import ProductCarousel from '@/components/blocks/ProductCarousel';
import EventCarousel from '@/components/blocks/EventCarousel';

import { useTrendingProducts, useNewProducts, useFeaturedEvents } from '@/services/api/hooks';
import { getProductsByBrand } from '@/data/products';
import { getEventsByBrand } from '@/data/events';

import type { ComponentType } from 'react';

export type FieldType =
  | 'text'
  | 'textarea'
  | 'image'
  | 'select'
  | 'number'
  | 'boolean'
  | 'list-images'
  | 'link';

export interface FieldSchema {
  key: string;
  label: string;
  type: FieldType;
  options?: { value: string; label: string }[];
  placeholder?: string;
  /** dot path like `items[].src` for list editing */
  itemFields?: FieldSchema[];
}

export interface BlockDefinition {
  type: string;
  label: string;
  description: string;
  icon: LucideIcon;
  component: ComponentType<any>;
  /** Wraps component for adapting CMS props → component props. Defaults to identity. */
  adapt?: (props: any, ctx: { brandSlug?: string }) => any;
  defaultProps: Record<string, any>;
  schema: FieldSchema[];
  /** Which page workspaces this block can be added to. Empty/undefined = all. */
  workspaces?: ('brands' | 'encounter' | 'editions')[];
  /** When true the block has no editable fields (e.g. dynamic homepage modules). */
  fixed?: boolean;
}

// ── Wrapper: HeroSection needs an onNavigate prop; supply a no-op for safety ──
const HeroSectionAdapter = () => <HeroSection onNavigate={() => {}} />;

// ── Smart product carousel: pulls trending or new from API ──
const ProductCarouselSmart = ({
  title,
  subtitle,
  source,
}: { title: string; subtitle?: string; source: 'trending' | 'new' }) => {
  const { data: trending = [] } = useTrendingProducts();
  const { data: newDrops = [] } = useNewProducts();
  const products = source === 'new' ? newDrops : trending;
  return <ProductCarousel title={title} subtitle={subtitle} products={products} />;
};

// ── Smart event carousel: featured or by brand ──
const EventCarouselSmart = ({
  title,
  subtitle,
  source,
  brand,
}: { title: string; subtitle?: string; source: 'featured' | 'brand'; brand?: string }) => {
  const { data: featured = [] } = useFeaturedEvents();
  const events = source === 'brand' && brand ? getEventsByBrand(brand) : featured;
  return <EventCarousel title={title} subtitle={subtitle} events={events} />;
};

// ── Brand-scoped product carousel ──
const BrandProductCarousel = ({ title, subtitle }: { title: string; subtitle?: string }, ctx?: { brandSlug?: string }) => {
  const products = ctx?.brandSlug ? getProductsByBrand(ctx.brandSlug) : [];
  return <ProductCarousel title={title} subtitle={subtitle} products={products} />;
};

export const blockRegistry: Record<string, BlockDefinition> = {
  // ─────────── Composite homepage modules (fixed, just toggle on/off) ───────────
  hero_infinity: {
    type: 'hero_infinity',
    label: 'Infinity Hero',
    description: 'Animated infinity loop with parallax sparkles',
    icon: Sparkles,
    component: HeroSectionAdapter,
    defaultProps: {},
    schema: [],
    fixed: true,
    workspaces: ['brands'],
  },
  featured_event: {
    type: 'featured_event',
    label: 'Featured Event Banner',
    description: 'Highlighted event card with CTA',
    icon: Megaphone,
    component: FeaturedEventBanner,
    defaultProps: {},
    schema: [],
    fixed: true,
    workspaces: ['brands'],
  },
  homepage_banner_carousel: {
    type: 'homepage_banner_carousel',
    label: 'Brand Banner Carousel',
    description: 'Auto-scrolling Trinity banners (managed in Banners admin)',
    icon: ImageIcon,
    component: HomepageBanner,
    defaultProps: {},
    schema: [],
    fixed: true,
    workspaces: ['brands'],
  },
  trinity_collective: {
    type: 'trinity_collective',
    label: 'Trinity Collective',
    description: 'Three brand cards with scroll-synced overlay',
    icon: Boxes,
    component: TrinitySection,
    defaultProps: {},
    schema: [],
    fixed: true,
    workspaces: ['brands'],
  },
  define_style: {
    type: 'define_style',
    label: 'Define Your Style',
    description: 'Two video cards with scroll reveal',
    icon: Star,
    component: DefineStyleSection,
    defaultProps: {},
    schema: [],
    fixed: true,
    workspaces: ['brands'],
  },

  // ─────────── Generic reusable blocks ───────────
  hero: {
    type: 'hero',
    label: 'Hero',
    description: 'Title, subtitle, background image/video',
    icon: Layout,
    component: HeroBlock,
    defaultProps: {
      title: 'New Hero',
      subtitle: 'Add a compelling subtitle',
      image: '',
      height: 'large',
      overlay: true,
    },
    schema: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'subtitle', label: 'Subtitle', type: 'text' },
      { key: 'image', label: 'Background image', type: 'image' },
      { key: 'video', label: 'Background video URL', type: 'text', placeholder: 'optional .mp4 URL' },
      { key: 'height', label: 'Height', type: 'select', options: [
        { value: 'medium', label: 'Medium (50vh)' },
        { value: 'large', label: 'Large (70vh)' },
        { value: 'full', label: 'Full screen' },
      ] },
      { key: 'overlay', label: 'Dark overlay', type: 'boolean' },
    ],
  },
  editorial_text: {
    type: 'editorial_text',
    label: 'Editorial Text',
    description: 'Centered heading + body copy',
    icon: Newspaper,
    component: EditorialText,
    defaultProps: { heading: 'Section heading', body: 'Body copy goes here.', align: 'center', size: 'default' },
    schema: [
      { key: 'heading', label: 'Heading', type: 'text' },
      { key: 'body', label: 'Body', type: 'textarea' },
      { key: 'align', label: 'Align', type: 'select', options: [
        { value: 'center', label: 'Center' }, { value: 'left', label: 'Left' },
      ] },
      { key: 'size', label: 'Size', type: 'select', options: [
        { value: 'default', label: 'Default' }, { value: 'large', label: 'Large' },
      ] },
    ],
  },
  quote: {
    type: 'quote',
    label: 'Quote',
    description: 'Pull quote with author',
    icon: Quote,
    component: QuoteBlock,
    defaultProps: { quote: 'A memorable quote.', author: 'Author Name', role: '' },
    schema: [
      { key: 'quote', label: 'Quote', type: 'textarea' },
      { key: 'author', label: 'Author', type: 'text' },
      { key: 'role', label: 'Role / title', type: 'text' },
    ],
  },
  media_gallery: {
    type: 'media_gallery',
    label: 'Media Gallery',
    description: 'Grid of images',
    icon: ImageIcon,
    component: MediaGallery,
    defaultProps: { items: [], columns: 3 },
    schema: [
      { key: 'columns', label: 'Columns', type: 'select', options: [
        { value: '2', label: '2' }, { value: '3', label: '3' },
      ] },
      { key: 'items', label: 'Images', type: 'list-images', itemFields: [
        { key: 'src', label: 'Image', type: 'image' },
        { key: 'alt', label: 'Alt text', type: 'text' },
      ] },
    ],
    adapt: (props) => ({
      ...props,
      columns: typeof props.columns === 'string' ? Number(props.columns) : props.columns,
    }),
  },
  cta_band: {
    type: 'cta_band',
    label: 'CTA Band',
    description: 'Call-to-action with gradient button',
    icon: Megaphone,
    component: CTABand,
    defaultProps: {
      title: 'Ready to join?',
      subtitle: 'Take the next step.',
      buttonText: 'Get Started',
      buttonLink: '/',
    },
    schema: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'subtitle', label: 'Subtitle', type: 'text' },
      { key: 'buttonText', label: 'Button text', type: 'text' },
      { key: 'buttonLink', label: 'Button link', type: 'link' },
    ],
  },
  split_feature: {
    type: 'split_feature',
    label: 'Split Feature',
    description: 'Image + text side-by-side',
    icon: Layout,
    component: SplitFeature,
    defaultProps: {
      heading: 'Feature heading',
      body: 'Body copy here.',
      image: '',
      imagePosition: 'right',
    },
    schema: [
      { key: 'heading', label: 'Heading', type: 'text' },
      { key: 'body', label: 'Body', type: 'textarea' },
      { key: 'image', label: 'Image', type: 'image' },
      { key: 'imagePosition', label: 'Image position', type: 'select', options: [
        { value: 'right', label: 'Right' }, { value: 'left', label: 'Left' },
      ] },
    ],
  },
  newsletter: {
    type: 'newsletter',
    label: 'Newsletter',
    description: 'Email capture module',
    icon: Mail,
    component: NewsletterModule,
    defaultProps: { variant: 'section' },
    schema: [
      { key: 'variant', label: 'Variant', type: 'select', options: [
        { value: 'section', label: 'Full section' }, { value: 'inline', label: 'Inline' },
      ] },
    ],
  },
  product_carousel: {
    type: 'product_carousel',
    label: 'Product Carousel',
    description: 'Horizontal scrollable product list',
    icon: ShoppingBag,
    component: ProductCarouselSmart,
    defaultProps: { title: 'Featured Products', subtitle: '', source: 'trending' },
    schema: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'subtitle', label: 'Subtitle', type: 'text' },
      { key: 'source', label: 'Source', type: 'select', options: [
        { value: 'trending', label: 'Trending' }, { value: 'new', label: 'New drops' },
      ] },
    ],
  },
  event_carousel: {
    type: 'event_carousel',
    label: 'Event Carousel',
    description: 'Horizontal scrollable event list',
    icon: CalendarDays,
    component: EventCarouselSmart,
    defaultProps: { title: 'Upcoming Events', subtitle: '', source: 'featured', brand: '' },
    schema: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'subtitle', label: 'Subtitle', type: 'text' },
      { key: 'source', label: 'Source', type: 'select', options: [
        { value: 'featured', label: 'Featured' }, { value: 'brand', label: 'By brand' },
      ] },
      { key: 'brand', label: 'Brand (if source = By brand)', type: 'select', options: [
        { value: 'nova', label: 'Nova' },
        { value: 'live-the-moment', label: 'Live The Moment' },
        { value: 'x-force', label: 'X-Force' },
      ] },
    ],
  },
  brand_products: {
    type: 'brand_products',
    label: 'Brand Products',
    description: 'Auto-loads products for the current brand page',
    icon: ShoppingBag,
    component: BrandProductCarousel,
    defaultProps: { title: 'Editions', subtitle: '' },
    schema: [
      { key: 'title', label: 'Title', type: 'text' },
      { key: 'subtitle', label: 'Subtitle', type: 'text' },
    ],
    workspaces: ['brands'],
  },
};

export const blockList = (workspace?: string) =>
  Object.values(blockRegistry).filter(
    (b) => !b.workspaces || !workspace || b.workspaces.includes(workspace as any),
  );

export const getBlock = (type: string): BlockDefinition | undefined => blockRegistry[type];
