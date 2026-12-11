"use client";

import { useMoney } from "@/components/money-provider";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { Arrow } from "@/components/site/arrow";
import { useBuilds, type BuildCatalogue } from "@/components/builds/builds";
import { useAppDispatch, useAppSelector } from "@/stores/hooks";
import { clearCart, clearProfile, removeLine, setProfile } from "@/stores/slices";

type Profile = { name: string; email: string; savedAt: string | null };

export default function AccountView({
  locale,
  catalogue,
}: {
  locale: string;
  catalogue: BuildCatalogue;
}) {
  const { money } = useMoney();
  const t = useTranslations("account");
  const dispatch = useAppDispatch();
  const builds = useBuilds(catalogue);
  const profile = useAppSelector((s: { profile: Profile }) => s.profile);

  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const [emailDraft, setEmailDraft] = useState<string | null>(null);
  const name = nameDraft ?? profile.name;
  const email = emailDraft ?? profile.email;
  const [saved, setSaved] = useState<string | null>(null);

  const total = builds.reduce((sum, build) => sum + build.total, 0);

  return (
    <>
      <div className="pghead">
        <div>
          <span className="lbl">{t("kicker")}</span>
          <h1 className="dsp">
            {t("titleA")}
            <br />
            {t("titleB")}
          </h1>
        </div>
        <div className="side">
          <b>{t("sideTitle")}</b>
          {t("sideBody")}
        </div>
      </div>

      <div className="accgrid">
        <section className="acccol">
          <div className="hd">
            <h2>{t("profile")}</h2>
            <span>{profile.savedAt ? t("saved") : t("savedEmpty")}</span>
          </div>
          <form
            className="accform"
            onSubmit={(event) => {
              event.preventDefault();
              const at = new Date().toISOString();
              dispatch(setProfile({ name: name.trim(), email: email.trim(), savedAt: at }));
              setNameDraft(null);
              setEmailDraft(null);
              setSaved(at);
            }}
          >
            <label>
              <span>{t("name")}</span>
              <input
                value={name}
                onChange={(event) => setNameDraft(event.target.value)}
                placeholder={t("namePlaceholder")}
                autoComplete="name"
              />
            </label>
            <label>
              <span>{t("email")}</span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmailDraft(event.target.value)}
                placeholder={t("emailPlaceholder")}
                autoComplete="email"
              />
            </label>
            <div className="row">
              <button className="sq" type="submit">
                <span>{t("save")}</span>
                <span>
                  <Arrow />
                </span>
              </button>
              {profile.savedAt ? (
                <button
                  className="ghost"
                  type="button"
                  onClick={() => {
                    dispatch(clearProfile());
                    setNameDraft(null);
                    setEmailDraft(null);
                    setSaved(null);
                  }}
                >
                  {t("delete")}
                </button>
              ) : null}
            </div>
            <p className="accnote">{t("local")}</p>
            {saved ? <p className="accnote on">{t("saved")}</p> : null}
          </form>
        </section>

        <section className="acccol">
          <div className="hd">
            <h2>{t("builds")}</h2>
            <span>{t("buildsCount", { count: builds.length })}</span>
          </div>
          {builds.length === 0 ? (
            <p className="accempty">{t("buildsEmpty")}</p>
          ) : (
            <ul className="acclist">
              {builds.map((build) => (
                <li key={build.key}>
                  <div className="nm">
                    <b>{build.modelName}</b>
                    <span>{build.variantName}</span>
                    <span className="op">
                      {t("options", { count: build.chosen.length })}
                      {" · "}
                      <bdi dir="ltr">{money(build.total)}</bdi>
                    </span>
                  </div>
                  <div className="acts">
                    <Link href={build.href ?? `/${locale}/cars`}>
                      {t("open")} <Arrow />
                    </Link>
                    <button type="button" onClick={() => dispatch(removeLine(build.key))}>
                      {t("delete")}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <div className="accfoot">
            <span>
              <bdi dir="ltr">{money(total)}</bdi>
            </span>
            {builds.length > 0 ? (
              <button type="button" className="ghost" onClick={() => dispatch(clearCart())}>
                {t("clearAll")}
              </button>
            ) : null}
          </div>
        </section>
      </div>

    </>
  );
}
