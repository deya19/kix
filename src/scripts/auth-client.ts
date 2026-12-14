/**
 * The auth forms' transport (prompt/04-members.md): replaces plan 03's stub with Wix Members through
 * the kit's framework-free member store and @wix/astro's built-in /api/auth routes.
 * Results keep the kit's LoginResult shape, so auth-form.ts only renders them.
 */
import { login, verifyEmail } from '../wix/members/member-store';
import type { LoginResult } from '../wix/members/auth-core';
import { registerWithCaptcha } from '../wix/members/signup';
import { sendRecoveryEmail, type RecoveryResult } from '../wix/members/recovery';
import type { Recaptcha } from './recaptcha';

export type AuthResult = LoginResult;

export interface SignUpInput {
	firstName: string;
	lastName: string;
	email: string;
	password: string;
}

/** Names typed at signup wait here until /account saves them (names only, never credentials). */
export const PENDING_NAME_KEY = 'kix-pending-name';

/** Where a SUCCESS lands: a same-site `?returnTo=` path, else the account page. */
export function returnTo(): string {
	const value = new URLSearchParams(location.search).get('returnTo');
	return value && value.startsWith('/') && !value.startsWith('//') ? value : '/account';
}

export function signIn(email: string, password: string): Promise<AuthResult> {
	return login(email, password, { returnTo: returnTo() });
}

export async function signUp(input: SignUpInput, captcha: Recaptcha): Promise<AuthResult> {
	let token: string;
	try {
		token = await captcha.token();
	} catch {
		return { state: 'FAILURE', errorCode: 'captchaUnavailable' };
	}
	if (!token) return { state: 'FAILURE', errorCode: 'captchaNotChecked' };
	try {
		sessionStorage.setItem(PENDING_NAME_KEY, JSON.stringify({ firstName: input.firstName, lastName: input.lastName }));
	} catch {
		/* storage disabled: the name can still be set on the account page */
	}
	let result: AuthResult;
	try {
		result = await registerWithCaptcha(input.email, input.password, token, returnTo());
	} finally {
		captcha.reset(); // single-use token
	}
	// Managed Astro: SUCCESS is the Wix authorization step; the callback writes the session.
	if (result.state === 'SUCCESS' && result.redirectUrl) window.location.assign(result.redirectUrl);
	return result;
}

export function verifyCode(code: string): Promise<AuthResult> {
	return verifyEmail(code);
}

export function requestPasswordReset(email: string): Promise<RecoveryResult> {
	return sendRecoveryEmail(email, new URL('/login?reset=1', location.origin).href);
}
