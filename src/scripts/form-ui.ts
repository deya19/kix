/** Shared form chrome for FormAlert and Button: the auth forms and the account page. */
export interface Message {
	text: string;
	tone?: 'error' | 'success';
	link?: { href: string; label: string };
}

/** A form-level alert (FormAlert): tone, text, optional link. */
export function alertFor(form: HTMLFormElement) {
	const el = form.querySelector<HTMLElement>('[data-k-alert]');
	const text = el?.querySelector<HTMLElement>('[data-k-alert-text]');
	return {
		clear() {
			if (!el || !text) return;
			el.hidden = true;
			text.textContent = '';
		},
		show(message: Message) {
			if (!el || !text) return;
			el.classList.toggle('k-alert--success', message.tone === 'success');
			text.textContent = message.text;
			if (message.link) {
				const a = document.createElement('a');
				a.href = message.link.href;
				a.textContent = message.link.label;
				text.append(' ', a);
			}
			el.hidden = false;
		},
	};
}

/** Busy state: every control in `scope` disabled, the active button shows its spinner and loading label. */
export function setBusy(scope: HTMLElement, busy: boolean, active: HTMLElement | null) {
	scope.setAttribute('aria-busy', String(busy));
	scope.querySelectorAll<HTMLInputElement | HTMLButtonElement>('input, button').forEach((el) => {
		el.disabled = busy;
	});
	scope.querySelectorAll<HTMLAnchorElement>('a.k-btn').forEach((a) => {
		if (busy) a.setAttribute('aria-disabled', 'true');
		else a.removeAttribute('aria-disabled');
	});
	if (!active) return;
	const label = active.querySelector<HTMLElement>('.k-btn__label');
	if (busy) {
		active.setAttribute('aria-busy', 'true');
		if (label && active.dataset.loadingLabel) {
			active.dataset.idleLabel = label.textContent ?? '';
			label.textContent = active.dataset.loadingLabel;
		}
	} else {
		active.removeAttribute('aria-busy');
		if (label && active.dataset.idleLabel !== undefined) label.textContent = active.dataset.idleLabel;
	}
}
