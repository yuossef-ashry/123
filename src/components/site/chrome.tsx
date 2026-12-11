import { getTranslations } from "next-intl/server";
import Link from "next/link";
import type { ReactNode } from "react";

import { FxNote } from "./fx-note";
import SignatureNavigation, { type NavigationItem, type NavigationMarque } from "./signature-navigation";
import "./signature-navigation.css";

export type NavKey =
  "models" | "brands" | "finance" | "showrooms" | "testdrive" | "collection" | "account" | "none";

const destinations = {
  models: "/cars",
  brands: "/brands",
  finance: "/finance",
  showrooms: "/dealers",
  testdrive: "/test-drive",
  collection: "/wishlist",
  account: "/account",
} satisfies Record<Exclude<NavKey, "none">, string>;

const marquePhotos = [
  { id: "bmw", image: "/images/models/m3-card.jpg", height: 600 },
  { id: "mini", image: "/images/models/john-cooper-works-3-door-card.jpg", height: 600 },
  { id: "rolls-royce", image: "/images/models/spectre-card.jpg", height: 675 },
] as const;

async function topBar(locale: string, active: NavKey, switchPath: string) {
  const t = await getTranslations("site");
  function item(key: keyof typeof destinations): NavigationItem {
    return {
      href: `/${locale}${destinations[key]}`,
      label: key === "account" ? t("signature.account") : t(`nav.${key}`),
      active: active === key,
    };
  }
  const marques = marquePhotos.map((photo): NavigationMarque => {
    const label = t(`signature.marques.${photo.id}.name`);
    return {
      ...photo,
      href: `/${locale}/brands/${photo.id}`,
      label,
      model: t(`signature.marques.${photo.id}.model`),
      alt: t(`signature.marques.${photo.id}.alt`),
      explore: t("signature.explore", { marque: label }),
    };
  });

  return (
    <SignatureNavigation
      locale={locale} switchPath={switchPath}
      primary={[item("models"), item("brands"), item("showrooms")]}
      secondary={[item("finance"), item("collection"), item("account")]}
      testDrive={item("testdrive")} marques={marques}
      labels={{
        home: t("signature.home"),
        main: t("navLabel"),
        secondary: t("signature.secondary"),
        open: t("menu"),
        close: t("signature.close"),
        closeLabel: t("close"),
        discover: t("signature.discover"),
        allBrands: t("signature.allBrands"),
        preferences: t("signature.preferences"),
        light: t("theme.light"),
        dark: t("theme.dark"),
        darkMode: t("signature.darkMode"),
      }}
    />
  );
}


async function siteFooter(locale: string) {
  const t = await getTranslations("site");
  return (
    <footer>
      <div className="col">
        <span className="b">Pharos Motors</span>
        <p>{t("footerPlace")}</p>
      </div>
      <div className="col">
        <Link href={`/${locale}/wishlist`}>{t("nav.collection")}</Link>
        <Link href={`/${locale}/account`}>{t("nav.account")}</Link>
        <Link href={`/${locale}/finance`}>{t("nav.finance")}</Link>
        <Link href={`/${locale}/newsletter`}>{t("footer.newsletter")}</Link>
      </div>
      <div className="col">
        <span className="demo" title={t("footer.demoHint")}>
          {t("footer.instagramDemo")}
        </span>
        <details className="demo-social">
          <summary>{t("footer.whatsappDemo")}</summary>
          <p>{t("footer.whatsappStatus")}</p>
        </details>
      </div>
      <div className="col">
        <Link href={`/${locale}/legal#privacy`}>{t("footer.privacy")}</Link>
        <Link href={`/${locale}/legal#terms`}>{t("footer.terms")}</Link>
        <Link href={`/${locale}/legal#cookies`}>{t("footer.cookies")}</Link>
        <p>{t("legal")}</p>
      </div>
    </footer>
  );
}

/** Shared navigation, page content, and footer. */
export async function Shell({
  locale,
  active = "none",
  switchPath = "",
  children,
}: {
  locale: string;
  active?: NavKey;
  switchPath?: string;
  children: ReactNode;
}) {
  const t = await getTranslations("site");
  return (
    <>
      <a className="skip-link" href="#main-content">{t("skipToContent")}</a>
      {await topBar(locale, active, switchPath)}
      <div className="rrMain">
        <main id="main-content" tabIndex={-1}>
          <FxNote />
          {children}
        </main>
        {await siteFooter(locale)}
      </div>
    </>
  );
}

/** Shared header for pages that supply their own shell. */
export async function SiteHeader({
  locale,
  active = "none",
  switchPath = "",
}: {
  locale: string;
  active?: NavKey;
  switchPath?: string;
}) {
  return await topBar(locale, active, switchPath);
}

export async function SiteFooter({ locale }: { locale?: string }) {
  return await siteFooter(locale ?? "en");
}

