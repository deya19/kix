// The signed-in member's own name (prompt/04-members.md). Signup on the Astro routes takes email and
// password only, so names are saved afterwards, as the member, through the kit's members seam.
//
// docs: https://dev.wix.com/docs/api-reference/crm/members-contacts/members/member-management/members/update-member?apiView=SDK
//   members.updateMember(_id, { contact: { firstName, lastName } })
import { membersApi } from "./client";

export async function updateMyName(memberId: string, firstName: string, lastName: string): Promise<void> {
	await membersApi.updateMember(memberId, { contact: { firstName, lastName } });
}
