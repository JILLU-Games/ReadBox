"use client";

import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { EmailApiResult } from "@/app/(workspace)/users/api/actions";
import type { EmailApiAdminView, loadAdminEmailApi, configureAdminEmailApi, decideAdminEmailApi, disableAdminEmailApi, revokeAdminEmailApiKey } from "@/app/(workspace)/vcon/api/actions";

type Props = {
  initial: EmailApiResult<EmailApiAdminView>;
  loadAction: typeof loadAdminEmailApi;
  configureAction: typeof configureAdminEmailApi;
  decideAction: typeof decideAdminEmailApi;
  disableAction: typeof disableAdminEmailApi;
  revokeAction: typeof revokeAdminEmailApiKey;
};

const panel = "space-y-3 border border-border bg-card p-4";
const field = "grid gap-1 text-xs font-medium";

export function EmailApiManagementConsole({ initial, loadAction, configureAction, decideAction, disableAction, revokeAction }: Props) {
  const [view, setView] = useState(initial.ok ? initial.data : null);
  const [notice, setNotice] = useState(initial.ok ? "" : initial.error);
  const [busy, setBusy] = useState(false);
  const locked = useRef(false);
  async function load(page: number, id?: string) {
    const result = await loadAction(page, id);
    if (!result.ok) { setView(null); setNotice(result.error); return; }
    setView(result.data);
  }
  async function run(work: () => Promise<void>) {
    if (locked.current) return;
    locked.current = true; setBusy(true); setNotice("");
    try { await work(); } catch { setNotice("API management is temporarily unavailable. Refresh before retrying."); }
    finally { locked.current = false; setBusy(false); }
  }
  const selected = view?.selected;
  const target = view?.selectedUserId;
  const grant = selected?.grant;
  const pending = selected?.requests.find(r => r.status === "pending");
  function mutate(work: () => Promise<EmailApiResult<unknown>>) {
    if (!view || !target) return;
    void run(async () => {
      const result = await work();
      if (!result.ok) { setNotice(result.error); return; }
      setNotice("Saved.");
      await load(view.page, target);
    });
  }
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!target) return;
    const data = new FormData(event.currentTarget);
    const limits = { dailyCreateLimit: Number(data.get("dailyCreateLimit")), maxApprovedDomains: Number(data.get("maxApprovedDomains")),
      requestsPerMinute: Number(data.get("requestsPerMinute")), domainUuids: data.getAll("domainUuids").map(String) };
    if (pending) mutate(() => decideAction(pending.id, "approved", limits));
    else mutate(() => configureAction(target, limits));
  }
  return <div className="space-y-4">
    <header><h1 className="text-xl font-semibold">Email API management</h1><p className="text-sm text-muted-foreground">Review access requests and manage user quotas, domain permissions and key revocations. Raw keys are never available here.</p></header>
    {notice && <p role="status" className="border border-border p-3 text-sm">{notice}</p>}
    {!view ? <p>API management is unavailable. No changes are permitted.</p> : <>
      <section className={panel}><h2 className="font-semibold">Users & requests</h2>
        <div className="flex flex-wrap gap-2"><Button type="button" variant="outline" disabled={busy || view.page <= 1} onClick={() => void run(() => load(view.page - 1))}>Previous</Button><span className="text-sm">Page {view.page}</span><Button type="button" variant="outline" disabled={busy || view.users.length < 50 || view.page >= 100000} onClick={() => void run(() => load(view.page + 1))}>Next</Button></div>
        <div className="max-h-64 space-y-1 overflow-auto">{view.users.map(u => <Button key={u.id} type="button" variant={target === u.id ? "default" : "outline"} disabled={busy} aria-pressed={target === u.id} className="w-full justify-start" onClick={() => void run(() => load(view.page, u.id))}>{u.username} — {u.apiAccessRequests.length ? "Pending request" : u.apiAccessGrant?.status ?? "No grant"}{!u.isActive ? " · Inactive" : ""}</Button>)}</div>
      </section>
      {target && selected && <>
        <section className={panel}><h2 className="font-semibold">Grant & domain controls</h2>
          <p className="text-sm">Status: {grant?.status ?? "Not granted"} · UTC usage: {selected.usage.successful} successful, {selected.usage.reserved} reserved.</p>
          {pending && <p className="text-sm">Pending request: {pending.requestedDailyLimit}/day, {pending.requestedDomainCount} domains, {pending.requestedRequestsPerMinute}/minute.</p>}
          <form key={target + ":" + (pending?.id ?? grant?.version ?? "new")} onSubmit={save} className="space-y-3">
            <fieldset disabled={busy} className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-3">
                <label className={field} htmlFor="admin-api-daily-limit">Daily mailbox limit<Input id="admin-api-daily-limit" required name="dailyCreateLimit" type="number" min={0} max={10000} defaultValue={pending?.requestedDailyLimit ?? grant?.dailyCreateLimit ?? 0} /></label>
                <label className={field} htmlFor="admin-api-domain-limit">Domain limit<Input id="admin-api-domain-limit" required name="maxApprovedDomains" type="number" min={0} max={500} defaultValue={pending?.requestedDomainCount ?? grant?.maxApprovedDomains ?? 0} /></label>
                <label className={field} htmlFor="admin-api-rate-limit">Requests per minute<Input id="admin-api-rate-limit" required name="requestsPerMinute" type="number" min={1} max={600} defaultValue={pending?.requestedRequestsPerMinute ?? grant?.requestsPerMinute ?? 60} /></label>
              </div>
              <fieldset className="max-h-56 space-y-2 overflow-auto border border-border p-2"><legend className="text-xs">Approved domains</legend>
                {selected.availableDomains.map(d => <label className="flex gap-2 text-sm" key={d.uuid}><input type="checkbox" name="domainUuids" value={d.uuid} defaultChecked={pending ? pending.requestedDomainUuids.includes(d.uuid) : grant?.domains.some(g => g.domain.uuid === d.uuid)} />{d.name}</label>)}
                {!selected.availableDomains.length && <p className="text-xs">No eligible domains.</p>}
              </fieldset>
              <p className="text-xs text-muted-foreground">Only currently eligible domains are selectable. Saving replaces the approved domain set.</p>
              <Button type="submit">{pending ? "Approve request" : "Save grant & limits"}</Button>
              {pending && <Button type="button" variant="outline" onClick={() => { if (window.confirm("Deny this request?")) mutate(() => decideAction(pending.id, "denied")); }}>Deny request</Button>}
              {grant && <div className="flex gap-2"><Button type="button" variant="outline" onClick={() => { if (window.confirm("Suspend access and revoke all current keys?")) mutate(() => disableAction(target, "suspended")); }}>Suspend access</Button><Button type="button" variant="destructive" onClick={() => { if (window.confirm("Revoke access and all current keys?")) mutate(() => disableAction(target, "revoked")); }}>Revoke access</Button></div>}
            </fieldset>
          </form>
          <ul className="space-y-1 text-xs">{selected.requests.map(row => <li key={row.id}>{row.status} — {row.requestedDailyLimit}/day, {row.requestedDomainCount} domains</li>)}</ul>
        </section>
        <section className={panel}><h2 className="font-semibold">Key metadata</h2>
          {grant?.keys.map(k => <div key={k.id} className="flex flex-wrap items-center justify-between gap-2 border border-border p-2 text-xs"><div><strong>{k.displayPrefix}</strong><p>{k.scopes.join(", ")}</p><p>{k.revokedAt ? "Revoked" : "Not revoked"} · Expires {new Date(k.expiresAt).toISOString()}</p></div>{!k.revokedAt && <Button type="button" variant="outline" disabled={busy} aria-label={"Revoke " + k.displayPrefix} onClick={() => { if (window.confirm("Permanently revoke this key?")) mutate(() => revokeAction(target, k.id)); }}>Revoke key</Button>}</div>)}
          <a className="text-sm underline" href="/vcon/audit">View audit & security</a>
        </section>
      </>}
    </>}
  </div>;
}
