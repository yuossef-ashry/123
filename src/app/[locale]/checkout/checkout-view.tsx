"use client";

import { useMoney, useMoneyValue } from "@/components/money-provider";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useEffect, useId, useRef, useState } from "react";

import { useBuilds, type BuildCatalogue } from "@/components/builds/builds";
import { formatAddon } from "@/lib/format";
import { normalisePhone } from "@/lib/requests";
import { Arrow } from "@/components/site/arrow";

export type CheckoutCatalogue = {
  builds: BuildCatalogue;
  showrooms: { id: string; label: string }[];
  days: { value: string; label: string }[];
};

const GROUP: Record<string, string> = {
  colour: "paint",
  wheels: "wheels",
  interior: "interior",
  package: "package",
  accessory: "accessory",
};

const EG_MOBILE = /^(?:\+20|0020|20)?0?1[0125]\d{8}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type FieldName = "name" | "phone" | "email" | "showroom" | "date" | "consent";
type Errors = Partial<Record<FieldName, boolean>>;

const blankForm = {
  name: "",
  phone: "",
  email: "",
  showroom: "",
  date: "",
  notes: "",
  consent: false,
};

export default function CheckoutView({
  locale,
  catalogue,
}: {
  locale: string;
  catalogue: CheckoutCatalogue;
}) {
  const t = useTranslations("checkoutRail");
  const collection = useTranslations("collectionRail");
  const uid = useId();
  const builds = useBuilds(catalogue.builds);
  const [done, setDone] = useState<string | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [showNote, setShowNote] = useState(false);
  const errorSummary = useRef<HTMLParagraphElement>(null);
  const confirmation = useRef<HTMLDivElement>(null);
  const [values, setValues] = useState(blankForm);

  const lang = locale === "ar" ? "ar" : "en";
  const { money } = useMoney();
  const { currency, rate } = useMoneyValue();
  const rows = builds.flatMap((build) => {
    const variant = catalogue.builds.variants.find((entry) => entry.id === build.key);
    return variant && build.href ? [{ build, variant }] : [];
  });
  const total = rows.reduce((sum, { build }) => sum + build.total, 0);

  useEffect(() => {
    if (done) confirmation.current?.focus();
    else if (Object.keys(errors).length) errorSummary.current?.focus();
  }, [done, errors]);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!rows.length || done) return;
    const next: Errors = {};
    if (values.name.trim().length < 2) next.name = true;
    if (!EG_MOBILE.test(normalisePhone(values.phone))) next.phone = true;
    if (values.email.trim() && !EMAIL.test(values.email.trim())) next.email = true;
    if (!catalogue.showrooms.some((room) => room.id === values.showroom)) next.showroom = true;
    if (!catalogue.days.some((day) => day.value === values.date)) next.date = true;
    if (!values.consent) next.consent = true;
    setErrors(next);
    if (Object.keys(next).length) return;
    setValues(blankForm);
    setShowNote(false);
    setDone(`PR-${String(Date.now()).slice(-6)}`);
  }

  if (done) {
    return (
      <>
        <div className="cogrid">
          <div className="col" data-reveal style={{ ["--i" as string]: "1" }}>
            <div className="hd">
              <span>{t("sentTitle")}</span>
              <span aria-hidden="true">✓</span>
            </div>
            <div className="cotot" tabIndex={-1} ref={confirmation}>
              <span className="lbl">{t("reference")}</span>
              <b>
                <bdi dir="ltr">{done}</bdi>
              </b>
            </div>
            <div className="conote">
              {t("sentBody")} {t("stored")}
            </div>
            <div className="li">
              <Link className="link" href={`/${locale}/cars`}>
                {t("backToModels")}
              </Link>
              <Link className="p" href={`/${locale}`}>
                {t("home")}
              </Link>
            </div>
          </div>
        </div>
        <div className="mfoot">{t("note")}</div>
      </>
    );
  }

  const field = (key: "name" | "phone" | "email" | "showroom" | "date" | "notes") => ({
    value: values[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setValues((v) => ({ ...v, [key]: e.target.value })),
  });

  const validation = (key: FieldName) => ({
    "aria-invalid": errors[key] || undefined,
    "aria-describedby": errors[key] ? `${uid}-${key}-error` : undefined,
  });

  const fieldError = (key: FieldName) =>
    errors[key] ? (
      <p className="err" id={`${uid}-${key}-error`}>
        {t(`errors.${key}`)}
      </p>
    ) : null;

  return (
    <>
      <div className="cogrid">
        <div className="col l" data-reveal>
          <div className="hd">
            <span>{t("buildTitle")}</span>
            <span>{t("buildCount", { count: rows.length })}</span>
          </div>
          {rows.length === 0 ? (
            <div className="conote">{t("empty")}</div>
          ) : (
            rows.map(({ build, variant }) => (
              <div key={build.key}>
                <div className="li">
                  <span>
                    {build.modelName} · <bdi dir="ltr">{variant.name}</bdi>
                  </span>
                  <span className="p">
                    <bdi dir="ltr">{money(variant.priceEgp)}</bdi>
                  </span>
                </div>
                {build.chosen.map((option) => (
                  <div className="li sub" key={option.id}>
                    <span>
                      {t(`groups.${GROUP[option.type] ?? "package"}`)} · {option.name[lang]}
                    </span>
                    <span className="p">
                      {option.priceEgp > 0 ? (
                        <bdi>
                          {formatAddon(option.priceEgp, locale, " ", currency, rate.egpPerUsd)}
                        </bdi>
                      ) : (
                        t("included")
                      )}
                    </span>
                  </div>
                ))}
                {build.adjusted && <p className="conote">{collection("adjustedBuild")}</p>}
              </div>
            ))
          )}
          <div className="cotot">
            <span className="lbl">{t("total")}</span>
            <b>
              <bdi dir="ltr" data-count>
                {money(total)}
              </bdi>
            </b>
          </div>
          <div className="conote">{t("reserveNote")}</div>
          <div className="steps">
            <span className="lbl">{t("nextTitle")}</span>
            <ol>
              <li>
                <b>01</b>
                <span>{t("next1")}</span>
              </li>
              <li>
                <b>02</b>
                <span>{t("next2")}</span>
              </li>
              <li>
                <b>03</b>
                <span>{t("next3")}</span>
              </li>
            </ol>
          </div>
        </div>

        <div className="col" data-reveal style={{ ["--i" as string]: "1" }}>
          <div className="hd">
            <span>{t("formTitle")}</span>
            <span>{t("formStep")}</span>
          </div>
          {rows.length === 0 ? (
            <div className="li">
              <Link className="link" href={`/${locale}/cars`}>
                {t("backToModels")}
              </Link>
            </div>
          ) : (
            <form onSubmit={submit} noValidate autoComplete="off">
              {Object.keys(errors).length > 0 && (
                <p className="conote" role="alert" tabIndex={-1} ref={errorSummary}>
                  {t("errorSummary")}
                </p>
              )}
              <div className="fields">
                <div className="field wide">
                  <label htmlFor={`${uid}-name`}>{t("fields.name")}</label>
                  <div className="in">
                    <input
                      id={`${uid}-name`}
                      type="text"
                      required
                      {...validation("name")}
                      {...field("name")}
                    />
                  </div>
                  {fieldError("name")}
                </div>
                <div className="field">
                  <label htmlFor={`${uid}-phone`}>{t("fields.phone")}</label>
                  <div className="in">
                    <input
                      id={`${uid}-phone`}
                      type="tel"
                      inputMode="tel"
                      dir="ltr"
                      required
                      placeholder={t("fields.phoneHint")}
                      {...validation("phone")}
                      {...field("phone")}
                    />
                  </div>
                  {fieldError("phone")}
                </div>
                <div className="field">
                  <label htmlFor={`${uid}-email`}>{t("fields.emailOptional")}</label>
                  <div className="in">
                    <input
                      id={`${uid}-email`}
                      type="email"
                      dir="ltr"
                      {...validation("email")}
                      {...field("email")}
                    />
                  </div>
                  {fieldError("email")}
                </div>
                <div className="field">
                  <label htmlFor={`${uid}-room`}>{t("fields.showroom")}</label>
                  <div className="in">
                    <select
                      id={`${uid}-room`}
                      required
                      {...validation("showroom")}
                      {...field("showroom")}
                    >
                      <option value="">{t("fields.showroomPlaceholder")}</option>
                      {catalogue.showrooms.map((room) => (
                        <option key={room.id} value={room.id}>
                          {room.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  {fieldError("showroom")}
                </div>
                <div className="field">
                  <label htmlFor={`${uid}-date`}>{t("fields.date")}</label>
                  <div className="in">
                    <select id={`${uid}-date`} required {...validation("date")} {...field("date")}>
                      <option value="">{t("fields.datePlaceholder")}</option>
                      {catalogue.days.map((day) => (
                        <option key={day.value} value={day.value}>
                          {day.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  {fieldError("date")}
                </div>
                <div className="noterow">
                  <button
                    type="button"
                    className="link"
                    aria-expanded={showNote}
                    aria-controls={showNote ? `${uid}-notes` : undefined}
                    onClick={() => setShowNote((v) => !v)}
                  >
                    {showNote ? t("fields.hideNote") : t("fields.addNote")}
                  </button>
                </div>
                {showNote ? (
                  <div className="field tall">
                    <label htmlFor={`${uid}-notes`}>{t("fields.notes")}</label>
                    <div className="in">
                      <input
                        id={`${uid}-notes`}
                        type="text"
                        placeholder={t("fields.notesHint")}
                        {...field("notes")}
                      />
                    </div>
                  </div>
                ) : null}
                <label className="confirm">
                  <input
                    type="checkbox"
                    className="vh"
                    required
                    {...validation("consent")}
                    checked={values.consent}
                    onChange={(e) => setValues((v) => ({ ...v, consent: e.target.checked }))}
                  />
                  <i className="box" aria-hidden="true">
                    ✓
                  </i>
                  <span>{t("fields.consent")}</span>
                </label>
                {fieldError("consent")}
                <div className="submit">
                  <button type="submit">
                    <span>{t("submit")}</span>
                    <span aria-hidden="true">
                      <Arrow />
                    </span>
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
      <div className="mfoot">{t("note")}</div>
    </>
  );
}
