import "server-only";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

export interface MailInput {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
}

/** Address and secret of the Google script that sends the emails (docs/google-mail-script.gs). */
function mailScript(): { url: string; secret: string } | null {
  const url = (process.env.MAIL_SCRIPT_URL ?? "").trim();
  const secret = (process.env.MAIL_SCRIPT_SECRET ?? "").trim();
  if (!url || !secret) return null;
  if (!/^https:\/\/script\.google\.com\/macros\/.+\/exec$/.test(url)) {
    console.error("[mail] MAIL_SCRIPT_URL must look like https://script.google.com/macros/s/.../exec");
    return null;
  }
  return { url, secret };
}

/** True when emails can really leave. */
export function mailConfigured(): boolean {
  return mailScript() !== null;
}

function plainText(html: string): string {
  return html
    .replace(/<head>[\s\S]*?<\/head>/, "")
    .replace(/<br>|<\/(p|tr|td)>/g, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/\n\s*\n+/g, "\n\n")
    .trim();
}

/**
 * Sends an email from the team's Gmail, through a Google Apps Script web app,
 * when MAIL_SCRIPT_URL and MAIL_SCRIPT_SECRET are set. Otherwise (local
 * development) the email is written to storage/outbox so it can be opened in a
 * browser, and `false` is returned.
 * HTTPS and not SMTP: Render's free plan blocks the SMTP ports.
 */
export async function sendMail(input: MailInput): Promise<boolean> {
  const script = mailScript();

  if (!script) {
    try {
      const dir = path.join(/*turbopackIgnore: true*/ process.cwd(), "storage", "outbox");
      await mkdir(dir, { recursive: true });
      const safe = input.subject.replace(/[^\p{L}\p{N}-]+/gu, "_").slice(0, 60);
      const file = path.join(dir, `${Date.now()}_${safe}.html`);
      await writeFile(file, `<!-- To: ${input.to} | Subject: ${input.subject} -->\n${input.html}`);
      console.info(`[mail] Not configured. Saved "${input.subject}" for ${input.to} to ${file}`);
    } catch (err) {
      console.error("[mail] could not write outbox file", err);
    }
    return false;
  }

  try {
    // Google answers with a redirect to the result, which fetch follows.
    const res = await fetch(script.url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        secret: script.secret,
        to: input.to,
        subject: input.subject,
        html: input.html,
        text: plainText(input.html),
        replyTo: input.replyTo ?? teamEmail() ?? undefined,
      }),
      signal: AbortSignal.timeout(30_000),
    });
    const answer = await res.text();
    // The script always answers 200: only its JSON says if the email left.
    let ok = false;
    try {
      ok = res.ok && JSON.parse(answer).ok === true;
    } catch {
      // An HTML page: wrong address, or access not set to "Anyone".
    }
    if (!ok) console.error("[mail] Google script error", res.status, answer.slice(0, 300));
    return ok;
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
