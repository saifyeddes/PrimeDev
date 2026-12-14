import { z } from "zod";
import {
  ACADEMIC_LEVELS,
  ALLOWED_EXTENSIONS,
  DOCUMENT_LANGUAGES,
  DOMAINS,
  MAX_FILE_SIZE,
  MAX_FILES,
} from "./academic";

/** Error codes map to keys of dictionary.form.errors */
export type FieldError =
  | "required"
  | "email"
  | "phone"
  | "deadline"
  | "pageCount"
  | "tooManyFiles"
  | "fileTooLarge"
  | "fileType"
  | "consent";

const text = (max: number) => z.string().trim().min(1, "required").max(max, "required");

export const requestSchema = z.object({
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
  reportType: text(80),
  domain: z.enum(DOMAINS, { message: "required" }),
  service: text(80),
  pageCount: z
    .string()
    .trim()
    .optional()
    .transform((v) => (v ? Number(v) : null))
    .refine((v) => v === null || (Number.isInteger(v) && v > 0 && v <= 2000), "pageCount"),
  deadline: z
    .string()
    .min(1, "required")
    .transform((v) => new Date(`${v}T23:59:59`))
    .refine((d) => !Number.isNaN(d.getTime()) && d.getTime() > Date.now(), "deadline"),
  documentLanguage: z.enum(DOCUMENT_LANGUAGES, { message: "required" }),
  description: z.string().trim().min(10, "required").max(5000),
  additionalInstructions: z
    .string()
    .trim()
    .max(3000)
    .optional()
    .transform((v) => v || null),
  consent: z.literal("on", { message: "consent" }),
});

export type RequestInput = z.infer<typeof requestSchema>;

export function validateFiles(files: File[]): FieldError | null {
  if (files.length > MAX_FILES) return "tooManyFiles";
  for (const f of files) {
    if (f.size > MAX_FILE_SIZE) return "fileTooLarge";
    const name = f.name.toLowerCase();
    if (!ALLOWED_EXTENSIONS.some((ext) => name.endsWith(ext))) return "fileType";
  }
  return null;
}
