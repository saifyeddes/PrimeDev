"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n";
import { CV_EXTENSIONS, MAX_CV_SIZE } from "@/lib/academic";
import Icon from "./Icon";

type Errors = Partial<Record<string, string>>;

/** "Apply" button that opens the internship application form. */
export default function ApplicationForm({ lang, d, offer, levels }: {
  lang: Locale;
  d: Dictionary;
  offer: string;
  levels: { value: string; label: string }[];
}) {
  const f = d.form;
  const a = d.internships;
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState<string | null>(null);

  useEffect(() => {
    if (open) formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [open]);

  useEffect(() => {
    if (reference) doneRef.current?.focus();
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
      </div>
    );
  }

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="btn-primary w-full rounded-full py-3.5 text-base shadow-lg shadow-brand-800/20 sm:w-auto sm:px-12">
        {a.apply}
      </button>
    );
  }

  const aria = (name: string) => ({
    id: name,
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
    onChange: () => errors[name] && setErrors((prev) => ({ ...prev, [name]: undefined })),
  });

  const field = (name: string, label: string, control: ReactNode, opts: { optional?: boolean; help?: string; wide?: boolean } = {}) => (
    <div className={opts.wide ? "sm:col-span-2" : ""}>
      <label htmlFor={name} className="label">
        {label}{" "}
        {opts.optional
          ? <span className="font-normal text-slate-500">({d.common.optional})</span>
          : <span className="text-red-600" aria-label={d.common.required}>*</span>}
      </label>
      {control}
      {opts.help && <p className="mt-1 text-xs text-slate-500">{opts.help}</p>}
      {errors[name] && <p id={`${name}-error`} className="mt-1 text-xs font-medium text-red-600">{message(name, errors[name])}</p>}
    </div>
  );

  return (
    <form ref={formRef} onSubmit={onSubmit} className="animate-fade-up scroll-mt-24 rounded-3xl border border-slate-200 bg-surface p-6 shadow-sm sm:p-8">
      {/* Honeypot */}
      <div className="hidden" aria-hidden>
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <h2 className="mb-6 flex items-center gap-3 text-lg font-bold text-slate-900"><span className="h-6 w-1.5 rounded-full bg-accent-400" aria-hidden />{a.formTitle}</h2>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {field("fullName", f.fields.fullName, <input {...aria("fullName")} required maxLength={120} autoComplete="name" placeholder={f.placeholders.fullName} className="input" />, { wide: true })}
        {field("email", f.fields.email, <input {...aria("email")} type="email" required autoComplete="email" dir="ltr" placeholder={f.placeholders.email} className="input" />)}
        {field("phone", f.fields.phone, <input {...aria("phone")} type="tel" required autoComplete="tel" dir="ltr" placeholder={f.placeholders.phone} className="input" />)}
        {field("university", f.fields.university, <input {...aria("university")} required maxLength={200} placeholder={f.placeholders.university} className="input" />, { wide: true })}
        {field("academicLevel", f.fields.academicLevel, (
          <select {...aria("academicLevel")} required defaultValue="" className="input">
            <option value="" disabled>{f.select}</option>
            {levels.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        ))}
        {field("specialty", f.fields.specialty, <input {...aria("specialty")} required maxLength={200} placeholder={f.placeholders.specialty} className="input" />)}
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
        ), { help: a.cvHelp, wide: true })}
        {field("message", a.message, <textarea {...aria("message")} maxLength={3000} rows={5} placeholder={a.messageHint} className="input" />, { optional: true, wide: true })}
      </div>
      {formError && <p role="alert" className="mt-6 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{formError}</p>}
      <button type="submit" disabled={submitting} className="btn-primary mt-6 w-full rounded-full py-3.5 text-base shadow-lg shadow-brand-800/20 sm:w-auto sm:px-12">
        {submitting && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden />}
        {submitting ? f.submitting : a.submit}
      </button>
      <p className="mt-4 text-xs text-slate-500">{a.privacy}</p>
    </form>
  );
}
