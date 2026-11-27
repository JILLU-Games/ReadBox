"use client";

import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { EmailApiResult, EmailApiView, loadUserEmailApi, requestUserEmailApi, issueUserEmailApiKey, revokeUserEmailApiKey } from "@/app/(workspace)/users/api/actions";

type Props = {
  initial: EmailApiResult<EmailApiView>;
  loadAction: typeof loadUserEmailApi;
  requestAction: typeof requestUserEmailApi;
  issueAction: typeof issueUserEmailApiKey;
  revokeAction: typeof revokeUserEmailApiKey;
};

const panel = "space-y-3 border border-border bg-card p-4";
const field = "grid gap-1 text-xs font-medium";
const stamp = (value: Date | null) => value ? new Date(value).toISOString() : "—";

export function EmailApiConsole({ initial, loadAction, requestAction, issueAction, revokeAction }: Props) {
  const [view, setView] = useState(initial.ok ? initial.data : null);
  const [notice, setNotice] = useState(initial.ok ? "" : initial.error);
  const [token, setToken] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const locked = useRef(false);

  async function run(work: () => Promise<EmailApiResult<unknown>>, showKey = false) {
    if (locked.current) return;
    locked.current = true; setBusy(true); setToken(null); setNotice("");
    try {
      const result = await work();
      if (!result.ok) { setNotice(result.error); return; }
      if (showKey && typeof result.data === "object" && result.data !== null && "token" in result.data && typeof result.data.token === "string") setToken(result.data.token);
      setNotice("Saved.");
      const fresh = await loadAction();
      if (fresh.ok) setView(fresh.data);
      else { setView(null); setNotice("Saved, but the current API state could not be loaded. Refresh the page."); }
    } catch { setNotice("API management is temporarily unavailable. Refresh before retrying."); }
    finally { locked.current = false; setBusy(false); }
  }
  function request(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    void run(() => requestAction({
      dailyCreateLimit: Number(data.get("dailyCreateLimit")), maxApprovedDomains: Number(data.get("maxApprovedDomains")),
      requestsPerMinute: Number(data.get("requestsPerMinute")), domainUuids: data.getAll("domainUuids").map(String),
    }));
  }
  function issue(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const rotate = String(data.get("rotate") ?? "");
    if (rotate && !window.confirm("Rotate this key? The existing key will be revoked.")) return;
    void run(() => issueAction({ scopes: data.getAll("scopes").map(String), expiresInDays: Number(data.get("expiresInDays")) }, rotate || undefined), true);
  }
  const grant = view?.grant;
  const pending = view?.requests.some(row => row.status === "pending");
  return <div className="space-y-4">
    <header><h1 className="text-xl font-semibold">Email API</h1><p className="text-sm text-muted-foreground">Manage your API access, keys and daily mailbox creation quota.</p></header>
    {notice && <p role="status" className="border border-border p-3 text-sm">{notice}</p>}
    {token && <section className={panel} aria-label="One-time API key">
      <h2 className="font-semibold">Copy your new API key now</h2>
      <p className="text-sm">This secret is shown only once. Store it securely; never put it in a URL or public code.</p>
      <Input aria-label="New API key" readOnly value={token} autoComplete="off" spellCheck={false} onFocus={e => e.currentTarget.select()} />
      <Button type="button" onClick={() => setToken(null)}>Hide key</Button>
    </section>}
    {!view ? <p className="text-sm text-muted-foreground">API management is unavailable. No demo or fallback access is provided.</p> : <>
      <section className={panel}><h2 className="font-semibold">Access & UTC daily usage</h2>
        <dl className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-3">
          <dt>Access status</dt><dd>{grant?.status ?? "Not granted"}</dd>
          <dt>Successful</dt><dd>{view.usage.successful}</dd><dt>Reserved</dt><dd>{view.usage.reserved}</dd>
          <dt>Daily limit</dt><dd>{grant?.dailyCreateLimit ?? 0}</dd>
          <dt>Remaining</dt><dd>{grant?.status === "active" ? Math.max(0, grant.dailyCreateLimit - view.usage.successful - view.usage.reserved) : 0}</dd>
          <dt>Requests per minute</dt><dd>{grant?.requestsPerMinute ?? 0}</dd>
        </dl>
        <p className="text-xs text-muted-foreground">Approved domains: {grant?.domains.map(d => d.domain.name).join(", ") || "None"}. Quota resets at 00:00 UTC; current mailbox and domain policies still apply.</p>
      </section>
      <section className={panel}><h2 className="font-semibold">{grant ? "Request access or higher limits" : "Request API access"}</h2>
        {pending ? <p>A request is pending administrator review.</p> : <form onSubmit={request} className="space-y-3">
          <fieldset disabled={busy} className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-3">
              <label className={field} htmlFor="user-api-daily-limit">Daily mailbox limit<Input id="user-api-daily-limit" required type="number" name="dailyCreateLimit" min={1} max={10000} defaultValue={Math.max(1, grant?.dailyCreateLimit ?? 10)} /></label>
              <label className={field} htmlFor="user-api-domain-limit">Domain limit<Input id="user-api-domain-limit" required type="number" name="maxApprovedDomains" min={1} max={500} defaultValue={Math.max(1, grant?.maxApprovedDomains ?? 1)} /></label>
              <label className={field} htmlFor="user-api-rate-limit">Requests per minute<Input id="user-api-rate-limit" required type="number" name="requestsPerMinute" min={1} max={600} defaultValue={grant?.requestsPerMinute ?? 60} /></label>
            </div>
            <fieldset className="max-h-56 space-y-2 overflow-auto border border-border p-2"><legend className="text-xs">Requested domains</legend>
              {view.availableDomains.map(d => <label key={d.uuid} className="flex items-center gap-2 text-sm"><input type="checkbox" name="domainUuids" value={d.uuid} defaultChecked={grant?.domains.some(g => g.domain.uuid === d.uuid)} />{d.name}</label>)}
              {!view.availableDomains.length && <p className="text-xs">No currently eligible domains.</p>}
            </fieldset>
            <Button type="submit">Submit request</Button>
          </fieldset>
        </form>}
        <ul className="space-y-1 text-xs">{view.requests.map(row => <li key={row.id}>{row.status} — {row.requestedDailyLimit}/day, {row.requestedDomainCount} domains, {stamp(row.createdAt)}</li>)}</ul>
      </section>
      <section className={panel}><h2 className="font-semibold">API keys</h2>
        {grant?.status === "active" && <form onSubmit={issue} className="space-y-3">
          <fieldset disabled={busy} className="space-y-3">
            <fieldset className="space-y-1"><legend className="text-xs">Key scopes</legend>{view.scopes.map(scope => <label className="flex gap-2 text-sm" key={scope}><input type="checkbox" name="scopes" value={scope} />{scope}</label>)}</fieldset>
            <label className={field} htmlFor="user-api-key-expiry">Expires in days<Input id="user-api-key-expiry" name="expiresInDays" type="number" min={1} max={365} defaultValue={30} required /></label>
            <label className={field}>Rotate existing key (optional)<select className="border border-border bg-card p-2" name="rotate"><option value="">Create new key</option>{grant.keys.filter(k => !k.revokedAt).map(k => <option key={k.id} value={k.id}>{k.displayPrefix}</option>)}</select></label>
            <Button type="submit">Issue or rotate key</Button>
          </fieldset>
        </form>}
        <div className="space-y-2">{grant?.keys.map(k => <div key={k.id} className="flex flex-wrap items-center justify-between gap-2 border border-border p-2 text-xs">
          <div><strong>{k.displayPrefix}</strong><p>{k.scopes.join(", ")}</p><p>Expires: {stamp(k.expiresAt)} · Last used: {stamp(k.lastUsedAt)} · {k.revokedAt ? "Revoked" : "Not revoked"}</p></div>
          {!k.revokedAt && <Button type="button" variant="outline" disabled={busy} aria-label={"Revoke " + k.displayPrefix} onClick={() => { if (window.confirm("Revoke this API key permanently?")) void run(() => revokeAction(k.id)); }}>Revoke</Button>}
        </div>)}</div>
      </section>
    </>}
  </div>;
}
