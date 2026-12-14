/**
 * Home page copy and art direction (prompt/02-home-page.md). Page content, not store data:
 * product names, prices and photos come from the product DTOs (src/data/mock.ts until Wix is wired).
 */
import type { IconName } from '../components/ui/icons';

/** Stage backgrounds, matched to each photo's own backdrop (tokens in global.css). */
export type StageTone = 'sand' | 'blush' | 'mint' | 'apricot' | 'lavender' | 'sky';

export interface StageSlide {
	/** Product the slide features and links to. */
	productSlug: string;
	eyebrow: string;
	/** Headline; defaults to the product name. */
	title?: string;
	text: string;
	cta: string;
	/** The colorway photo shown big on the stage (public/home/stage/). */
	image: string;
	tone: StageTone;
}

export const navLinks = [
	{ label: 'Men', href: '/category/men' },
	{ label: 'Women', href: '/category/women' },
	{ label: 'Kids', href: '/category/kids' },
	{ label: 'Customize', href: '/customize' },
	{ label: 'Membership', href: '/membership' },
];

export const heroSlides: StageSlide[] = [
	{
		productSlug: 'kix-court-1-retro', eyebrow: 'New release', text: 'Timeless style. Reimagined for today.', cta: 'Shop Now',
		image: '/home/stage/kix-court-1-retro--team-red-white.webp', tone: 'sand',
	},
	{
		productSlug: 'kix-strap-high-lx', eyebrow: 'New release', text: 'Strap in. Stand out.', cta: 'Shop Now',
		image: '/home/stage/kix-strap-high-lx--berry-pink-foam.webp', tone: 'blush',
	},
	{
		productSlug: 'kix-summit-high', eyebrow: 'New release', text: 'Rugged suede. Built to climb.', cta: 'Shop Now',
		image: '/home/stage/kix-summit-high--forest-gum.webp', tone: 'mint',
	},
	{
		productSlug: 'kix-pacer-2', eyebrow: 'Run', text: 'Light knit. Every mile, faster.', cta: 'Shop Now',
		image: '/home/stage/kix-pacer-2--ocean-blue.webp', tone: 'mint',
	},
];

export const bannerSlides: StageSlide[] = [
	{
		productSlug: 'kix-nightshift-high', eyebrow: 'Limited collection', title: 'Built for what’s next', text: 'Icons, reimagined.', cta: 'Explore',
		image: '/home/stage/kix-nightshift-high--black-white.webp', tone: 'mint',
	},
	{
		productSlug: 'kix-drill-tr', eyebrow: 'Limited collection', title: 'Train without limits', text: 'Grip, push, repeat.', cta: 'Explore',
		image: '/home/stage/kix-drill-tr--black-blaze.webp', tone: 'apricot',
	},
	{
		productSlug: 'kix-meridian-premium', eyebrow: 'Limited collection', title: 'Clean lines, all day', text: 'Premium leather. Quiet confidence.', cta: 'Explore',
		image: '/home/stage/kix-meridian-premium--sail-black.webp', tone: 'lavender',
	},
	{
		productSlug: 'kix-tempo-run', eyebrow: 'Limited collection', title: 'Set your tempo', text: 'Cushioned. Quick. Ready.', cta: 'Explore',
		image: '/home/stage/kix-tempo-run--silver-sky.webp', tone: 'sky',
	},
];

/** Neutral copy: no shipping or returns promises until the owner sets the policies (plan 02). */
export const memberPerks: { icon: IconName; title: string; text: string }[] = [
	{ icon: 'truck', title: 'Member Shipping Perks', text: 'Shipping benefits for members' },
	{ icon: 'refresh', title: 'Easy Returns', text: 'Simple returns from your account' },
	{ icon: 'lock', title: 'Exclusive Access', text: 'Early drops & member-only releases' },
];

export const footerColumns = [
	{
		title: 'Shop',
		links: [
			{ label: 'Men', href: '/category/men' },
			{ label: 'Women', href: '/category/women' },
			{ label: 'Kids', href: '/category/kids' },
			{ label: 'Customize', href: '/customize' },
			{ label: 'Sale', href: '/category/sale' },
		],
	},
	{
		title: 'Support',
		links: [
			{ label: 'Help Center', href: '/help' },
			{ label: 'Shipping', href: '/help/shipping' },
			{ label: 'Returns', href: '/help/returns' },
			{ label: 'Order Status', href: '/account/orders' },
			{ label: 'Size Guide', href: '/help/size-guide' },
		],
	},
	{
		title: 'Company',
		links: [
			{ label: 'About Kix', href: '/about' },
			{ label: 'Sustainability', href: '/sustainability' },
			{ label: 'Careers', href: '/careers' },
			{ label: 'Investors', href: '/investors' },
			{ label: 'News', href: '/news' },
		],
	},
];

export const routes = {
	product: (slug: string) => `/products/${slug}`,
	category: (slug: string) => `/category/${slug}`,
	shop: '/shop',
	login: '/login',
	signup: '/signup',
	forgotPassword: '/forgot-password',
	account: '/account',
	/** Sign in with Google through @wix/astro's login route; returnTo is a same-site path. */
	google: (returnTo = '/account') => `/api/auth/login?idp=google&returnToUrl=${encodeURIComponent(returnTo)}`,
	terms: '/terms',
	privacy: '/privacy',
};

/** A same-site `?returnTo=` path from a request URL, else the account page (never another origin). */
export function safeReturnTo(url: URL): string {
	const value = url.searchParams.get('returnTo');
	return value && value.startsWith('/') && !value.startsWith('//') ? value : routes.account;
}
