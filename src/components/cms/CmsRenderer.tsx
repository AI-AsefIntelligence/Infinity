/**
 * CmsRenderer — renders an ordered list of CMS sections by mapping each
 * section.block_type → a component from the block registry.
 *
 * Usage:
 *   <CmsRenderer pageKey="homepage" fallback={<HardcodedHomepage/>} />
 *
 * If the page has zero live sections (e.g. fresh install), renders the
 * `fallback` prop so the public site never goes blank.
 */
import { useCmsSections } from '@/hooks/use-cms-pages';
import { getBlock } from './blockRegistry';
import type { CmsSection } from '@/hooks/use-cms-pages';
import type { ReactNode } from 'react';

interface Props {
  pageKey: string;
  fallback?: ReactNode;
  /** Brand slug, passed to brand-aware blocks like brand_products */
  brandSlug?: string;
  /** Override sections (used by editor preview) */
  sectionsOverride?: CmsSection[];
}

export const CmsRenderer = ({ pageKey, fallback, brandSlug, sectionsOverride }: Props) => {
  const { data: fetched, isLoading } = useCmsSections(pageKey);
  const sections = sectionsOverride ?? fetched ?? [];

  if (!sectionsOverride && isLoading) return null;
  if (sections.length === 0) return <>{fallback ?? null}</>;

  return (
    <>
      {sections
        .filter((s) => s.is_live)
        .map((section) => {
          const def = getBlock(section.block_type);
          if (!def) {
            return (
              <div
                key={section.id}
                className="px-6 py-4 text-xs text-muted-foreground border border-dashed border-border/40 rounded-md mx-6 my-4"
              >
                Unknown block: {section.block_type}
              </div>
            );
          }
          const Comp = def.component;
          const props = def.adapt
            ? def.adapt(section.props ?? {}, { brandSlug })
            : section.props ?? {};
          return <Comp key={section.id} {...props} />;
        })}
    </>
  );
};

export default CmsRenderer;
