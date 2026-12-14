/**
 * Visible reCAPTCHA ("I'm not a robot") for signup (prompt/04-members.md).
 * This site's signup rejects the invisible token as missing (-19971) and checks the visible one
 * (probed 2026-12-14), so the form shows Wix's visible widget and sends its token as `recaptchaToken`.
 * docs: https://dev.wix.com/docs/go-headless/authentication/members/custom-login-page/re-captcha/add-re-captcha-to-a-custom-login-page-rest
 *   "Use a Wix site key, not your own" and "load the enterprise reCAPTCHA script".
 *   Wix's visible key (also in @wix/sdk's OAuthStrategy as captchaVisibleSiteKey). Public, not a secret.
 */
const SITE_KEY = '6Ld0J8IcAAAAANyrnxzrRlX1xrrdXsOmsepUYosy';
const SRC = 'https://www.google.com/recaptcha/enterprise.js?render=explicit';

interface Enterprise {
	ready(cb: () => void): void;
	render(el: HTMLElement, opts: { sitekey: string; callback?: () => void; 'expired-callback'?: () => void }): number;
	getResponse(id: number): string;
	reset(id: number): void;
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

export interface Recaptcha {
	/** The ticked box's token, '' when not ticked or expired; throws when the widget never loaded. */
	token(): Promise<string>;
	/** Tokens are single-use: clear the box after every attempt. */
	reset(): void;
}

/** Render the widget into `el` now; `onChange` fires when it's ticked or expires. */
export function mountRecaptcha(el: HTMLElement, onChange: () => void = () => {}): Recaptcha {
	const widget = load().then((e) => ({
		e,
		id: e.render(el, { sitekey: SITE_KEY, callback: onChange, 'expired-callback': onChange }),
	}));
	widget.catch(() => {});
	return {
		async token() {
			const { e, id } = await widget;
			return e.getResponse(id);
		},
		reset() {
			widget.then(({ e, id }) => e.reset(id)).catch(() => {});
		},
	};
}
