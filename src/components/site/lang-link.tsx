"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useSyncExternalStore } from "react";

function subscribeToHash(update: () => void) {
  window.addEventListener("hashchange", update);
  window.addEventListener("popstate", update);
  return () => {
    window.removeEventListener("hashchange", update);
    window.removeEventListener("popstate", update);
  };
}

function translatedHref(locale: string, pathname: string, search: string, hash: string) {
  const path = pathname.replace(/^\/(en|ar)(?=\/|$)/, "");
  return `/${locale}${path === "/" ? "" : path}${search}${hash}`;
}

/**
 * The other language of the page you are on, query string included.
 * Falls back to a page's own path when the router path has no locale prefix.
 */
export default function LangLink({
  locale,
  label,
  fallbackPath = "",
  onNavigate,
  className,
}: {
  locale: string;
  label: string;
  fallbackPath?: string;
  onNavigate?: () => void;
  className?: string;
}) {
  const pathname = usePathname() ?? fallbackPath.split(/[?#]/)[0];
  const params = useSearchParams();
  const router = useRouter();
  const hash = useSyncExternalStore(
    subscribeToHash,
    () => window.location.hash,
    () => "",
  );
  const query = params?.toString();
  const href = translatedHref(locale, pathname, query ? `?${query}` : "", hash);

  return (
    <Link
      href={href}
      className={className}
      hrefLang={locale}
      lang={locale}
      prefetch={false}
      onNavigate={(event) => {
        const { pathname, search, hash } = window.location;
        // Native history updates the address before Next's hooks re-render.
        const currentHref = translatedHref(locale, pathname, search, hash);
        if (currentHref !== href) {
          event.preventDefault();
          router.push(currentHref);
        }
        onNavigate?.();
      }}
    >
      {label}
    </Link>
  );
}
