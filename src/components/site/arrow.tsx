import { useLocale } from "next-intl";

/** The forward arrow: points right in English and left in Arabic. */
export function Arrow() {
  return <>{useLocale() === "ar" ? "←" : "→"}</>;
}
