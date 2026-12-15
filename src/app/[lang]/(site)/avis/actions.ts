"use server";

import { prisma } from "@/lib/db";

type Values = { reference: string; name: string; detail: string; rating: string; text: string };
type ReviewError = "invalid" | "reference" | "duplicate";
export type ReviewState = { status: "idle" } | { status: "done" } | { status: "error"; error: ReviewError; values: Values };

/** A student sends a review. It stays hidden until the admin publishes it. */
export async function submitReview(_: ReviewState, fd: FormData): Promise<ReviewState> {
  // Honeypot: bots fill every field.
  if (String(fd.get("website") ?? "")) return { status: "done" };

  const get = (key: string, max: number) => String(fd.get(key) ?? "").trim().slice(0, max);
  const values: Values = {
    reference: get("reference", 20).toUpperCase(),
    name: get("name", 60),
    detail: get("detail", 80),
    rating: get("rating", 1),
    text: get("text", 600),
  };
  const fail = (error: ReviewError): ReviewState => ({ status: "error", error, values });
  if (!values.name || values.text.length < 10 || !/^[1-5]$/.test(values.rating)) return fail("invalid");

  const request = await prisma.academicRequest.findUnique({
    where: { reference: values.reference },
    select: { id: true, testimonial: { select: { id: true } } },
  });
  if (!request) return fail("reference");
  if (request.testimonial) return fail("duplicate");
  await prisma.testimonial.create({
    data: {
      requestId: request.id,
      name: values.name,
      detail: values.detail || null,
      text: values.text,
      rating: Number(values.rating),
    },
  });
  return { status: "done" };
}
