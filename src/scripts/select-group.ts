/**
 * Single-select behavior for [data-k-select-group] containers.
 * Items are buttons with role="radio" (aria-checked) or toggle buttons (aria-pressed).
 * Arrow keys move selection for radio groups (roving tabindex). Fires `k-change` with the item's data-value.
 */
const STATE = (el: Element) => (el.getAttribute('role') === 'radio' ? 'aria-checked' : 'aria-pressed');

function select(group: HTMLElement, item: HTMLElement) {
	const items = group.querySelectorAll<HTMLElement>('[data-k-item]');
	items.forEach((el) => {
		const on = el === item;
		el.setAttribute(STATE(el), String(on));
		if (el.getAttribute('role') === 'radio') el.tabIndex = on ? 0 : -1;
	});
	group.dispatchEvent(new CustomEvent('k-change', { detail: item.dataset.value, bubbles: true }));
}

export function initSelectGroups(root: ParentNode = document) {
	root.querySelectorAll<HTMLElement>('[data-k-select-group]:not([data-k-ready])').forEach((group) => {
		group.dataset.kReady = '';
		group.addEventListener('click', (e) => {
			const item = (e.target as HTMLElement).closest<HTMLElement>('[data-k-item]');
			if (item && !(item as HTMLButtonElement).disabled) select(group, item);
		});
		if (group.getAttribute('role') !== 'radiogroup') return;
		group.addEventListener('keydown', (e) => {
			const keys = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'];
			if (!keys.includes(e.key)) return;
			e.preventDefault();
			const items = [...group.querySelectorAll<HTMLButtonElement>('[data-k-item]:not(:disabled)')];
			const i = items.indexOf(document.activeElement as HTMLButtonElement);
			const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1;
			const next = items[(i + step + items.length) % items.length];
			select(group, next);
			next.focus();
		});
	});
}
