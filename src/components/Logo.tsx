import Image from "next/image";
import logoDark from "../../public/brand/primedev-logo-horizontal.png";
import logoLight from "../../public/brand/primedev-logo-horizontal-light.png";

/**
 * PrimeDev company logo (icon + "PrimeDev — IT Solutions & Academy").
 * `tone="light"` is the variant with white lettering, for dark backgrounds.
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
  return (
    <Image
      src={tone === "light" ? logoLight : logoDark}
      alt="PrimeDev — IT Solutions & Academy"
      className={`w-auto select-none ${className}`}
      sizes="240px"
      preload={priority}
      draggable={false}
    />
  );
}
