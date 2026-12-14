// Forgot password (prompt/04-members.md). `@wix/astro` ships no reset route (checked in 2.75.5 and
// 3.1.4), so this calls Send Recovery Email through the shared seam's authenticated fetch — the same
// visitor identity as every other call, no second client.
//
// docs: https://dev.wix.com/docs/api-reference/business-management/headless/recovery/send-recovery-email
//   POST https://www.wixapis.com/_api/iam/recovery/v1/send-email
//   { "email": "...", "redirect": { "url": "...", "clientId": "..." } } → {}
// The redirect URL must be on a site domain or an allowed domain of the OAuth app named by clientId.
// Wix shows its reset page from the published Wix site: the site must be published once.
import { wixFetch } from "../sdk";
import { WIX_MEMBERS_CLIENT_ID } from "../config";

export type RecoveryResult = "sent" | "failed";

/**
 * Ask Wix to email a reset link. "sent" also covers an unknown email (404), so the page can show
 * one message either way and never reveals which emails have accounts.
 */
export async function sendRecoveryEmail(email: string, redirectUrl: string): Promise<RecoveryResult> {
	const res = await wixFetch("/_api/iam/recovery/v1/send-email", {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({
			email,
			redirect: { url: redirectUrl, ...(WIX_MEMBERS_CLIENT_ID ? { clientId: WIX_MEMBERS_CLIENT_ID } : {}) },
		}),
	});
	if (res.ok || res.status === 404) return "sent";
	console.error("Send Recovery Email failed", res.status, await res.text().catch(() => ""));
	return "failed";
}
