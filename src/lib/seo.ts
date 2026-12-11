import { routing } from "@/i18n/routing";

export const metadataBase = new URL(
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://pharos-motors.vercel.app",
);

/** Canonical and hreflang for the same page in both locales. */
export function alternates(locale: string, path: string) {
  const suffix = path.replace(/^\/(en|ar)(?=\/|$)/, "").replace(/\/+$/, "");
  const localized = (lang: string) => new URL(`/${lang}${suffix}`, metadataBase).href;
  return {
    canonical: localized(locale),
    languages: {
      ...Object.fromEntries(routing.locales.map((lang) => [lang, localized(lang)])),
      "x-default": localized(routing.defaultLocale),
    },
  };
}
