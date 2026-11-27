import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EmailApiManagementConsole } from "@/components/vcon/email-api-management-console";
import type { EmailApiAdminView } from "@/app/(workspace)/vcon/api/actions";

const domain = { uuid: "11111111-1111-4111-8111-111111111111", name: "example.test" };
const requestId = "22222222-2222-4222-8222-222222222222";
const view: EmailApiAdminView = {
  page: 1, selectedUserId: "7", users: [{ id: "7", username: "fixture-user", isActive: true, verificationStatus: "verified", apiAccessGrant: null, apiAccessRequests: [{ id: requestId, requestedDailyLimit: 4, requestedDomainCount: 1 }] }],
  selected: { grant: null, usage: { successful: 0, reserved: 0 }, availableDomains: [domain],
    scopes: ["domains:read", "mailboxes:read", "mailboxes:create", "messages:read", "usage:read"],
    requests: [{ id: requestId, status: "pending", requestedDailyLimit: 4, requestedDomainCount: 1, requestedDomainUuids: [domain.uuid], requestedRequestsPerMinute: 60, createdAt: new Date("2026-11-27"), decidedAt: null }] },
};
describe("admin Email API console", () => {
  afterEach(() => { cleanup(); vi.restoreAllMocks(); });
  it("approves or denies explicit requests without exposing key issuance", async () => {
    const user = userEvent.setup();
    const decideAction = vi.fn(async () => ({ ok: true as const, data: { id: requestId, status: "approved" as const } }));
    const configureAction = vi.fn();
    const loadAction = vi.fn(async () => ({ ok: true as const, data: view }));
    render(<EmailApiManagementConsole initial={{ ok: true, data: view }} {...{ decideAction, configureAction, loadAction }} disableAction={vi.fn()} revokeAction={vi.fn()} />);
    await user.click(screen.getByRole("button", { name: "Approve request" }));
    await waitFor(() => expect(decideAction).toHaveBeenCalledWith(requestId, "approved", { dailyCreateLimit: 4, maxApprovedDomains: 1, requestsPerMinute: 60, domainUuids: [domain.uuid] }));
    expect(configureAction).not.toHaveBeenCalled();
    expect(screen.queryByLabelText("New API key")).not.toBeInTheDocument();
    vi.spyOn(window, "confirm").mockReturnValue(true);
    await user.click(screen.getByRole("button", { name: "Deny request" }));
    await waitFor(() => expect(decideAction).toHaveBeenLastCalledWith(requestId, "denied"));
  });
  it("unavailable state has no mutation controls", () => {
    render(<EmailApiManagementConsole initial={{ ok: false, code: "unavailable", error: "Unavailable" }} loadAction={vi.fn()} configureAction={vi.fn()} decideAction={vi.fn()} disableAction={vi.fn()} revokeAction={vi.fn()} />);
    expect(screen.queryByRole("button", { name: "Approve request" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Save grant & limits" })).not.toBeInTheDocument();
  });
});
