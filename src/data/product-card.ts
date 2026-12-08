/**
 * Maps the kit's ProductSummary DTO to the ProductCard primitive's props, so pages swap mock data for
 * Wix data without touching components.
 */
import type { ProductCardData } from '../components/ui/ProductCard.astro';
import type { ProductSummary } from '../wix/storefront/types';
import { routes } from './home';

export function toCardData(p: ProductSummary): ProductCardData {
	const range = p.price !== p.maxPrice;
	return {
		name: p.name,
		href: routes.product(p.slug),
		image: { src: p.imageUrl, alt: p.name },
		price: p.fromPrice ? `From ${p.price}` : range ? `${p.price} – ${p.maxPrice}` : p.price,
		compareAtPrice: p.compareAtPrice ?? undefined,
		badge: p.ribbon ? { label: p.ribbon, variant: 'new' } : undefined,
		// Products with options are chosen on the product page (the kit's QuickAdd rule).
		addHref: p.quickAddable ? undefined : routes.product(p.slug),
	};
}
