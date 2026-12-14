"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { sendMail, teamEmail } from "@/lib/mailer";

export async function respondToQuote(formData: FormData) {
  const token = String(formData.get("token") ?? "");
  const decision = String(formData.get("decision") ?? "");
  const lang = String(formData.get("lang") ?? "fr");
  if (!["ACCEPTED", "DECLINED"].includes(decision)) return;

  const quote = await prisma.quotation.findUnique({ where: { token }, include: { request: true } });
  if (!quote || quote.status !== "SENT") return;
  if (quote.validUntil && quote.validUntil < new Date()) return;

  await prisma.$transaction(async (tx) => {
    await tx.quotation.update({ where: { id: quote.id }, data: { status: decision, respondedAt: new Date() } });
    if (decision === "ACCEPTED" && quote.request.status !== "ACCEPTED") {
      await tx.academicRequest.update({ where: { id: quote.requestId }, data: { status: "ACCEPTED" } });
      await tx.statusChange.create({
        data: { requestId: quote.requestId, fromStatus: quote.request.status, toStatus: "ACCEPTED", by: "student" },
      });
    }
    await tx.requestNote.create({
      data: {
        requestId: quote.requestId,
        author: "Système",
        body: `Devis ${quote.number} ${decision === "ACCEPTED" ? "accepté" : "refusé"} par l'étudiant.`,
      },
    });
  });

  const team = teamEmail();
  if (team) {
    await sendMail({
      to: team,
      subject: `[Academic Support] Devis ${quote.number} ${decision === "ACCEPTED" ? "accepté" : "refusé"} (${quote.request.reference})`,
      html: `<p>${quote.request.fullName} a ${decision === "ACCEPTED" ? "accepté" : "refusé"} le devis ${quote.number}.</p>`,
    });
  }
  revalidatePath(`/${lang}/academic-support/quote/${token}`);
}
