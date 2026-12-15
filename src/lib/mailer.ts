import "server-only";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

export interface MailInput {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
}

/** EMAIL_FROM is "address" or "Name <address>"; the address must be a sender verified in Brevo. */
function sender(): { name: string; email: string } | null {
  const raw = (process.env.EMAIL_FROM ?? "").trim();
  const match = raw.match(/^(.*)<([^>]+)>$/);
  const email = (match ? match[2] : raw).trim();
  if (!email.includes("@")) return null;
  return { name: match?.[1].trim() || "PrimeDev Academic Support", email };
}

/** True when emails can really leave (Brevo key and sender are set). */
export function mailConfigured(): boolean {
  return Boolean(process.env.BREVO_API_KEY && sender());
}

/**
 * Sends an email through Brevo (https://www.brevo.com) when BREVO_API_KEY and
 * EMAIL_FROM are set. Otherwise (local development) the email is written to
 * storage/outbox so it can be opened in a browser, and `false` is returned.
 * HTTP and not SMTP: Render's free plan blocks the SMTP ports.
 */
export async function sendMail(input: MailInput): Promise<boolean> {
  const key = process.env.BREVO_API_KEY;
  const from = sender();

  if (!key || !from) {
    try {
      const dir = path.join(/*turbopackIgnore: true*/ process.cwd(), "storage", "outbox");
      await mkdir(dir, { recursive: true });
      const safe = input.subject.replace(/[^\p{L}\p{N}-]+/gu, "_").slice(0, 60);
      const file = path.join(dir, `${Date.now()}_${safe}.html`);
      await writeFile(file, `<!-- To: ${input.to} | Subject: ${input.subject} -->\n${input.html}`);
      console.info(`[mail] Brevo not configured. Saved "${input.subject}" for ${input.to} to ${file}`);
    } catch (err) {
      console.error("[mail] could not write outbox file", err);
    }
    return false;
  }

  try {
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": key, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        sender: from,
        to: [{ email: input.to }],
        subject: input.subject,
        htmlContent: input.html,
        replyTo: { email: input.replyTo ?? teamEmail() ?? from.email },
      }),
      signal: AbortSignal.timeout(20_000),
    });
    if (!res.ok) {
      console.error("[mail] Brevo error", res.status, await res.text());
      return false;
    }
    return true;
  } catch (err) {
    console.error("[mail] send failed", err);
    return false;
  }
}

export function teamEmail(): string | null {
  return process.env.TEAM_EMAIL || null;
}

export function appUrl(): string {
  return (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");
}
