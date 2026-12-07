import type { KeyboardEvent } from 'react';

/** Arrow-key navigation for a radiogroup of buttons; mirrors scripts/select-group.ts. */
export function radioKeyDown<T extends string>(e: KeyboardEvent<HTMLElement>, values: T[], current: T | undefined, onChange: (v: T) => void) {
	const keys = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'];
	if (!keys.includes(e.key) || values.length === 0) return;
	e.preventDefault();
	const i = current ? values.indexOf(current) : -1;
	const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1;
	const next = values[(i + step + values.length) % values.length];
	onChange(next);
	const group = e.currentTarget;
	requestAnimationFrame(() => group.querySelector<HTMLElement>('[aria-checked="true"]')?.focus());
}
