/**
 * Maps the kit's ProductSummary DTO to the ProductCard primitive's props, so pages swap mock data for
 * Wix data without touching components.
 */
import type { ProductCardData } from '../components/ui/ProductCard.astro';
import type { ProductSummary } from '../wix/storefront/types';
import { routes } from './home';

function priceLabel(p: ProductSummary): string {
	// Guard for hand-edited mock data: no price means no price line, never "undefined".
	if (!p.price) return '';
	if (p.fromPrice) return `From ${p.price}`;
	return p.maxPrice && p.maxPrice !== p.price ? `${p.price} – ${p.maxPrice}` : p.price;
}

export function toCardData(p: ProductSummary): ProductCardData {
	return {
		name: p.name,
		href: routes.product(p.slug),
		image: { src: p.imageUrl, alt: p.name },
		price: priceLabel(p),
		compareAtPrice: p.compareAtPrice ?? undefined,
		badge: p.ribbon ? { label: p.ribbon, variant: 'new' } : undefined,
		// Products with options are chosen on the product page (the kit's QuickAdd rule).
		addHref: p.quickAddable ? undefined : routes.product(p.slug),
	};
}
