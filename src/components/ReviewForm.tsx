"use client";

import { useActionState } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n";
import { submitReview, type ReviewState } from "@/app/[lang]/(site)/avis/actions";

export default function ReviewForm({ lang, d }: { lang: Locale; d: Dictionary }) {
  const r = d.reviews;
  const [state, action, pending] = useActionState<ReviewState, FormData>(submitReview, { status: "idle" });

  if (state.status === "done") {
    return (
      <div role="status" className="rounded-3xl border border-emerald-200 bg-white p-10 text-center shadow-sm">
        <h2 className="text-2xl font-bold">{r.doneTitle}</h2>
        <p className="mt-3 text-slate-600">{r.doneText}</p>
      </div>
    );
  }
  const v = state.status === "error" ? state.values : undefined;
  return (
    <form action={action} className="space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <input type="hidden" name="lang" value={lang} />
      <div className="hidden" aria-hidden>
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <div>
        <label htmlFor="review-reference" className="label">{r.reference}</label>
        <input id="review-reference" name="reference" required maxLength={20} defaultValue={v?.reference} placeholder="PDA-000000-XXXXX" dir="ltr" className="input uppercase" />
        <p className="mt-1 text-xs text-slate-500">{r.referenceHelp}</p>
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="review-name" className="label">{r.name}</label>
          <input id="review-name" name="name" required maxLength={60} defaultValue={v?.name} autoComplete="given-name" className="input" />
        </div>
        <div>
          <label htmlFor="review-detail" className="label">
            {r.detail} <span className="font-normal text-slate-400">({d.common.optional})</span>
          </label>
          <input id="review-detail" name="detail" maxLength={80} defaultValue={v?.detail} className="input" />
        </div>
      </div>
      <fieldset>
        <legend className="label">{r.rating}</legend>
        <div className="flex flex-wrap gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <label
              key={n}
              className="relative cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold transition hover:border-brand-300 has-checked:border-brand-800 has-checked:bg-brand-800 has-checked:text-white has-focus-visible:ring-2 has-focus-visible:ring-brand-200"
            >
              <input type="radio" name="rating" value={n} required defaultChecked={v?.rating === String(n)} className="sr-only" />
              {n} ★
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor="review-text" className="label">{r.text}</label>
        <textarea id="review-text" name="text" required minLength={10} maxLength={600} rows={5} defaultValue={v?.text} className="input" />
      </div>
      <p className="text-xs text-slate-500">{r.notice}</p>
      {state.status === "error" && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{r.errors[state.error]}</p>
      )}
      <button disabled={pending} className="btn-primary w-full rounded-full py-3 sm:w-auto sm:px-10">
        {pending ? d.form.submitting : r.submit}
      </button>
    </form>
  );
}
