/**
 * The design system's icon set: one name → one Lucide icon (24px, 1.5 stroke).
 * Astro uses @lucide/astro; React islands use lucide-react with the same names.
 */
export const ICON_NAMES = [
	'search', 'user', 'bag', 'heart', 'menu',
	'grid', 'chevron-left', 'chevron-right', 'chevron-up', 'chevron-down',
	'plus', 'minus', 'close', 'customize', 'secure-bag',
	'truck', 'shield', 'refresh', 'gift', 'star',
	'share', 'bookmark', 'eye', 'eye-off',
	'lock', 'arrow-left', 'arrow-right',
	'check', 'alert', 'loader',
] as const;

export type IconName = (typeof ICON_NAMES)[number];

export const ICON_STROKE = 1.5;
