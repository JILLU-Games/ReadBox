import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EmailApiConsole } from "@/components/users/email-api-console";
import type { EmailApiView } from "@/app/(workspace)/users/api/actions";

const domain = { uuid: "11111111-1111-4111-8111-111111111111", name: "example.test" };
const keyId = "22222222-2222-4222-8222-222222222222" as const;
const view: EmailApiView = {
  grant: { id: "1", status: "active", dailyCreateLimit: 5, maxApprovedDomains: 1, requestsPerMinute: 60, version: 1,
    domains: [{ domain }], keys: [{ id: keyId, displayPrefix: "rb_live_fixture", scopes: ["usage:read"], createdAt: new Date("2026-11-27"), expiresAt: new Date("2026-12-27"), revokedAt: null, lastUsedAt: null }] },
  requests: [], usage: { successful: 2, reserved: 1 },
  scopes: ["domains:read", "mailboxes:read", "mailboxes:create", "messages:read", "usage:read"], availableDomains: [domain],
};
describe("user Email API console", () => {
  afterEach(() => { cleanup(); vi.restoreAllMocks(); });
  it("submits limits and displays new key only transiently", async () => {
    const user = userEvent.setup();
    const requestAction = vi.fn(async () => ({ ok: true as const, data: { id: keyId, status: "pending" } }));
    const issueAction = vi.fn(async () => ({ ok: true as const, data: { id: keyId, token: "synthetic-one-time-secret", displayPrefix: "rb_live_fixture", scopes: ["usage:read" as const], expiresAt: "2026-12-27" } }));
    const revokeAction = vi.fn(async () => ({ ok: true as const, data: { id: keyId, revoked: true } }));
    const loadAction = vi.fn(async () => ({ ok: true as const, data: view }));
    render(<EmailApiConsole initial={{ ok: true, data: view }} {...{ requestAction, issueAction, revokeAction, loadAction }} />);
    expect(screen.getByText("Access & UTC daily usage")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Submit request" }));
    await waitFor(() => expect(requestAction).toHaveBeenCalledWith({ dailyCreateLimit: 5, maxApprovedDomains: 1, requestsPerMinute: 60, domainUuids: [domain.uuid] }));
    await user.click(screen.getByLabelText("usage:read"));
    await user.click(screen.getByRole("button", { name: "Issue or rotate key" }));
    await waitFor(() => expect(issueAction).toHaveBeenCalledWith({ scopes: ["usage:read"], expiresInDays: 30 }, undefined));
    expect(await screen.findByLabelText("New API key")).toHaveValue("synthetic-one-time-secret");
    await user.click(screen.getByRole("button", { name: "Hide key" }));
    expect(screen.queryByLabelText("New API key")).not.toBeInTheDocument();
    vi.spyOn(window, "confirm").mockReturnValue(true);
    await user.selectOptions(screen.getByLabelText("Rotate existing key (optional)"), keyId);
    await user.click(screen.getByRole("button", { name: "Issue or rotate key" }));
    await waitFor(() => expect(issueAction).toHaveBeenLastCalledWith({ scopes: ["usage:read"], expiresInDays: 30 }, keyId));
    await user.click(screen.getByRole("button", { name: "Revoke rb_live_fixture" }));
    await waitFor(() => expect(revokeAction).toHaveBeenCalledWith(keyId));
    expect(screen.queryByLabelText("New API key")).not.toBeInTheDocument();
  });
  it("denies key creation when access is absent or unavailable", () => {
    const actions = { requestAction: vi.fn(), issueAction: vi.fn(), revokeAction: vi.fn(), loadAction: vi.fn() };
    const { rerender } = render(<EmailApiConsole initial={{ ok: true, data: { ...view, grant: null } }} {...actions} />);
    expect(screen.queryByRole("button", { name: "Issue or rotate key" })).not.toBeInTheDocument();
    rerender(<EmailApiConsole key="unavailable" initial={{ ok: false, code: "unavailable", error: "Service unavailable" }} {...actions} />);
    expect(screen.queryByRole("button", { name: "Submit request" })).not.toBeInTheDocument();
  });
});
