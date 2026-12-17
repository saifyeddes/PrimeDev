import Icon from "./Icon";

const looks = [
  "from-brand-600 to-brand-900",
  "from-emerald-500 to-emerald-800",
  "from-amber-500 to-orange-700",
  "from-rose-500 to-rose-800",
];

/** Icon guessed from the offer address; offers added in the admin get the cap. */
function iconFor(slug: string): string {
  if (/(^|-)(ia|ai)(-|$)/.test(slug)) return "chip";
  if (/data|donnees/.test(slug)) return "chart";
  if (/web|dev|logiciel/.test(slug)) return "code";
  return "academic";
}

export default function OfferBadge({ slug, order, className = "" }: { slug: string; order: number; className?: string }) {
  return (
    <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-white shadow-lg ${looks[(Math.max(1, order) - 1) % looks.length]} ${className}`}>
      <Icon name={iconFor(slug)} className="h-7 w-7" />
    </span>
  );
}
