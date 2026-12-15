"use server";

import { prisma } from "@/lib/db";

type Values = { rating: string; text: string };
type ReviewError = "invalid" | "busy";
export type ReviewState = { status: "idle" } | { status: "done" } | { status: "error"; error: ReviewError; values: Values };

/** The form is open to everyone, so a flood of messages stops here instead of filling the admin. */
const MAX_PENDING_PER_HOUR = 30;

/** A visitor sends a review. It stays hidden until the admin publishes it. */
export async function submitReview(_: ReviewState, fd: FormData): Promise<ReviewState> {
  // Honeypot: bots fill every field.
  if (String(fd.get("website") ?? "")) return { status: "done" };

  const values: Values = {
    rating: String(fd.get("rating") ?? "").slice(0, 1),
    text: String(fd.get("text") ?? "").trim().slice(0, 600),
  };
  if (values.text.length < 10 || !/^[1-5]$/.test(values.rating)) return { status: "error", error: "invalid", values };

  const pending = await prisma.testimonial.count({
    where: { published: false, createdAt: { gte: new Date(Date.now() - 3_600_000) } },
  });
  if (pending >= MAX_PENDING_PER_HOUR) return { status: "error", error: "busy", values };

  await prisma.testimonial.create({ data: { text: values.text, rating: Number(values.rating) } });
  return { status: "done" };
}
