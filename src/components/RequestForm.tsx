"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n";
import { ALLOWED_EXTENSIONS, MAX_FILE_SIZE, MAX_FILES } from "@/lib/academic";

type Option = { value: string; label: string };
type Errors = Partial<Record<string, keyof Dictionary["form"]["errors"]>>;

export interface PlanOption {
  value: string;
  duration: string;
  price: string;
}

export interface RequestFormProps {
  lang: Locale;
  d: Dictionary;
  levels: Option[];
  domains: Option[];
  /** Offer 1: fixed-price durations to choose from. Absent for offer 2. */
  plans?: PlanOption[];
  /** Offer 1: preselected duration. Offer 2: the service the request is about. */
  service: string;
  /** Offer 2: document type picked before opening the form, if any. */
  reportType?: string;
  /** Offer 2: what was picked before opening the form, shown as a reminder. */
  requestedLabel?: string;
}

export default function RequestForm(props: RequestFormProps) {
  const { lang, d } = props;
  const f = d.form;
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const isPlan = Boolean(props.plans);

  function checkFiles(list: FileList | null): Errors["files"] | undefined {
    if (!list) return undefined;
    if (list.length > MAX_FILES) return "tooManyFiles";
    for (const file of Array.from(list)) {
      if (file.size > MAX_FILE_SIZE) return "fileTooLarge";
      if (!ALLOWED_EXTENSIONS.some((ext) => file.name.toLowerCase().endsWith(ext))) return "fileType";
    }
    return undefined;
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    const form = e.currentTarget;
    const fileInput = form.elements.namedItem("files") as HTMLInputElement | null;
    const fileErr = checkFiles(fileInput?.files ?? null);
    if (fileErr) {
      setErrors({ files: fileErr });
      setFormError(f.errors.fixErrors);
      return;
    }
    setSubmitting(true);
    try {
      const data = new FormData(form);
      data.set("locale", lang);
      const res = await fetch("/api/academic-requests", { method: "POST", body: data });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok) {
        router.push(`/${lang}/academic-support/request/success?ref=${encodeURIComponent(json.reference)}${isPlan ? "&offer=client" : ""}`);
        return;
      }
      if (json.errors) {
        setErrors(json.errors);
        setFormError(f.errors.fixErrors);
        const first = Object.keys(json.errors)[0];
        (form.elements.namedItem(first) as HTMLElement | null)?.focus?.();
      } else {
        setFormError(f.errors.generic);
      }
    } catch {
      setFormError(f.errors.generic);
    } finally {
      setSubmitting(false);
    }
  }

  function field(name: string, label: string, control: ReactNode, opts: { optional?: boolean; help?: string; wide?: boolean } = {}) {
    const err = errors[name];
    return (
      <div className={opts.wide ? "sm:col-span-2" : ""}>
        <label htmlFor={name} className="label">
          {label}{" "}
          {opts.optional ? (
            <span className="font-normal text-slate-400">({d.common.optional})</span>
          ) : (
            <span className="text-red-600" aria-label={d.common.required}>*</span>
          )}
        </label>
        {control}
        {opts.help && <p className="mt-1 text-xs text-slate-500">{opts.help}</p>}
        {err && (
          <p id={`${name}-error`} className="mt-1 text-xs font-medium text-red-600">
            {f.errors[err]}
          </p>
        )}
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

  const select = (name: string, options: Option[], defaultValue = "") => (
    <select {...aria(name)} required defaultValue={defaultValue} className="input">
      <option value="" disabled>{f.select}</option>
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );

  const section = (title: string, children: ReactNode) => (
    <fieldset className="rounded-3xl border border-slate-200 bg-surface p-6 shadow-sm transition focus-within:border-brand-200 focus-within:shadow-lg focus-within:shadow-brand-900/5 sm:p-8">
      <legend className="sr-only">{title}</legend>
      <h2 className="mb-6 flex items-center gap-3 text-lg font-bold text-slate-900"><span className="h-6 w-1.5 rounded-full bg-accent-400" aria-hidden />{title}</h2>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">{children}</div>
    </fieldset>
  );

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate={false} className="space-y-6" encType="multipart/form-data">
      {/* Honeypot */}
      <div className="hidden" aria-hidden>
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>

      {props.plans ? (
        section(d.plans.planSection, (
          <div role="radiogroup" aria-label={d.plans.planSection} className="grid grid-cols-1 gap-3 sm:col-span-2 sm:grid-cols-2">
            {props.plans.map((o) => (
              <label
                key={o.value}
                className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-slate-200 px-4 py-3.5 transition hover:border-brand-300 has-checked:border-brand-700 has-checked:bg-tint has-checked:ring-1 has-checked:ring-brand-700 dark:has-checked:border-brand-500 dark:has-checked:ring-brand-500"
              >
                <span className="flex items-center gap-3">
                  <input type="radio" name="service" value={o.value} required defaultChecked={o.value === props.service} className="h-4 w-4 accent-brand-800" />
                  <span className="text-sm font-semibold whitespace-nowrap text-slate-700">{o.duration}</span>
                </span>
                <span className="text-lg font-extrabold whitespace-nowrap text-ink">{o.price}</span>
              </label>
            ))}
            {errors.service && <p className="text-xs font-medium text-red-600">{f.errors.required}</p>}
          </div>
        ))
      ) : (
        <>
          <input type="hidden" name="service" value={props.service} />
          {props.reportType && <input type="hidden" name="reportType" value={props.reportType} />}
          {props.requestedLabel && (
            <p className="rounded-2xl border border-brand-200 dark:border-brand-700 bg-surface px-5 py-4 text-sm text-slate-600 shadow-sm">
              {d.plans.requested} <strong className="text-ink">{props.requestedLabel}</strong>
            </p>
          )}
        </>
      )}

      {section(f.sections.contact, <>
        {field("fullName", f.fields.fullName, <input {...aria("fullName")} required maxLength={120} autoComplete="name" placeholder={f.placeholders.fullName} className="input" />, { wide: true })}
        {field("email", f.fields.email, <input {...aria("email")} type="email" required autoComplete="email" dir="ltr" placeholder={f.placeholders.email} className="input" />)}
        {field("phone", f.fields.phone, <input {...aria("phone")} type="tel" required autoComplete="tel" dir="ltr" placeholder={f.placeholders.phone} className="input" />)}
      </>)}

      {section(f.sections.academic, <>
        {field("university", f.fields.university, <input {...aria("university")} required maxLength={200} placeholder={f.placeholders.university} className="input" />, { wide: true })}
        {field("academicLevel", f.fields.academicLevel, select("academicLevel", props.levels))}
        {field("specialty", f.fields.specialty, <input {...aria("specialty")} required maxLength={200} placeholder={f.placeholders.specialty} className="input" />)}
        {field("domain", f.fields.domain, select("domain", props.domains), { wide: true })}
      </>)}

      {!isPlan && section(d.plans.subjectSection, <>
        {field("description", f.fields.description, <textarea {...aria("description")} required minLength={10} maxLength={5000} rows={7} placeholder={f.placeholders.description} className="input" />, { wide: true })}
      </>)}

      {isPlan && section(f.sections.files, <>
        {field("files", f.fields.files, (
          <input
            {...aria("files")}
            type="file"
            multiple
            accept={ALLOWED_EXTENSIONS.join(",")}
            className="block w-full text-sm text-slate-600 file:me-3 file:rounded-lg file:border-0 file:bg-tint file:px-4 file:py-2 file:font-semibold file:text-link hover:file:bg-brand-100"
            onChange={(e) => setErrors((p) => ({ ...p, files: checkFiles(e.currentTarget.files) }))}
          />
        ), { optional: true, help: f.filesHelp, wide: true })}
      </>)}

      <div className="rounded-3xl border border-slate-200 bg-surface p-6 shadow-sm sm:p-8">
        {!isPlan && (
          <div className="mb-6">
            <label className="flex items-start gap-3 text-sm text-slate-700">
              <input type="checkbox" {...aria("consent")} required className="mt-1 h-4 w-4 rounded border-slate-300 text-link" />
              <span>{f.consent}</span>
            </label>
            {errors.consent && <p className="mt-2 text-xs font-medium text-red-600">{f.errors.consent}</p>}
          </div>
        )}
        {formError && <p role="alert" className="mb-6 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{formError}</p>}
        <button type="submit" disabled={submitting} className="btn-primary w-full rounded-full py-3.5 text-base shadow-lg shadow-brand-800/20 hover:shadow-xl sm:w-auto sm:px-12">
          {submitting && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden />}
          {submitting ? f.submitting : f.submit}
        </button>
      </div>
    </form>
  );
}
