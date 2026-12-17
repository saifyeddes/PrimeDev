"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n";
import { CV_EXTENSIONS, MAX_CV_SIZE } from "@/lib/academic";
import Icon from "./Icon";

type Errors = Partial<Record<string, string>>;

/** Internship application: name, phone, email and CV. */
export default function ApplicationForm({ lang, d, offer }: {
  lang: Locale;
  d: Dictionary;
  offer: string;
}) {
  const f = d.form;
  const a = d.internships;
  const doneRef = useRef<HTMLDivElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState<string | null>(null);

  useEffect(() => {
    if (reference) {
      doneRef.current?.focus({ preventScroll: true });
      doneRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [reference]);

  function message(name: string, code: string): string {
    if (name === "cv" && code === "fileTooLarge") return a.cvTooLarge;
    if (name === "cv" && code === "fileType") return a.cvType;
    return f.errors[code as keyof typeof f.errors] ?? f.errors.required;
  }

  function cvError(file: File | undefined): string | undefined {
    if (!file) return undefined;
    if (file.size > MAX_CV_SIZE) return "fileTooLarge";
    return CV_EXTENSIONS.some((ext) => file.name.toLowerCase().endsWith(ext)) ? undefined : "fileType";
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setFormError(null);
    const fileError = cvError((form.elements.namedItem("cv") as HTMLInputElement).files?.[0]);
    if (fileError) {
      setErrors({ cv: fileError });
      setFormError(f.errors.fixErrors);
      return;
    }
    setSubmitting(true);
    try {
      const data = new FormData(form);
      data.set("offer", offer);
      data.set("locale", lang);
      const res = await fetch("/api/internship-applications", { method: "POST", body: data });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok) {
        setReference(json.reference);
      } else if (json.errors) {
        setErrors(json.errors);
        setFormError(f.errors.fixErrors);
        (form.elements.namedItem(Object.keys(json.errors)[0]) as HTMLElement | null)?.focus?.();
      } else {
        setFormError(f.errors.generic);
      }
    } catch {
      setFormError(f.errors.generic);
    } finally {
      setSubmitting(false);
    }
  }

  if (reference) {
    return (
      <div ref={doneRef} tabIndex={-1} role="status" className="animate-fade-up rounded-3xl border border-slate-200 bg-surface p-8 text-center shadow-sm outline-none">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-100 text-emerald-700"><Icon name="check" className="h-7 w-7" /></span>
        <h2 className="mt-5 text-2xl font-bold text-ink">{a.successTitle}</h2>
        <p className="mt-3 text-slate-700">{a.successText}</p>
        <p className="mt-6 text-sm text-slate-500">{f.success.reference}</p>
        <p className="mt-1 text-xl font-bold tracking-wider text-link" dir="ltr">{reference}</p>
        <Link href={`/${lang}/stage`} className="btn-ghost mt-7 rounded-full px-6">{a.another}</Link>
      </div>
    );
  }

  const aria = (name: string) => ({
    id: name,
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
    onChange: () => errors[name] && setErrors((prev) => ({ ...prev, [name]: undefined })),
  });

  const field = (name: string, label: string, control: ReactNode, help?: string) => (
    <div>
      <label htmlFor={name} className="label">
        {label} <span className="text-red-600" aria-label={d.common.required}>*</span>
      </label>
      {control}
      {help && <p className="mt-1 text-xs text-slate-500">{help}</p>}
      {errors[name] && <p id={`${name}-error`} className="mt-1 text-xs font-medium text-red-600">{message(name, errors[name])}</p>}
    </div>
  );

  return (
    <form onSubmit={onSubmit} className="animate-fade-up rounded-3xl border border-slate-200 bg-surface p-6 shadow-lg shadow-brand-900/5 sm:p-8">
      {/* Honeypot */}
      <div className="hidden" aria-hidden>
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <h2 className="flex items-center gap-3 text-xl font-bold text-slate-900"><span className="h-6 w-1.5 rounded-full bg-accent-400" aria-hidden />{a.formTitle}</h2>
      <p className="mt-2 mb-6 text-sm text-slate-600">{a.quick}</p>
      <div className="space-y-5">
        {field("fullName", f.fields.fullName, <input {...aria("fullName")} required maxLength={120} autoComplete="name" placeholder={f.placeholders.fullName} className="input" />)}
        {field("phone", f.fields.phone, <input {...aria("phone")} type="tel" required autoComplete="tel" dir="ltr" placeholder={f.placeholders.phone} className="input" />)}
        {field("email", f.fields.email, <input {...aria("email")} type="email" required autoComplete="email" dir="ltr" placeholder={f.placeholders.email} className="input" />)}
        {field("cv", a.cv, (
          <input
            {...aria("cv")}
            type="file"
            required
            accept={CV_EXTENSIONS.join(",")}
            className="block w-full text-sm text-slate-600 file:me-3 file:rounded-lg file:border-0 file:bg-tint file:px-4 file:py-2 file:font-semibold file:text-link hover:file:bg-brand-100"
            onChange={(e) => {
              const error = cvError(e.currentTarget.files?.[0]);
              setErrors((p) => ({ ...p, cv: error }));
            }}
          />
        ), a.cvHelp)}
      </div>
      {formError && <p role="alert" className="mt-6 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{formError}</p>}
      <button type="submit" disabled={submitting} className="btn-primary mt-6 w-full rounded-full py-3.5 text-base shadow-lg shadow-brand-800/20">
        {submitting && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden />}
        {submitting ? f.submitting : a.submit}
      </button>
      <p className="mt-4 text-xs text-slate-500">{a.privacy}</p>
    </form>
  );
}
