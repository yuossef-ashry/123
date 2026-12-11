import { getTranslations } from "next-intl/server";

/** Placeholder for routes whose step has not started. Renders nothing user-facing yet. */
export async function PageStub() {
  const t = await getTranslations("stub");
  return (
    <main className="flex min-h-screen items-center justify-center bg-bg">
      <p className="text-sm text-muted">{t("comingSoon")}</p>
    </main>
  );
}
