/**
 * Invisible reCAPTCHA for signup (prompt/04-members.md).
 * docs: https://dev.wix.com/docs/go-headless/authentication/members/custom-login-page/re-captcha/add-re-captcha-to-a-custom-login-page-rest
 *   "Use a Wix site key, not your own" — invisible: 6LdoPaUfAAAAAJphvHoUoOob7mx0KDlXyXlgrx5v —
 *   and "load the enterprise reCAPTCHA script". Public by design; not a secret.
 */
const SITE_KEY = '6LdoPaUfAAAAAJphvHoUoOob7mx0KDlXyXlgrx5v';
const SRC = `https://www.google.com/recaptcha/enterprise.js?render=${SITE_KEY}`;

interface Enterprise {
	ready(cb: () => void): void;
	execute(key: string, opts: { action: string }): Promise<string>;
}
declare global {
	interface Window {
		grecaptcha?: { enterprise?: Enterprise };
	}
}

let loading: Promise<Enterprise> | null = null;

function load(): Promise<Enterprise> {
	loading ??= new Promise<Enterprise>((resolve, reject) => {
		const script = document.createElement('script');
		script.src = SRC;
		script.async = true;
		script.onerror = () => {
			loading = null;
			reject(new Error('reCAPTCHA failed to load'));
		};
		script.onload = () => {
			const e = window.grecaptcha?.enterprise;
			if (!e) return reject(new Error('reCAPTCHA is unavailable'));
			e.ready(() => resolve(e));
		};
		document.head.append(script);
	});
	return loading;
}

/** Start loading early (on page load), so the first submit doesn't wait for the script. */
export function preloadRecaptcha(): void {
	load().catch(() => {});
}

/** A fresh token for one signup attempt. Tokens are single-use: call again on every retry. */
export async function recaptchaToken(action = 'signup'): Promise<string> {
	const e = await load();
	return e.execute(SITE_KEY, { action });
}
