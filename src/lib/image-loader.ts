/**
 * Unsplash resizes its photos itself, so browsers fetch them there directly:
 * the small free server would take seconds to do it. Local files (the logo) are served as they are.
 */
export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  if (!src.startsWith("https://images.unsplash.com/")) return `${src}?w=${width}`;
  const url = new URL(src);
  url.searchParams.set("w", String(width));
  url.searchParams.set("q", String(quality ?? 70));
  return url.toString();
}
