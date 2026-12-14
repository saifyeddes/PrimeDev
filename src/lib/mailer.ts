import "server-only";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

export interface MailInput {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
}

/**
 * Sends an email through Resend (https://resend.com) when RESEND_API_KEY is set.
 * Without a key (local development), the email is written to storage/outbox
 * so it can be opened in a browser, and `false` is returned.
 */
export async function sendMail(input: MailInput): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || "PrimeDev Academic Support <onboarding@resend.dev>";

  if (!key) {
    try {
      const dir = path.join(/*turbopackIgnore: true*/ process.cwd(), "storage", "outbox");
      await mkdir(dir, { recursive: true });
      const safe = input.subject.replace(/[^\p{L}\p{N}-]+/gu, "_").slice(0, 60);
      const file = path.join(dir, `${Date.now()}_${safe}.html`);
      await writeFile(file, `<!-- To: ${input.to} | Subject: ${input.subject} -->\n${input.html}`);
      console.info(`[mail] RESEND_API_KEY not set. Saved "${input.subject}" for ${input.to} to ${file}`);
    } catch (err) {
      console.error("[mail] could not write outbox file", err);
    }
    return false;
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [input.to],
        subject: input.subject,
        html: input.html,
        ...(input.replyTo ? { reply_to: input.replyTo } : {}),
      }),
    });
    if (!res.ok) {
      console.error("[mail] Resend error", res.status, await res.text());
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
