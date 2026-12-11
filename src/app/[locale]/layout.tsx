import type { Metadata } from "next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import RrMotion from "@/components/motion/rr-motion";
import { Providers } from "@/components/providers";
import { routing } from "@/i18n/routing";
import { metadataBase } from "@/lib/seo";
import { getMoneyContext } from "@/lib/money";

import "../globals.css";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    metadataBase,
    title: t("title"),
    description: t("description"),
    applicationName: "Pharos Motors",
    openGraph: {
      type: "website",
      siteName: "Pharos Motors",
      locale: locale === "ar" ? "ar_EG" : "en_GB",
      alternateLocale: locale === "ar" ? "en_GB" : "ar_EG",
      images: [{
        url: "/images/home/hero-room-16x10.jpg",
        width: 1440,
        height: 900,
        alt: locale === "ar" ? "سيارات بي إم دبليو وميني ورولز رويس في صالة فاروس موتورز" : "BMW, MINI and Rolls-Royce cars in the Pharos Motors concept showroom",
      }],
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  // Currency and the EGP/USD rate are resolved on the server so the first paint is already honest.
  const money = await getMoneyContext();

  return (
    <html
      lang={locale}
      dir={locale === "ar" ? "rtl" : "ltr"}
      data-theme="dark"
      suppressHydrationWarning
    >
      <head>
        {/* Dark is the default theme; a stored choice is applied before first paint. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var t=localStorage.getItem('pharos-theme');document.documentElement.dataset.theme=t==='light'?'light':'dark'}catch(e){document.documentElement.dataset.theme='dark'}",
          }}
        />
      </head>
      <body>
        <NextIntlClientProvider>
          <Providers money={money}>
            <RrMotion />
            {children}
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
