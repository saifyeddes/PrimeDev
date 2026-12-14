"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/[lang]/admin/actions";
import type { Dictionary } from "@/i18n";

export default function LoginForm({ lang, d }: { lang: string; d: Dictionary }) {
  const [state, action, pending] = useActionState(loginAction, { error: false });
  const l = d.admin.login;
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="lang" value={lang} />
      <div>
        <label htmlFor="email" className="label">{l.email}</label>
        <input id="email" name="email" type="email" required autoComplete="username" dir="ltr" className="input" />
      </div>
      <div>
        <label htmlFor="password" className="label">{l.password}</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" dir="ltr" className="input" />
      </div>
      {state.error && <p role="alert" className="text-sm text-red-600">{l.invalid}</p>}
      <button disabled={pending} className="btn-primary w-full">{l.submit}</button>
    </form>
  );
}
