/**
 * Sign-in and create-account forms (prompt/03-auth-pages.md): validation, busy state, form-level alert.
 * Binds every <form data-auth-form="signin|signup">. Fields declare their rules with standard attributes
 * (required, type="email", minlength) plus data-match="<name>", and their messages with data-msg-*.
 */
import { continueWithGoogle, signIn, signUp, type AuthResult } from './auth-stub';

type Control = HTMLInputElement;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const MESSAGES: Record<string, string> = {
	notConnected: "Sign in isn't live yet. Check back soon.",
	invalidCredentials: "That email and password don't match.",
	emailAlreadyExists: 'An account with this email already exists.',
	serviceError: 'Something went wrong. Try again.',
};

function validate(input: Control, form: HTMLFormElement): string {
	const d = input.dataset;
	if (input.type === 'checkbox') return input.required && !input.checked ? (d.msgRequired ?? '') : '';
	const value = input.value.trim();
	if (input.required && !value) return d.msgRequired ?? '';
	if (value && input.type === 'email' && !EMAIL.test(value)) return d.msgInvalid ?? '';
	if (value && input.minLength > 0 && input.value.length < input.minLength) return d.msgShort ?? '';
	if (d.match && value) {
		const other = form.elements.namedItem(d.match);
		if (other instanceof HTMLInputElement && other.value !== input.value) return d.msgMismatch ?? '';
	}
	return '';
}

function showError(input: Control, message: string) {
	const box = document.getElementById(input.getAttribute('aria-describedby') ?? '');
	const text = box?.querySelector('[data-k-error-text]');
	if (message) input.setAttribute('aria-invalid', 'true');
	else input.removeAttribute('aria-invalid');
	if (text) text.textContent = message;
	if (box) box.hidden = !message;
}

function controls(form: HTMLFormElement): Control[] {
	return [...form.querySelectorAll<Control>('input[name]')];
}

function bind(form: HTMLFormElement) {
	const mode = form.dataset.authForm;
	const alert = form.querySelector<HTMLElement>('[data-k-alert]');
	const alertText = alert?.querySelector<HTMLElement>('[data-k-alert-text]');
	const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]');
	const google = form.querySelector<HTMLButtonElement>('[data-auth-google]');
	const touched = new Set<Control>();

	const clearAlert = () => {
		if (!alert || !alertText) return;
		alert.hidden = true;
		alertText.textContent = '';
	};

	const showAlert = (result: AuthResult) => {
		if (!alert || !alertText) return;
		const code = result.errorCode ?? 'serviceError';
		alertText.textContent = MESSAGES[code] ?? MESSAGES.serviceError;
		if (code === 'emailAlreadyExists') {
			const link = document.createElement('a');
			link.href = '/login';
			link.textContent = 'Sign in instead';
			alertText.append(' ', link);
		}
		alert.hidden = false;
	};

	const setBusy = (busy: boolean, active: HTMLButtonElement | null) => {
		form.setAttribute('aria-busy', String(busy));
		form.querySelectorAll<HTMLInputElement | HTMLButtonElement>('input, button').forEach((el) => {
			el.disabled = busy;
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
	};

	const run = async (active: HTMLButtonElement | null, call: () => Promise<AuthResult>) => {
		clearAlert();
		setBusy(true, active);
		let result: AuthResult;
		try {
			result = await call();
		} catch {
			result = { state: 'FAILURE', errorCode: 'serviceError' };
		}
		setBusy(false, active);
		// SUCCESS navigates once Wix is wired; until then every result is shown as a message.
		if (result.state !== 'SUCCESS') {
			showAlert(result);
			active?.focus();
		}
	};

	for (const input of controls(form)) {
		const event = input.type === 'checkbox' ? 'change' : 'input';
		input.addEventListener(event, () => {
			touched.add(input);
			clearAlert();
			// Fix errors live once shown; don't nag while the first value is still being typed.
			if (input.getAttribute('aria-invalid') === 'true' || input.type === 'checkbox') showError(input, validate(input, form));
			// A changed password re-checks its confirmation.
			for (const other of controls(form)) {
				if (other.dataset.match === input.name && touched.has(other)) showError(other, validate(other, form));
			}
		});
		input.addEventListener('blur', () => {
			if (touched.has(input) && input.type !== 'checkbox') showError(input, validate(input, form));
		});
	}

	form.addEventListener('submit', (e) => {
		e.preventDefault();
		if (form.getAttribute('aria-busy') === 'true') return;
		let first: Control | undefined;
		for (const input of controls(form)) {
			touched.add(input);
			const message = validate(input, form);
			showError(input, message);
			if (message && !first) first = input;
		}
		if (first) {
			first.focus();
			return;
		}
		const value = (name: string) => (form.elements.namedItem(name) as HTMLInputElement | null)?.value.trim() ?? '';
		const password = (form.elements.namedItem('password') as HTMLInputElement | null)?.value ?? '';
		void run(submit, () =>
			mode === 'signup'
				? signUp({ firstName: value('firstName'), lastName: value('lastName'), email: value('email'), password })
				: signIn(value('email'), password),
		);
	});

	google?.addEventListener('click', () => {
		if (form.getAttribute('aria-busy') === 'true') return;
		void run(google, continueWithGoogle);
	});
}

document.querySelectorAll<HTMLFormElement>('form[data-auth-form]').forEach(bind);
