"use client";
import { useActionState, useState, useTransition } from "react";
import { changePassword, inviteUser, requestReset, setAccess, signIn, type Result } from "@/lib/admin/actions";
import { PERMISSIONS, type Permission } from "@/lib/admin/permissions";

type Person = { id: string; email: string; name: string; role: string; permissions: Permission[]; isMe: boolean };
export function AccessForm({ p }: { p: Person }) {
  const [role, setRole] = useState(p.role);
  const [perms, setPerms] = useState<Permission[]>(p.permissions);
  const [r, setR] = useState<Result>({});
  const [pending, start] = useTransition();
  return (
    <form className="person" onSubmit={(e) => { e.preventDefault(); start(async () => setR(await setAccess(p.id, { role, permissions: perms }))); }}>
      <div><b>{p.name || p.email}</b><span>{p.email}{p.isMe && " (you)"}</span></div>
      <label>Access<select value={role} onChange={(e) => { setRole(e.target.value); setR({}); }}>
        <option value="none">No access</option><option value="content_editor">Content editor</option><option value="super_admin">Super admin</option></select></label>
      {role === "content_editor" && <fieldset><legend>May manage</legend>{(Object.entries(PERMISSIONS) as [Permission, string][]).map(([k, l]) => (
        <label key={k}><input type="checkbox" checked={perms.includes(k)} onChange={(e) => { setPerms(e.target.checked ? [...perms, k] : perms.filter((x) => x !== k)); setR({}); }} />{l}</label>))}</fieldset>}
      <div className="person-foot"><button className="b primary" disabled={pending}>Save access</button><p role="status" className={r.error ? "err" : ""}>{r.error ?? (r.ok ? "Saved" : "")}</p></div>
    </form>
  );
}

function Simple({ action, button, done, children }: { action: (s: Result, f: FormData) => Promise<Result>; button: string; done?: string; children: React.ReactNode }) {
  const [state, run, pending] = useActionState(action, {});
  return (
    <form action={run} className="simple">
      {children}
      {(state.error || state.ok) && <p role="alert" className={state.error ? "err" : "good"}>{state.error ?? done}</p>}
      <button className="b primary" disabled={pending}>{pending ? "Please wait…" : button}</button>
    </form>
  );
}
export const SignInForm = () => <Simple action={signIn} button="Sign in">
  <label>Email<input name="email" type="email" autoComplete="username" required /></label>
  <label>Password<input name="password" type="password" autoComplete="current-password" required /></label></Simple>;
export const ForgotForm = () => <Simple action={requestReset} button="Send reset link" done="If that address has an account, a reset link is on its way.">
  <label>Email<input name="email" type="email" autoComplete="username" required /></label></Simple>;
export const PasswordForm = () => <Simple action={changePassword} button="Save password" done="Your password has been changed.">
  <label>New password<input name="password" type="password" autoComplete="new-password" minLength={12} required /></label>
  <label>Repeat new password<input name="confirm" type="password" autoComplete="new-password" minLength={12} required /></label></Simple>;
export const InviteForm = () => <Simple action={inviteUser} button="Send invitation" done="Invitation sent. Set what they may manage below.">
  <label>Full name<input name="full_name" required /></label>
  <label>Email<input name="email" type="email" required /></label></Simple>;
