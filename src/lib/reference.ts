import "server-only";
import { randomBytes } from "node:crypto";

// No 0/O/1/I to keep references easy to read over the phone.
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function randomCode(length: number): string {
  const bytes = randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i++) out += ALPHABET[bytes[i] % ALPHABET.length];
  return out;
}

/** e.g. PDA-261214-7KQ4M  (PrimeDev Academic, date, random part) */
export function newRequestReference(now = new Date()): string {
  const y = String(now.getFullYear()).slice(2);
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `PDA-${y}${m}${d}-${randomCode(5)}`;
}

/** e.g. STG-261217-7KQ4M (internship application) */
export function newApplicationReference(now = new Date()): string {
  return newRequestReference(now).replace("PDA", "STG");
}

/** e.g. DEV-2612-4H7KQ */
export function newQuotationNumber(now = new Date()): string {
  const y = String(now.getFullYear()).slice(2);
  const m = String(now.getMonth() + 1).padStart(2, "0");
  return `DEV-${y}${m}-${randomCode(5)}`;
}

/** e.g. ATT-2612-4H7KQ or CER-2612-9WMXT */
export function newCredentialNumber(type: "ATTESTATION" | "CERTIFICATION", now = new Date()): string {
  const y = String(now.getFullYear()).slice(2);
  const m = String(now.getMonth() + 1).padStart(2, "0");
  return `${type.slice(0, 3)}-${y}${m}-${randomCode(5)}`;
}

export function newToken(): string {
  return randomBytes(24).toString("base64url");
}
