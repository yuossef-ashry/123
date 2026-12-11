"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";

import { CurrencyToggle } from "./currency-toggle";
import LangLink from "./lang-link";
import ThemeToggle from "./theme-toggle";

export type NavigationItem = { href: string; label: string; active: boolean };

export type NavigationMarque = {
  id: "bmw" | "mini" | "rolls-royce";
  href: string;
  label: string;
  model: string;
  explore: string;
  image: string;
  height: number;
  alt: string;
};

type Props = {
  locale: string;
  primary: NavigationItem[];
  secondary: NavigationItem[];
  testDrive: NavigationItem;
  marques: NavigationMarque[];
  switchPath: string;
  labels: {
    home: string;
    main: string;
    secondary: string;
    open: string;
    close: string;
    closeLabel: string;
    discover: string;
    allBrands: string;
    preferences: string;
    light: string;
    dark: string;
    darkMode: string;
  };
};

function NavigationArrow() {
  return (
    <span className="sig-arrow" aria-hidden="true">
      <i />
    </span>
  );
}

function MenuIcon() {
  return (
    <span className="sig-menu-icon" aria-hidden="true">
      <i />
      <i />
    </span>
  );
}

export default function SignatureNavigation({
  locale,
  primary,
  secondary,
  testDrive,
  marques,
  switchPath,
  labels,
}: Props) {
  const pathname = usePathname();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const closingAnimation = useRef<Animation | null>(null);
  const backdropPress = useRef(false);
  const [open, setOpen] = useState(false);
  const [selection, setSelection] = useState<NavigationMarque["id"] | null>(null);
  const [hovered, setHovered] = useState<NavigationMarque["id"] | null>(null);
  const [focused, setFocused] = useState<NavigationMarque["id"] | null>(null);

  const home = `/${locale}`;
  const otherLocale = locale === "ar" ? "en" : "ar";
  const otherLanguage = otherLocale === "ar" ? "العربية" : "English";
  const activeMarque = marques.find((marque) => marque.id === (hovered ?? focused ?? selection));

  const finishClose = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog?.open) return;
    closingAnimation.current = null;
    dialog.close();
    delete dialog.dataset.closing;
    delete dialog.dataset.classicScrollbar;
    setOpen(false);
    setHovered(null);
    setFocused(null);
    openerRef.current?.focus({ preventScroll: true });
  }, []);

  function showMenu() {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    if (window.innerWidth > document.documentElement.clientWidth) {
      dialog.dataset.classicScrollbar = "";
    }
    dialog.showModal();
    dialog.querySelector(".sig-scroll")?.scrollTo(0, 0);
    closeRef.current?.focus({ preventScroll: true });
    setOpen(true);
  }

  function dismissMenu() {
    const dialog = dialogRef.current;
    if (!dialog?.open || "closing" in dialog.dataset) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finishClose();
      return;
    }
    dialog.dataset.closing = "";
    const animation = dialog
      .getAnimations()
      .find((item) => item instanceof CSSAnimation && item.animationName === "sig-panel-out");
    if (!animation) {
      finishClose();
      return;
    }
    closingAnimation.current = animation;
    function settle() {
      if (closingAnimation.current === animation) finishClose();
    }
    animation.finished.then(settle, settle);
  }

  // Route links close before navigating. History traversal can also change a
  // route or query underneath an open menu.
  useEffect(() => {
    function handleHistory() {
      finishClose();
    }
    window.addEventListener("popstate", handleHistory);
    return () => window.removeEventListener("popstate", handleHistory);
  }, [finishClose]);

  useEffect(() => {
    if (!dialogRef.current?.open) return;
    const frame = window.requestAnimationFrame(finishClose);
    return () => window.cancelAnimationFrame(frame);
  }, [pathname, finishClose]);

  function cycleFocus(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== "Tab") return;
    if ("closing" in event.currentTarget.dataset) {
      event.preventDefault();
      return;
    }
    const controls = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"),
    ).filter((control) => control.getClientRects().length > 0);
    const first = controls[0];
    const last = controls.at(-1);
    const current = document.activeElement;
    const target =
      event.shiftKey && current === first
        ? last
        : !event.shiftKey && current === last
          ? first
          : undefined;
    if (target) {
      event.preventDefault();
      target.focus();
    }
  }

  function destination(item: NavigationItem, inMenu: boolean, withArrow = false) {
    return (
      <Link
        key={item.href}
        className="sig-link"
        href={item.href}
        aria-current={item.active ? "page" : undefined}
        prefetch={false}
        onNavigate={inMenu ? finishClose : undefined}
      >
        <span>{item.label}</span>
        {withArrow && <NavigationArrow />}
      </Link>
    );
  }

  function booking(inMenu: boolean, mobile = false) {
    return (
      <Link
        className={`sig-cta ${mobile ? "sig-mobile-cta" : "sig-desktop-cta"}`}
        href={testDrive.href}
        aria-current={testDrive.active ? "page" : undefined}
        prefetch={false}
        onNavigate={inMenu ? finishClose : undefined}
      >
        <span>{testDrive.label}</span>
        <NavigationArrow />
      </Link>
    );
  }

  function masthead(inMenu: boolean) {
    return (
      <div className="sig-bar">
        <Link
          href={home}
          className="sig-wordmark"
          aria-label={labels.home}
          aria-current={pathname === home ? "page" : undefined}
          onNavigate={inMenu ? finishClose : undefined}
        >
          <span className="sig-lockup" dir="ltr" aria-hidden="true">
            <span className="sig-wordmark-name">Pharos</span>
            <span className="sig-wordmark-suffix">Motors</span>
          </span>
        </Link>
        <nav className="sig-inline" aria-label={labels.main}>
          {primary.map((item) => destination(item, inMenu))}
        </nav>
        <div className="sig-end">
          {booking(inMenu)}
          <div className="sig-utilities">
            <Suspense
              fallback={
                <span className="sig-language" lang={otherLocale}>
                  {otherLanguage}
                </span>
              }
            >
              <LangLink
                className="sig-language"
                locale={otherLocale}
                label={otherLanguage}
                fallbackPath={switchPath}
                onNavigate={inMenu ? finishClose : undefined}
              />
            </Suspense>
            {inMenu ? (
              <button
                ref={closeRef}
                className="sig-menu-button"
                type="button"
                data-dismiss
                onClick={dismissMenu}
                aria-label={labels.closeLabel}
              >
                <span>{labels.close}</span>
                <MenuIcon />
              </button>
            ) : (
              <button
                ref={openerRef}
                className="sig-menu-button"
                type="button"
                data-show
                onClick={showMenu}
                aria-haspopup="dialog"
                aria-expanded={open}
                aria-controls="signature-menu"
              >
                <span>{labels.open}</span>
                <MenuIcon />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  function picture(marque: NavigationMarque, closeup = false) {
    return (
      <Image
        key={marque.id}
        src={marque.image}
        alt={marque.alt}
        width={900}
        height={marque.height}
        unoptimized
        loading="lazy"
        data-picture={marque.id}
        aria-hidden={closeup ? activeMarque?.id !== marque.id : undefined}
      />
    );
  }

  return (
    <div className="sig-navigation">
      <header className="sig-header">{masthead(false)}</header>
      <noscript>
        <style>{".sig-header [data-show]{display:none}"}</style>
        <nav className="sig-fallback" aria-label={labels.main}>
          <div className="sig-fallback-primary">
            {[...primary, testDrive].map((item) => destination(item, false))}
          </div>
          {secondary.map((item) => destination(item, false))}
        </nav>
      </noscript>
      <dialog
        id="signature-menu"
        ref={dialogRef}
        className="sig-dialog"
        aria-label={labels.main}
        onCancel={(event) => {
          event.preventDefault();
          dismissMenu();
        }}
        onPointerDown={(event) => {
          backdropPress.current =
            event.target === event.currentTarget &&
            event.clientY > event.currentTarget.getBoundingClientRect().bottom;
        }}
        onClick={(event) => {
          if (
            backdropPress.current &&
            event.target === event.currentTarget &&
            event.clientY > event.currentTarget.getBoundingClientRect().bottom
          )
            dismissMenu();
          backdropPress.current = false;
        }}
        onKeyDown={cycleFocus}
      >
        <div className="sig-dialog-frame">
          <div className="sig-dialog-header">{masthead(true)}</div>
          <div className="sig-scroll">
            <div className="sig-content">
              <nav className="sig-entries" aria-label={labels.main}>
                {primary.map((item) => destination(item, true, true))}
              </nav>
              <section
                className="sig-exhibit"
                data-exhibit
                data-preview={activeMarque?.id ?? ""}
                aria-label={labels.discover}
                onPointerLeave={() => setHovered(null)}
                onBlur={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget)) setFocused(null);
                }}
              >
                <div className="sig-marques" role="group" aria-label={labels.discover}>
                  {marques.map((marque) => (
                    <button
                      key={marque.id}
                      type="button"
                      className="sig-marque"
                      data-marque={marque.id}
                      aria-pressed={selection === marque.id}
                      aria-controls="signature-marque-stage"
                      onPointerEnter={(event) => {
                        if (
                          event.pointerType !== "touch" &&
                          window.matchMedia("(hover: hover) and (pointer: fine)").matches
                        ) {
                          setHovered(marque.id);
                        }
                      }}
                      onFocus={(event) => {
                        setHovered(null);
                        if (event.currentTarget.matches(":focus-visible")) setFocused(marque.id);
                      }}
                      onClick={() => {
                        setSelection((current) => (current === marque.id ? null : marque.id));
                        setHovered(null);
                        setFocused(null);
                      }}
                    >
                      {marque.label}
                    </button>
                  ))}
                </div>
                <div className="sig-stage" id="signature-marque-stage">
                  <div className="sig-triptych" aria-hidden={Boolean(activeMarque)}>
                    {marques.map((marque) => picture(marque))}
                  </div>
                  <div className="sig-closeup">
                    {marques.map((marque) => picture(marque, true))}
                  </div>
                </div>
                <div className="sig-photo-caption">
                  <span data-caption aria-live="polite">
                    {activeMarque?.model ?? labels.discover}
                  </span>
                  <Link
                    data-photo-link
                    href={activeMarque?.href ?? `${home}/brands`}
                    onNavigate={finishClose}
                    prefetch={false}
                  >
                    <span>{activeMarque?.explore ?? labels.allBrands}</span>
                    <NavigationArrow />
                  </Link>
                </div>
              </section>
              <div className="sig-aux">
                <nav className="sig-secondary" aria-label={labels.secondary}>
                  {secondary.map((item) => destination(item, true))}
                </nav>
                <div className="sig-preferences" role="group" aria-label={labels.preferences}>
                  <ThemeToggle
                    labelLight={labels.light}
                    labelDark={labels.dark}
                    darkModeLabel={labels.darkMode}
                  />
                  <CurrencyToggle />
                </div>
              </div>
            </div>
          </div>
          <div className="sig-action-dock">{booking(true, true)}</div>
        </div>
      </dialog>
    </div>
  );
}
