"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useForm, useWatch, type Resolver } from "react-hook-form";

import {
  buildRequestSchema,
  makeReference,
  normalisePhone,
  REQUEST_TYPES,
  readStoredRequests,
  toStoredRequest,
  writeStoredRequests,
  type RequestType,
  type RequestValues,
} from "@/lib/requests";
import { Arrow } from "@/components/site/arrow";
import { RequestSummary, type FormOptions } from "./request-summary";

type Done = { reference: string; values: RequestValues };

export default function RequestForm({
  locale,
  options,
  initialType,
  initialModel,
  initialShowroom,
  initialDate,
  children,
}: {
  locale: string;
  options: FormOptions;
  initialType: RequestType;
  initialModel: string;
  initialShowroom: string;
  initialDate: string;
  children: ReactNode;
}) {
  const t = useTranslations("requestPage");
  const rail = useTranslations("testDriveRail");
  const uid = useId();
  const [done, setDone] = useState<Done | null>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const submitted = useRef(false);
  const lastFocusedSubmit = useRef(0);

  const schema = buildRequestSchema(
    options.models.map((m) => m.id),
    options.showrooms.map((x) => x.id),
    options.days.map((day) => day.value),
  );

  const resolver: Resolver<RequestValues> = async (values) => {
    const parsed = schema.safeParse(values);
    if (parsed.success) return { values: parsed.data, errors: {} };
    const errors: Record<string, { type: string; message: string }> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!errors[key]) errors[key] = { type: "validate", message: issue.message };
    }
    return { values: {}, errors } as ReturnType<Resolver<RequestValues>> extends Promise<infer R>
      ? R
      : never;
  };

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, submitCount, isSubmitting },
  } = useForm<RequestValues>({
    resolver,
    defaultValues: {
      type: initialType,
      modelId: initialModel,
      name: "",
      phone: "",
      showroomId: initialShowroom,
      date: initialDate,
      consent: false,
    },
  });

  const [type, modelId, showroomId, date] = useWatch({
    control, name: ["type", "modelId", "showroomId", "date"],
  });
  const errorKeys = Object.keys(errors);
  const errorCount = errorKeys.length;

  useEffect(() => {
    if (done) headingRef.current?.focus();
  }, [done]);

  // Older builds stored the whole request, including name and phone. Scrub it once.
  useEffect(() => {
    const stored = readStoredRequests();
    if (stored.length) writeStoredRequests(stored);
  }, []);

  useEffect(() => {
    if (submitCount === lastFocusedSubmit.current) return;
    lastFocusedSubmit.current = submitCount;
    if (submitCount > 0 && errorCount > 0) summaryRef.current?.focus();
  }, [submitCount, errorCount]);

  function onSubmit(values: RequestValues) {
    if (submitted.current) return;
    submitted.current = true;
    const clean = { ...values, phone: normalisePhone(values.phone) };
    const reference = makeReference(values.type);
    // Only the non-personal fields are persisted; name and phone stay in memory.
    const stored = toStoredRequest({
      reference,
      type: values.type,
      modelId: values.modelId,
      showroomId: values.showroomId,
      date: values.date,
      at: new Date().toISOString(),
    });
    if (stored) writeStoredRequests([...readStoredRequests(), stored]);
    setDone({ reference, values: clean });
    window.scrollTo({ top: 0 });
  }

  function remember(key: "model" | "showroom" | "type" | "date", value: string) {
    const url = new URL(window.location.href);
    if (key === "showroom") url.searchParams.delete("dealer");
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
    window.history.replaceState(null, "", url);
  }

  const err = (key: keyof RequestValues) => {
    const m = errors[key]?.message;
    return m ? t(`errors.${m}`) : null;
  };
  const fieldProps = (key: keyof RequestValues) => ({
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `${uid}-${key}-err` : undefined,
  });
  const renderError = (k: keyof RequestValues) =>
    errors[k] ? (
      <p id={`${uid}-${k}-err`} className="err">
        <span aria-hidden="true">✕ </span>
        {err(k)}
      </p>
    ) : null;

  function confirmation() {
    if (!done) return null;
    const v = done.values;
    const model = options.models.find((m) => m.id === v.modelId);
    const room = options.showrooms.find((x) => x.id === v.showroomId);
    const day = options.days.find((d) => d.value === v.date)?.label ?? v.date;
    return (
      <section aria-live="polite">
        <div className="hd">
          <span>{t("success.eyebrow")}</span>
          <span aria-hidden="true">✓</span>
        </div>
        <div className="cotot" ref={headingRef} tabIndex={-1}>
          <span className="lbl">{t("success.reference")}</span>
          <b>
            <bdi dir="ltr">{done.reference}</bdi>
          </b>
        </div>
        <div className="li">
          <span>{t("success.rows.type")}</span>
          <span className="p">{v.type === "drive" ? t("type.drive") : t("type.offer")}</span>
        </div>
        <div className="li">
          <span>{t("success.rows.model")}</span>
          <span className="p">{model?.label}</span>
        </div>
        <div className="li">
          <span>{t("success.rows.showroom")}</span>
          <span className="p">{room?.label}</span>
        </div>
        <div className="li">
          <span>{t("success.rows.when")}</span>
          <span className="p">{day}</span>
        </div>
        <div className="li">
          <span>{t("success.rows.name")}</span>
          <span className="p">{v.name}</span>
        </div>
        <div className="li">
          <span>{t("success.rows.phone")}</span>
          <span className="p">
            <bdi dir="ltr">{v.phone}</bdi>
          </span>
        </div>
        <div className="conote">
          {t("success.body")} {t("success.stored")}
        </div>
        <div className="li">
          <button
            type="button"
            className="link"
            onClick={() => {
              reset({ ...v, name: "", phone: "", consent: false });
              submitted.current = false;
              setDone(null);
            }}
          >
            {t("success.another")}
          </button>
          <Link className="p" href={`/${locale}/cars`}>
            {t("success.browse")}
          </Link>
        </div>
      </section>
    );
  }

  return (
    <div className="cogrid">
      <RequestSummary options={options} modelId={modelId} showroomId={showroomId} date={date} />
      <div className="col" data-reveal style={{ ["--i" as string]: "1" }}>
        <div className="hd"><span>{rail("formTitle")}</span><span>{rail("formNote")}</span></div>
        {done ? confirmation() : (
    <form onSubmit={(event) => { void handleSubmit(onSubmit)(event); }} noValidate>
      {errorKeys.length > 0 && submitCount > 0 ? (
        <div ref={summaryRef} tabIndex={-1} role="alert" className="conote">
          {t("errorSummary", { count: errorKeys.length })}
        </div>
      ) : null}

      <div className="typechips" role="group" aria-label={t("typeLabel")}>
        {REQUEST_TYPES.map((k) => (
          <label key={k} data-on={type === k ? "true" : "false"}>
            <input type="radio" value={k} className="vh" {...register("type", { onChange: () => remember("type", k) })} />
            {t(`type.${k}`)}
          </label>
        ))}
      </div>

      <div className="fields">
        <div className="field">
          <label htmlFor={`${uid}-model`}>{t("fields.model")}</label>
          <div className="in">
            <select id={`${uid}-model`} {...register("modelId", { onChange: (event) => remember("model", event.target.value) })} {...fieldProps("modelId")}>
              <option value="">{t("fields.modelPlaceholder")}</option>
              {["BMW", "MINI", "Rolls-Royce"].map((marque) => (
                <optgroup key={marque} label={marque}>
                  {options.models
                    .filter((m) => m.marque === marque)
                    .map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.label}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </div>
          {renderError("modelId")}
        </div>

        <div className="field">
          <label htmlFor={`${uid}-room`}>{t("fields.showroom")}</label>
          <div className="in">
            <select id={`${uid}-room`} {...register("showroomId", { onChange: (event) => remember("showroom", event.target.value) })} {...fieldProps("showroomId")}>
              <option value="">{t("fields.showroomPlaceholder")}</option>
              {options.showrooms.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.label}
                </option>
              ))}
            </select>
          </div>
          {renderError("showroomId")}
        </div>

        <div className="field">
          <label htmlFor={`${uid}-name`}>{t("fields.name")}</label>
          <div className="in">
            <input
              id={`${uid}-name`}
              type="text"
              autoComplete="name"
              {...register("name")}
              {...fieldProps("name")}
            />
          </div>
          {renderError("name")}
        </div>

        <div className="field">
          <label htmlFor={`${uid}-phone`}>{t("fields.phone")}</label>
          <div className="in">
            <input
              id={`${uid}-phone`}
              type="tel"
              inputMode="tel"
              dir="ltr"
              autoComplete="tel"
              placeholder="010 1234 5678"
              {...register("phone")}
              aria-invalid={errors.phone ? true : undefined}
              aria-describedby={`${uid}-phone-hint${errors.phone ? ` ${uid}-phone-err` : ""}`}
            />
          </div>
          <p id={`${uid}-phone-hint`} className="hint">
            {t("fields.phoneHint")}
          </p>
          {renderError("phone")}
        </div>

        <div className="field wide">
          <label htmlFor={`${uid}-date`}>
            {type === "drive" ? t("fields.date") : t("dateOffer")}
          </label>
          <div className="in">
            <select id={`${uid}-date`} {...register("date", { onChange: (event) => remember("date", event.target.value) })} {...fieldProps("date")}>
              <option value="">{t("fields.datePlaceholder")}</option>
              {options.days.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>
          {renderError("date")}
        </div>

      </div>

      <label className="confirm">
        <input type="checkbox" className="vh" {...register("consent")} {...fieldProps("consent")} />
        <i className="box" aria-hidden="true">
          ✓
        </i>
        <span>{t("fields.consent")}</span>
      </label>
      {renderError("consent")}

      <div className="submit">
        <button type="submit" disabled={isSubmitting}>
          <span>{t("submit")}</span>
          <span aria-hidden="true">
            <Arrow />
          </span>
        </button>
      </div>
    </form>
        )}
        {children}
      </div>
    </div>
  );
}
