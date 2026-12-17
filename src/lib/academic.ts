export const REQUEST_STATUSES = [
  "NEW",
  "UNDER_REVIEW",
  "QUOTATION_SENT",
  "ACCEPTED",
  "IN_PROGRESS",
  "AWAITING_FEEDBACK",
  "COMPLETED",
  "CANCELLED",
] as const;
export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export const OPEN_STATUSES: RequestStatus[] = [
  "NEW",
  "UNDER_REVIEW",
  "QUOTATION_SENT",
  "ACCEPTED",
  "IN_PROGRESS",
  "AWAITING_FEEDBACK",
];

export const SERVICE_CATEGORIES = ["INTERNSHIP", "PFE", "WRITING", "TECHNICAL"] as const;
export type ServiceCategory = (typeof SERVICE_CATEGORIES)[number];

/** Categories whose items are offered as "Type of report or PFE" in the form. */
export const REPORT_TYPE_CATEGORIES: ServiceCategory[] = ["INTERNSHIP", "PFE"];
/** Categories whose items are offered as "Required service" in the form. */
export const SERVICE_OPTION_CATEGORIES: ServiceCategory[] = ["WRITING", "TECHNICAL"];

export const ACADEMIC_LEVELS = [
  "LICENCE_1",
  "LICENCE_2",
  "LICENCE_3",
  "BACHELOR",
  "PREPA",
  "ENGINEERING_1",
  "ENGINEERING_2",
  "ENGINEERING_3",
  "MASTER_1",
  "MASTER_2",
  "GRADUATE",
  "OTHER",
] as const;

export const DOMAINS = [
  "COMPUTER_SCIENCE",
  "SOFTWARE_ENGINEERING",
  "AI_DATA",
  "CYBERSECURITY",
  "EMBEDDED",
  "NETWORKS_TELECOM",
  "ELECTRICAL",
  "MECHANICAL",
  "CIVIL",
  "BUSINESS",
  "ECONOMICS_ACCOUNTING",
  "MARKETING",
  "OTHER",
] as const;

export const DOCUMENT_LANGUAGES = ["fr", "en", "ar"] as const;

export const PRICING_UNITS = ["ON_QUOTE", "FIXED", "PER_PAGE"] as const;
export const COMPLEXITIES = ["LOW", "MEDIUM", "HIGH"] as const;
export type Complexity = (typeof COMPLEXITIES)[number];
export const PAYMENT_METHODS = ["CASH", "BANK_TRANSFER", "CARD", "MOBILE", "OTHER"] as const;

/** Prefix used for "required service" values that point to a package. */
export const PACKAGE_PREFIX = "package:";
/** Prefix used for "required service" values that point to a monthly support plan. */
export const PLAN_PREFIX = "plan:";
/** Service value for "support on your own project" when no precise service was picked. */
export const PROJECT_SERVICE = "project";

/** Documents issued to students of the "real client project + training" offer. */
export const CREDENTIAL_TYPES = ["ATTESTATION", "CERTIFICATION"] as const;
export type CredentialType = (typeof CREDENTIAL_TYPES)[number];
export const credentialSlug: Record<CredentialType, string> = { ATTESTATION: "attestations", CERTIFICATION: "certifications" };

/** Uploads */
export const MAX_FILES = 5;
export const MAX_FILE_SIZE = 20 * 1024 * 1024;
export const ALLOWED_EXTENSIONS = [
  ".pdf",
  ".doc",
  ".docx",
  ".odt",
  ".rtf",
  ".txt",
  ".ppt",
  ".pptx",
  ".odp",
  ".xls",
  ".xlsx",
  ".tex",
  ".bib",
  ".zip",
  ".rar",
  ".7z",
  ".png",
  ".jpg",
  ".jpeg",
];

/** Internship applications */
export const APPLICATION_STATUSES = ["NEW", "REVIEWING", "INTERVIEW", "ACCEPTED", "REJECTED"] as const;
export const CV_EXTENSIONS = [".pdf", ".doc", ".docx"];
export const MAX_CV_SIZE = 3 * 1024 * 1024;

/** "Python, SQL" -> ["Python", "SQL"] */
export function commaList(text: string): string[] {
  return [...new Set(text.split(/[,،]/).map((s) => s.trim()).filter(Boolean))];
}

/** Splits an offer description into its text and its missions (lines starting with "-"). */
export function offerContent(description: string): { intro: string; missions: string[] } {
  const lines = description.split(/\r?\n/);
  const isMission = (l: string) => /^\s*[-•]\s*\S/.test(l);
  return {
    intro: lines.filter((l) => !isMission(l)).join("\n").trim(),
    missions: lines.filter(isMission).map((l) => l.replace(/^\s*[-•]\s*/, "").trim()),
  };
}
