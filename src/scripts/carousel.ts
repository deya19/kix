/**
 * Minimal accessible carousel for [data-carousel] roots: prev/next buttons, dot pickers and
 * Left/Right arrow keys. No autoplay. Slides are shown with the `hidden` attribute, so the switch
 * is instant (nothing to reduce under prefers-reduced-motion).
 */
export function initCarousels(root: ParentNode = document) {
	root.querySelectorAll<HTMLElement>('[data-carousel]:not([data-carousel-ready])').forEach((el) => {
		el.dataset.carouselReady = '';
		const slides = [...el.querySelectorAll<HTMLElement>('[data-carousel-slide]')];
		const dots = [...el.querySelectorAll<HTMLButtonElement>('[data-carousel-dot]')];
		if (slides.length < 2) return;
		let current = 0;

		const show = (next: number) => {
			current = (next + slides.length) % slides.length;
			slides.forEach((s, i) => (s.hidden = i !== current));
			dots.forEach((d, i) => (i === current ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current')));
		};

		el.querySelector('[data-carousel-prev]')?.addEventListener('click', () => show(current - 1));
		el.querySelector('[data-carousel-next]')?.addEventListener('click', () => show(current + 1));
		dots.forEach((d, i) => d.addEventListener('click', () => show(i)));
		el.addEventListener('keydown', (e) => {
			if ((e.target as HTMLElement).closest('input, textarea')) return;
			if (e.key === 'ArrowLeft') show(current - 1);
			else if (e.key === 'ArrowRight') show(current + 1);
			else return;
			e.preventDefault();
		});
	});
}
