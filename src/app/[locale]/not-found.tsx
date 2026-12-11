import { getLocale, getTranslations } from "next-intl/server";

/** The 404 keeps the type and the density; it does not carry the rail. */
export default async function NotFound() {
  const [t, locale] = await Promise.all([getTranslations("notFound"), getLocale()]);
  return (
    <main className="nf">
      <span className="lbl">{t("kicker")}</span>
      <h1 className="dsp">
        {t("titleA")}
        <br />
        {t("titleB")}
      </h1>
      <p>{t("body")}</p>
      <a className="sq" href={`/${locale}/cars`}>
        <span>{t("back")}</span>
        <span aria-hidden="true">{locale === "ar" ? "←" : "→"}</span>
      </a>
    </main>
  );
}
