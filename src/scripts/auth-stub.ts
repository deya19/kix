/**
 * Stand-in for the kit's members transport (prompt/03-auth-pages.md). Sign-in isn't connected yet:
 * nothing here sends credentials anywhere. Results use the kit's LoginResult shape
 * (wix-headless-templates/members: wix/members/auth-core.ts), so wiring Wix swaps this module only.
 */
export type AuthState = 'SUCCESS' | 'EMAIL_VERIFICATION_REQUIRED' | 'OWNER_APPROVAL_REQUIRED' | 'FAILURE';

export interface AuthResult {
	state: AuthState;
	/** Kit codes (invalidCredentials, emailAlreadyExists, …) plus notConnected and serviceError. */
	errorCode?: string;
	error?: string;
}

export interface SignUpInput {
	firstName: string;
	lastName: string;
	email: string;
	password: string;
}

const DELAY_MS = 900;
const DEMO_CODES = new Set(['invalidCredentials', 'emailAlreadyExists', 'serviceError']);

/** Dev only: ?authDemo=<code> forces a failure, to review every message. Folded away in production builds. */
function outcome(): AuthResult {
	const demo = import.meta.env.DEV ? new URLSearchParams(location.search).get('authDemo') : null;
	const errorCode = demo && DEMO_CODES.has(demo) ? demo : 'notConnected';
	return { state: 'FAILURE', errorCode };
}

const settle = () => new Promise<AuthResult>((resolve) => setTimeout(() => resolve(outcome()), DELAY_MS));

export function signIn(_email: string, _password: string): Promise<AuthResult> {
	return settle();
}

export function signUp(_input: SignUpInput): Promise<AuthResult> {
	return settle();
}

export function continueWithGoogle(): Promise<AuthResult> {
	return settle();
}
