/**
 * Sign-in, create-account and reset-password forms (prompt/03-auth-pages.md, prompt/04-members.md):
 * validation, busy state, the email-code step, the signed-in state, and one message per Wix outcome.
 * Binds every <form data-auth-form="signin|signup|reset">. Fields declare their rules with standard
 * attributes (required, type="email", minlength) plus data-match="<name>", messages with data-msg-*.
 */
import { requestPasswordReset, signIn, signUp, verifyCode, type AuthResult } from './auth-client';
import { mountRecaptcha, type Recaptcha } from './recaptcha';
import { subscribeMember } from '../wix/members/member-store';
import { alertFor, setBusy, type Message } from './form-ui';

type Control = HTMLInputElement;
type Mode = 'signin' | 'signup' | 'reset';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ROUTES = { login: '/login', forgot: '/forgot-password', account: '/account' };
const GENERIC = 'Something went wrong. Try again.';

/** Wix outcome → what the shopper reads. Codes: Wix's Astro-integration outcome table. */
function messageFor(mode: Mode, result: AuthResult): Message {
	if (result.state === 'OWNER_APPROVAL_REQUIRED') return { text: 'Thanks! Your account is waiting for approval.', tone: 'success' };
	switch (result.errorCode) {
		case 'invalidCredentials':
			return { text: "That email and password don't match." };
		case 'invalidEmail':
		case 'invalidPassword':
			return { text: 'Check your details and try again.' };
		case 'unknown':
			return { text: mode === 'signup' ? 'Check your details and try again.' : "We couldn't sign you in. Check your details and try again." };
		case 'emailAlreadyExists':
			return { text: 'An account with this email already exists.', link: { href: ROUTES.login, label: 'Sign in instead' } };
		case 'resetPassword':
			return { text: 'Reset your password to continue.', link: { href: ROUTES.forgot, label: 'Reset password' } };
		case 'captchaNotChecked':
			return { text: "Tick \"I'm not a robot\" to continue." };
		case 'missingCaptchaToken':
		case 'invalidCaptchaToken':
		case 'captchaRequired':
			return { text: "We couldn't confirm you're human. Tick \"I'm not a robot\" again." };
		case 'captchaUnavailable':
			return { text: "The security check didn't load. Check your connection or ad blocker, then try again." };
		case 'ALREADY_LOGGED_IN':
			return { text: "You're already signed in.", link: { href: ROUTES.account, label: 'Go to your account' } };
		case 'VERIFICATION_FAILED':
			return { text: "That code didn't work. Check it, or start again." };
		case 'VERIFICATION_STATE_EXPIRED':
			return { text: 'This code has expired. Sign in again to get a new one.' };
		default:
			// Wix: never retry a signup automatically; the account may exist already.
			return mode === 'signup'
				? { text: `${GENERIC} If you just signed up, try signing in.`, link: { href: ROUTES.login, label: 'Sign in' } }
				: { text: GENERIC };
	}
}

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

const controls = (form: HTMLFormElement) => [...form.querySelectorAll<Control>('input[name]')];

/** Live validation and blur checks for one form's fields. */
function bindFields(form: HTMLFormElement, onEdit: () => void) {
	const touched = new Set<Control>();
	for (const input of controls(form)) {
		const event = input.type === 'checkbox' ? 'change' : 'input';
		input.addEventListener(event, () => {
			touched.add(input);
			onEdit();
			if (input.getAttribute('aria-invalid') === 'true' || input.type === 'checkbox') showError(input, validate(input, form));
			for (const other of controls(form)) {
				if (other.dataset.match === input.name && touched.has(other)) showError(other, validate(other, form));
			}
		});
		input.addEventListener('blur', () => {
			if (touched.has(input) && input.type !== 'checkbox') showError(input, validate(input, form));
		});
	}
	/** Validate everything; focus the first invalid field. True when the form can be sent. */
	return () => {
		let first: Control | undefined;
		for (const input of controls(form)) {
			touched.add(input);
			const message = validate(input, form);
			showError(input, message);
			if (message && !first) first = input;
		}
		first?.focus();
		return !first;
	};
}

function bind(form: HTMLFormElement) {
	const mode = (form.dataset.authForm ?? 'signin') as Mode;
	const card = form.closest<HTMLElement>('.k-auth-card');
	const title = card?.querySelector<HTMLElement>('.k-auth-card__title');
	const verify = card?.querySelector<HTMLFormElement>('form[data-auth-verify]') ?? null;
	const signedIn = card?.querySelector<HTMLElement>('[data-auth-signed-in]') ?? null;
	const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]');
	const google = form.querySelector<HTMLAnchorElement>('a[data-auth-google]');
	const alert = alertFor(form);
	const initialTitle = title?.textContent ?? '';
	const checkForm = bindFields(form, alert.clear);

	const captchaBox = form.querySelector<HTMLElement>('[data-auth-captcha]');
	const captcha: Recaptcha | null = mode === 'signup' && captchaBox ? mountRecaptcha(captchaBox, alert.clear) : null;

	const showStep = (step: 'form' | 'verify' | 'signed-in') => {
		form.hidden = step !== 'form';
		if (verify) verify.hidden = step !== 'verify';
		if (signedIn) signedIn.hidden = step !== 'signed-in';
		if (title) title.textContent = step === 'verify' ? 'Check your email' : step === 'signed-in' ? "You're signed in" : initialTitle;
	};

	/** Render an outcome; returns true when the page is navigating away (stay busy). */
	const handle = (result: AuthResult, target: HTMLFormElement): boolean => {
		if (result.state === 'SUCCESS') return Boolean(result.redirectUrl);
		if (result.state === 'EMAIL_VERIFICATION_REQUIRED') {
			showStep('verify');
			verify?.querySelector<HTMLInputElement>('input[name="verificationCode"]')?.focus();
			return false;
		}
		if (result.errorCode === 'VERIFICATION_STATE_EXPIRED') {
			showStep('form');
			alert.show(messageFor(mode, result));
			return false;
		}
		alertFor(target).show(messageFor(mode, result));
		return false;
	};

	form.addEventListener('submit', async (e) => {
		e.preventDefault();
		if (form.getAttribute('aria-busy') === 'true' || !checkForm()) return;
		const value = (name: string) => (form.elements.namedItem(name) as HTMLInputElement | null)?.value.trim() ?? '';
		const password = (form.elements.namedItem('password') as HTMLInputElement | null)?.value ?? '';
		alert.clear();
		setBusy(form, true, submit);
		try {
			if (mode === 'reset') {
				const sent = await requestPasswordReset(value('email'));
				setBusy(form, false, submit);
				alert.show(
					sent === 'sent'
						? { text: "If an account exists for that email, we've sent a reset link.", tone: 'success' }
						: { text: GENERIC },
				);
				return;
			}
			const result =
				mode === 'signup'
					? await signUp({ firstName: value('firstName'), lastName: value('lastName'), email: value('email'), password }, captcha!)
					: await signIn(value('email'), password);
			if (handle(result, form)) return;
		} catch (err) {
			console.error(err);
			alert.show(messageFor(mode, { state: 'FAILURE', errorCode: 'AUTH_SERVICE_ERROR' }));
		}
		setBusy(form, false, submit);
		if (!form.hidden) submit?.focus();
	});

	if (verify) {
		const verifyAlert = alertFor(verify);
		const verifySubmit = verify.querySelector<HTMLButtonElement>('button[type="submit"]');
		const checkVerify = bindFields(verify, verifyAlert.clear);
		verify.addEventListener('submit', async (e) => {
			e.preventDefault();
			if (verify.getAttribute('aria-busy') === 'true' || !checkVerify()) return;
			const code = (verify.elements.namedItem('verificationCode') as HTMLInputElement).value.trim();
			verifyAlert.clear();
			setBusy(verify, true, verifySubmit);
			try {
				if (handle(await verifyCode(code), verify)) return;
			} catch (err) {
				console.error(err);
				verifyAlert.show({ text: GENERIC });
			}
			setBusy(verify, false, verifySubmit);
		});
		verify.querySelector('[data-auth-restart]')?.addEventListener('click', () => {
			verifyAlert.clear();
			verify.reset();
			showStep('form');
			form.querySelector<HTMLInputElement>('input[name]')?.focus();
		});
	}

	// Google: a navigation to /api/auth/login?idp=google; show it working until the page unloads.
	google?.addEventListener('click', (e) => {
		if (form.getAttribute('aria-busy') === 'true') {
			e.preventDefault();
			return;
		}
		setBusy(form, true, google);
	});
	// Back-forward cache can restore the busy page: reset it.
	window.addEventListener('pageshow', (e) => {
		if (e.persisted) setBusy(form, false, google);
	});

	// A signed-in member sees their account and sign out instead of the form.
	if (signedIn) {
		subscribeMember((s) => {
			if (!s.loading && s.loggedIn && form.getAttribute('aria-busy') !== 'true') showStep('signed-in');
		});
	}
}

document.querySelectorAll<HTMLFormElement>('form[data-auth-form]').forEach(bind);
