import { requireAdminUser } from "@/core/auth/route-guards";
import { EmailApiManagementConsole } from "@/components/vcon/email-api-management-console";
import { loadAdminEmailApi, configureAdminEmailApi, decideAdminEmailApi, disableAdminEmailApi, revokeAdminEmailApiKey } from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminEmailApiPage() {
  await requireAdminUser();
  return <EmailApiManagementConsole initial={await loadAdminEmailApi(1)} loadAction={loadAdminEmailApi}
    configureAction={configureAdminEmailApi} decideAction={decideAdminEmailApi}
    disableAction={disableAdminEmailApi} revokeAction={revokeAdminEmailApiKey} />;
}
