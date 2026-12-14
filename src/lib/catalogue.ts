import "server-only";
import { prisma } from "./db";
import { SERVICE_CATEGORIES, type ServiceCategory } from "./academic";

export async function getPricingSettings() {
  return (
    (await prisma.pricingSettings.findUnique({ where: { id: "default" } })) ??
    (await prisma.pricingSettings.create({ data: { id: "default" } }))
  );
}

export async function getPublicCatalogue() {
  const [services, packages, plans, settings] = await Promise.all([
    prisma.serviceItem.findMany({ where: { active: true }, orderBy: [{ sortOrder: "asc" }] }),
    prisma.package.findMany({ where: { active: true }, orderBy: [{ sortOrder: "asc" }] }),
    prisma.supportPlan.findMany({ where: { active: true }, orderBy: [{ sortOrder: "asc" }, { months: "asc" }] }),
    getPricingSettings(),
  ]);
  const byCategory = Object.fromEntries(
    SERVICE_CATEGORIES.map((c) => [c, services.filter((s) => s.category === c)]),
  ) as Record<ServiceCategory, typeof services>;
  return { services, byCategory, packages, plans, settings };
}
