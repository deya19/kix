/**
 * Mock data for the /design-system sheet ONLY. Never import this from a real page.
 * Product names, prices and photos come from kix-assets/kix-assets/kix-catalog.
 * Values marked `demo` have no data source yet and exist only to show a primitive state.
 */
import type { ProductCardData } from '../components/ui/ProductCard.astro';

/** Brand color specimens: tokens by CSS var, hex shown as the label. */
export const brandColors = [
	{ name: 'Primary', token: '--color-primary', hex: '#E10600' },
	{ name: 'Black', token: '--color-ink', hex: '#111111' },
	{ name: 'Background', token: '--color-background', hex: '#F7F1E9' },
	{ name: 'Surface', token: '--color-surface', hex: '#EDE3DB' },
	{ name: 'Text Secondary', token: '--color-text-secondary', hex: '#6B7280' },
	{ name: 'Success', token: '--color-success', hex: '#2F6B3A' },
	{ name: 'Warning', token: '--color-warning', hex: '#F6A21A' },
	{ name: 'Info', token: '--color-info', hex: '#2563EB' },
	{ name: 'Sale', token: '--color-sale', hex: '#FF6B6B' },
	{ name: 'Border', token: '--color-border', hex: '#E5E7EB' },
];

export const typeScale = [
	{ name: 'Display', spec: '56/64' },
	{ name: 'H1', spec: '40/48' },
	{ name: 'H2', spec: '32/40' },
	{ name: 'H3', spec: '24/32' },
	{ name: 'Body', spec: '16/24' },
	{ name: 'Small', spec: '14/20' },
	{ name: 'Caption', spec: '12/16' },
];

export const navLinks = ['Men', 'Women', 'Kids', 'Customize', 'Membership'].map((label) => ({
	label: label.toUpperCase(),
	href: `/${label.toLowerCase()}`,
}));

export const breadcrumb = [
	{ label: 'Home', href: '/' },
	{ label: 'Men', href: '/men' },
	{ label: 'Kix Meridian Premium', href: '/product/kix-meridian-premium' },
	{ label: 'Customize' },
];

export const sportChips = ['All', 'Running', 'Basketball', 'Skate', 'Training', 'Lifestyle'];

/** `rating` and the sale `compareAtPrice` are demo: no reviews or sale prices exist yet. */
export const productCards: ProductCardData[] = [
	{
		name: 'Kix Court 1 Retro',
		href: '/product/kix-court-1-retro',
		image: { src: '/design-system/court-1-retro-team-red-white.webp', alt: 'Kix Court 1 Retro in Team Red / White' },
		price: '$229',
		rating: 4.5, // demo
		tone: 'rose',
	},
	{
		name: 'Kix Summit High',
		href: '/product/kix-summit-high',
		image: { src: '/design-system/summit-high-forest-gum.webp', alt: 'Kix Summit High in Forest / Gum' },
		price: '$139',
		rating: 4.5, // demo
		tone: 'mint',
	},
	{
		name: 'Kix Sandlot Suede',
		href: '/product/kix-sandlot-suede',
		image: { src: '/design-system/sandlot-suede-wheat.webp', alt: 'Kix Sandlot Suede in Wheat' },
		price: '$119',
		badge: { label: 'New', variant: 'new' },
		rating: 3.5, // demo
		tone: 'apricot',
	},
	{
		name: 'Kix Nightshift High',
		href: '/product/kix-nightshift-high',
		image: { src: '/design-system/nightshift-high-black-crimson.webp', alt: 'Kix Nightshift High in Black / Crimson' },
		price: '$159', // demo sale price
		compareAtPrice: '$189',
		badge: { label: '16% Off', variant: 'sale-solid' },
		rating: 4.5, // demo
		tone: 'pink',
	},
];

export const thumbnails = [
	{ label: 'Side', src: '/design-system/court-1-retro-team-red-white.webp', alt: 'Side view' },
	{ label: 'Front' },
	{ label: 'Back' },
	{ label: 'Top' },
	{ label: 'Bottom' },
	{ label: '3D View' },
];

/** Swatch specimens from the sheet, referenced by token. */
export const swatches = [
	{ name: 'White', color: 'var(--color-white)' },
	{ name: 'Black', color: 'var(--color-ink)' },
	{ name: 'Red', color: 'var(--color-primary)' },
	{ name: 'Navy', color: 'var(--color-swatch-navy)' },
	{ name: 'Olive', color: 'var(--color-swatch-olive)' },
];

export const sizes = ['7', '7.5', '8', '8.5', '9', '9.5', '10', '10.5', '11', '12'].map((label) => ({ label }));

export const badges = [
	{ label: 'New Release', variant: 'new-release' },
	{ label: '16% Off', variant: 'sale' },
	{ label: 'Bestseller', variant: 'bestseller' },
	{ label: 'Limited', variant: 'limited' },
	{ label: 'In Stock', variant: 'in-stock' },
	{ label: 'Customizable', variant: 'customizable' },
] as const;

export const iconGrid = [
	'search', 'user', 'bag', 'heart', 'menu',
	'grid', 'chevron-left', 'chevron-right', 'chevron-up', 'chevron-down',
	'plus', 'minus', 'close', 'customize', 'secure-bag',
	'truck', 'shield', 'refresh', 'gift', 'star',
] as const;
