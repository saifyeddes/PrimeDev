"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function AdminNav({
  items,
  horizontal = false,
}: {
  items: { href: string; label: string; exact?: boolean }[];
  horizontal?: boolean;
}) {
  const pathname = usePathname();
  return (
    <nav className={horizontal ? "flex gap-1 px-2 py-2 text-sm whitespace-nowrap" : "flex flex-col gap-1 p-3 text-sm"}>
      {items.map((item) => {
        const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`rounded-lg px-3 py-2 font-medium ${active ? "bg-brand-50 text-brand-800" : "text-slate-600 hover:bg-slate-50"}`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
