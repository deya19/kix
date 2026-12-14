// Sign-up with a reCAPTCHA token (prompt/04-members.md). The kit's registerMember() posts only
// email + password; this site requires reCAPTCHA on signup, so this adds the one field it lacks —
// a new function beside the kit's, never an edit of its exchange.
//
// docs: https://dev.wix.com/docs/go-headless/authentication/members/custom-login-page/add-custom-login-with-the-astro-integration
//   "When using the Astro login and signup endpoints, pass the reCAPTCHA tokens as top-level fields":
//   visible reCAPTCHA → `recaptchaToken`. JSON body + `Accept: application/json`.
//   This site checks only the visible token: an invisible one is answered as missing (-19971).
import { fromAuthRoute, type LoginResult, type RawAuth } from "./auth-core";

export async function registerWithCaptcha(
	email: string,
	password: string,
	recaptchaToken: string,
	returnTo: string,
): Promise<LoginResult> {
	const res = await fetch("/api/auth/signup", {
		method: "POST",
		headers: { Accept: "application/json", "Content-Type": "application/json" },
		body: JSON.stringify({ email, password, recaptchaToken, returnToUrl: returnTo }),
		credentials: "same-origin",
	});
	const json = (await res.json().catch(() => null)) as RawAuth | null;
	return fromAuthRoute(res.status, json);
}
