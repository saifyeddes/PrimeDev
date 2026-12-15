/** Endless, pausable scrolling band of service names. */
export default function Marquee({ items }: { items: string[] }) {
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center gap-4 pe-4" aria-hidden={hidden || undefined}>
      {items.map((item, i) => (
        <li key={`${item}-${i}`} className="flex items-center gap-4 whitespace-nowrap">
          <span className="text-lg font-semibold text-slate-700">{item}</span>
          <span className="h-1.5 w-1.5 rounded-full bg-accent-500" />
        </li>
      ))}
    </ul>
  );
  return (
    <div className="marquee-pause relative overflow-hidden border-y border-slate-200 bg-surface py-5 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
      <div className="animate-marquee flex w-max">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
