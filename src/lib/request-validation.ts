import { z } from "zod";
import {
  ACADEMIC_LEVELS,
  ALLOWED_EXTENSIONS,
  CV_EXTENSIONS,
  DOMAINS,
  MAX_FILE_SIZE,
  MAX_CV_SIZE,
  MAX_FILES,
} from "./academic";

/** Error codes map to keys of dictionary.form.errors */
export type FieldError =
  | "required"
  | "email"
  | "phone"
  | "tooManyFiles"
  | "fileTooLarge"
  | "fileType"
  | "consent";

const text = (max: number) => z.string().trim().min(1, "required").max(max, "required");

const contact = {
  fullName: text(120),
  email: z.string().trim().min(1, "required").max(200).email("email"),
  phone: z
    .string()
    .trim()
    .min(1, "required")
    .regex(/^\+?[0-9\s().-]{6,20}$/, "phone"),
  university: text(200),
  academicLevel: z.enum(ACADEMIC_LEVELS, { message: "required" }),
  specialty: text(200),
  domain: z.enum(DOMAINS, { message: "required" }),
  service: text(80),
  reportType: text(80).default("other"),
};

/** Offer 1 (real client project + training): PrimeDev provides the project, so nothing is asked about it. */
export const planRequestSchema = z.object({
  ...contact,
  description: z.string().optional().transform(() => ""),
});

/** Offer 2 (support on the student's own project): the subject is needed to price it. */
export const projectRequestSchema = z.object({
  ...contact,
  description: z.string({ message: "required" }).trim().min(10, "required").max(5000, "required"),
  consent: z.literal("on", { message: "consent" }),
});

/** Internship application. */
export const applicationSchema = z.object({
  fullName: contact.fullName,
  email: contact.email,
  phone: contact.phone,
  university: contact.university,
  academicLevel: contact.academicLevel,
  specialty: contact.specialty,
  message: z.string().trim().max(3000, "required").optional(),
});

export function validateCv(file: File | null): FieldError | null {
  if (!file || file.size === 0) return "required";
  if (file.size > MAX_CV_SIZE) return "fileTooLarge";
  return CV_EXTENSIONS.some((ext) => file.name.toLowerCase().endsWith(ext)) ? null : "fileType";
}

export function validateFiles(files: File[]): FieldError | null {
  if (files.length > MAX_FILES) return "tooManyFiles";
  for (const f of files) {
    if (f.size > MAX_FILE_SIZE) return "fileTooLarge";
    const name = f.name.toLowerCase();
    if (!ALLOWED_EXTENSIONS.some((ext) => name.endsWith(ext))) return "fileType";
  }
  return null;
}
