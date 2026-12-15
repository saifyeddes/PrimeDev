import Image from "next/image";
import logoDark from "../../public/brand/primedev-logo-horizontal.png";
import logoLight from "../../public/brand/primedev-logo-horizontal-light.png";

/**
 * PrimeDev company logo (icon + "PrimeDev — IT Solutions & Academy").
 * `tone="light"` is the variant with white lettering, for dark backgrounds.
 * In dark mode the "dark" tone is swapped for the light one.
 * Size it with a height class, e.g. `h-12`.
 */
export default function Logo({
  className = "h-11",
  tone = "dark",
  priority = false,
}: {
  className?: string;
  tone?: "dark" | "light";
  priority?: boolean;
}) {
  const image = (src: typeof logoDark, visibility = "") => (
    <Image
      src={src}
      alt="PrimeDev — IT Solutions & Academy"
      className={`w-auto select-none ${className} ${visibility}`}
      sizes="240px"
      preload={priority && src === logoDark}
      draggable={false}
    />
  );
  if (tone === "light") return image(logoLight);
  return (
    <>
      {image(logoDark, "dark:hidden")}
      {image(logoLight, "hidden dark:block")}
    </>
  );
}
