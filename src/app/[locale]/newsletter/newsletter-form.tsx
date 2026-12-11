"use client";

import { useTranslations } from "next-intl";
import { useState, useSyncExternalStore } from "react";

import { Arrow } from "@/components/site/arrow";

const KEY = "pharos.newsletter";

function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  return () => window.removeEventListener("storage", listener);
}

function readSaved() {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

/** No list, no server: the address is kept in this browser so the page is not a dead end. */
export default function NewsletterForm() {
  const t = useTranslations("newsletterRail");
  const [email, setEmail] = useState("");
  const persisted = useSyncExternalStore(subscribe, readSaved, () => null);
  const [sessionValue, setSaved] = useState<string | null | undefined>(undefined);
  const saved = sessionValue === undefined ? persisted : sessionValue;

  return (
    <form
      className="nlform"
      onSubmit={(event) => {
        event.preventDefault();
        const value = email.trim();
        if (!value) return;
        try {
          window.localStorage.setItem(KEY, value);
        } catch {
          /* storage disabled: the confirmation still tells the truth, nothing left the page */
        }
        setSaved(value);
      }}
    >
      <label>
        <span>{t("label")}</span>
        <input
          type="email"
          value={email}
          placeholder={t("placeholder")}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="email"
          required
        />
      </label>
      <button className="sq" type="submit">
        <span>{t("button")}</span>
        <span>
          <Arrow />
        </span>
      </button>
      {saved ? (
        <div className="nlsaved">
          <b>{t("saved")}</b>
          <p>{t("savedBody")}</p>
          <button
            type="button"
            className="ghost"
            onClick={() => {
              try {
                window.localStorage.removeItem(KEY);
              } catch {
                /* nothing to clear */
              }
              setSaved(null);
              setEmail("");
            }}
          >
            {t("clear")}
          </button>
        </div>
      ) : null}
      <p className="accnote">{t("note")}</p>
    </form>
  );
}
