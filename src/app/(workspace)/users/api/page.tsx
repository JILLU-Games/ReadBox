import { requireWorkspaceUser } from "@/core/auth/route-guards";
import { EmailApiConsole } from "@/components/users/email-api-console";
import { loadUserEmailApi, requestUserEmailApi, issueUserEmailApiKey, revokeUserEmailApiKey } from "./actions";

export const dynamic = "force-dynamic";

export default async function UserEmailApiPage() {
  await requireWorkspaceUser();
  return <EmailApiConsole initial={await loadUserEmailApi()} loadAction={loadUserEmailApi}
    requestAction={requestUserEmailApi} issueAction={issueUserEmailApiKey} revokeAction={revokeUserEmailApiKey} />;
}
