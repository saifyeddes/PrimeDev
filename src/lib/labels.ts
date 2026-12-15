import "server-only";
import { prisma } from "./db";
import { PACKAGE_PREFIX, PLAN_PREFIX, PROJECT_SERVICE } from "./academic";
import { getDictionary, localized } from "@/i18n";
import type { Locale } from "@/i18n/config";

/** Maps catalogue keys (report types, services, packages) to labels in a language. */
export async function getCatalogueLabels(lang: Locale) {
  const [items, packages, plans] = await Promise.all([
    prisma.serviceItem.findMany(),
    prisma.package.findMany(),
    prisma.supportPlan.findMany(),
  ]);
  const d = getDictionary(lang);
  const map = new Map<string, string>();
  for (const i of items) map.set(i.key, localized(i, "name", lang));
  for (const p of packages) map.set(`${PACKAGE_PREFIX}${p.key}`, localized(p, "name", lang));
  for (const p of plans) map.set(`${PLAN_PREFIX}${p.months}`, planLabel(d, p.months));
  map.set(PROJECT_SERVICE, d.plans.offer2Title);
  const other = d.domains.OTHER;
  return (key: string) => map.get(key) ?? (key === "other" ? other : key);
}

/** "Accompagnement 4 mois" in the given dictionary. */
export function planLabel(d: ReturnType<typeof getDictionary>, months: number) {
  return d.plans.duration.replace("{n}", String(months)).replace("{unit}", months > 1 ? d.plans.months : d.plans.month);
}
