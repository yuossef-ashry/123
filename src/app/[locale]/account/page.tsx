import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";

import { Shell } from "@/components/site/chrome";
import { getBuildCatalogue } from "@/lib/data/build-catalogue";
import { alternates } from "@/lib/seo";

import AccountView from "./account-view";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations("meta");
  return {
    title: t("account.title"),
    description: t("account.description"),
    alternates: alternates(locale, "/account"),
    robots: { index: false, follow: true },
  };
}

export default async function AccountPage() {
  const locale = await getLocale();
  return (
    <Shell locale={locale} active="account" switchPath="/account">
      <AccountView locale={locale} catalogue={await getBuildCatalogue(locale)} />
    </Shell>
  );
}
