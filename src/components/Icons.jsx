// ─────────────────────────────────────────────────────────────────────────────
// Icons.jsx — Auto-loading SVGs from the public folder via CSS Masks
// ─────────────────────────────────────────────────────────────────────────────

// This helper component loads the raw SVG file from your public folder and uses 
// it as a CSS mask so Tailwind text colors apply perfectly without inline XML.
const SvgIcon = ({ name, className }) => (
  <span
    className={className}
    style={{
      WebkitMaskImage: `url('/svgs/${name}.svg')`,
      maskImage: `url('/svgs/${name}.svg')`,
      WebkitMaskSize: 'contain',
      maskSize: 'contain',
      WebkitMaskRepeat: 'no-repeat',
      maskRepeat: 'no-repeat',
      WebkitMaskPosition: 'center',
      maskPosition: 'center',
      backgroundColor: 'currentColor' // Inherits Tailwind text color (e.g., text-mystic-mint)
    }}
  />
);

export const ArrowPathIcon = ({ className }) => <SvgIcon name="arrow-path" className={className} />;
export const ArrowTrendingUpIcon = ({ className }) => <SvgIcon name="arrow-trending-up" className={className} />;
export const ChartPieIcon = ({ className }) => <SvgIcon name="chart-pie" className={className} />;
export const ChevronDownIcon = ({ className }) => <SvgIcon name="chevron-down" className={className} />;
export const ChevronLeftIcon = ({ className }) => <SvgIcon name="chevron-left" className={className} />;
export const ChevronRightIcon = ({ className }) => <SvgIcon name="chevron-right" className={className} />;
export const ChevronUpIcon = ({ className }) => <SvgIcon name="chevron-up" className={className} />;
export const ChevronUpSolidIcon = ({ className }) => <SvgIcon name="chevron-up-solid" className={className} />;
export const Cog8ToothIcon = ({ className }) => <SvgIcon name="cog-8-tooth" className={className} />;
export const Cube16SolidIcon = ({ className }) => <SvgIcon name="cube-16-solid" className={className} />;
export const LinkIcon = ({ className }) => <SvgIcon name="link" className={className} />;
export const LinkSolidIcon = ({ className }) => <SvgIcon name="link-solid" className={className} />;
export const SearchIcon = ({ className }) => <SvgIcon name="search" className={className} />;
export const XMarkIcon = ({ className }) => <SvgIcon name="x-mark" className={className} />;