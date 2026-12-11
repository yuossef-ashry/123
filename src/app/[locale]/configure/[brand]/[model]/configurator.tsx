"use client";

import { useMoney, useMoneyValue } from "@/components/money-provider";

import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";

import {
  buildPriceEgp,
  defaultSelection,
  optionsByKey,
  requestedVariant,
  resolveSelection,
  selectionFromQuery,
  writeBuildQuery,
  type BuildChoice,
} from "@/lib/configurator/build";
import {
  applyChoice,
  OPTION_TYPES,
  removeOption,
  type OptionType,
  type Rule,
} from "@/lib/configurator/engine";
import { formatAddon } from "@/lib/format";
import { useAppDispatch } from "@/stores/hooks";
import { addLine } from "@/stores/slices";
import type { LocalText } from "@/types/contract";
import { Arrow } from "@/components/site/arrow";

const text = (value: LocalText, locale: string) => value[locale === "ar" ? "ar" : "en"];

export type ConfigLabels = {
  groupTitles: Record<OptionType, string>;
  included: string;
  addedWith: string;
  removed: string;
  base: string;
  options: string;
  addToCollection: string;
  trims: string;
  trimTitle: string;
  photoNote: string;
  renderNote: string;
  note: string;
  reset: string;
  resetNote: string;
  optionsDemoNote: string;
  rejectedNote: string;
};

export type Trim = { id: string; name: string; priceEgp: number; options: BuildChoice[] };

export type ConfiguratorProps = {
  locale: string;
  modelName: string;
  defaultVariantId: string;
  preferred: string[];
  stage: { kind: "render" | "photo"; aspect: number; photo: string };
  renders: Record<string, string>;
  rules: Rule[];
  modelNote?: string;
  cartHref: string;
  labels: ConfigLabels;
  trims: Trim[];
};

type Feedback = { query: string; note: string | null };

export default function Configurator({
  locale,
  modelName,
  defaultVariantId,
  preferred,
  stage,
  renders,
  rules,
  modelNote,
  cartHref,
  labels,
  trims,
}: ConfiguratorProps) {
  const t = useTranslations("configureRail");
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const { money } = useMoney();
  const { currency, rate } = useMoneyValue();

  function readBuild(params: URLSearchParams) {
    const asked = requestedVariant(params);
    const trim =
      trims.find((item) => item.id === asked) ??
      trims.find((item) => item.id === defaultVariantId) ??
      trims[0];
    const { selection, rejected } = selectionFromQuery(params, trim.options, rules, preferred);
    return {
      trim,
      selection,
      adjusted: Boolean(rejected.length || (asked && asked !== trim.id) || params.has("adjusted")),
    };
  }

  const params = new URLSearchParams(searchParams.toString());
  const { trim, selection, adjusted } = readBuild(params);
  const { options, name: trimName, priceEgp: baseEgp } = trim;
  const byKey = optionsByKey(options);
  const total = buildPriceEgp(baseEgp, selection, byKey);
  const note = feedback?.query === params.toString() ? feedback.note : null;

  function updateBuild(next: Trim, choices: string[], message: string | null = null) {
    const url = new URL(window.location.href);
    const previous = url.search;
    const { selection } = resolveSelection(choices, next.options, rules, preferred);
    writeBuildQuery(url.searchParams, next.id, selection, optionsByKey(next.options));
    if (url.search !== previous) window.history.pushState(null, "", url);
    setFeedback({ query: url.searchParams.toString(), note: message });
  }

  /**
   * Another trim of the same model. Paint and interior come along; a wheel only if the new
   * trim can order it, and when it cannot the wheel row says what happened and why.
   */
  function switchTrim(next: Trim) {
    const current = readBuild(new URLSearchParams(window.location.search));
    if (next.id === current.trim.id) return;
    const nextOptions = optionsByKey(next.options);
    const kept = current.selection.filter(
      (key) => nextOptions.has(key) && !key.startsWith("package:"),
    );
    const dropped = current.selection.some((key) => !kept.includes(key));
    updateBuild(next, kept, dropped ? t("trimAdjusted") : null);
  }

  function pick(key: string) {
    const currentParams = new URLSearchParams(window.location.search);
    const { trim, selection } = readBuild(currentParams);
    const keys = optionsByKey(trim.options);
    const option = keys.get(key);
    if (!option) return;
    const available = new Set(keys.keys());
    const nameOf = (id: string) => {
      const choice = keys.get(id);
      return choice ? text(choice.name, locale) : "";
    };

    if (selection.includes(key)) {
      if (option.type === "package" || option.type === "accessory") {
        updateBuild(trim, removeOption(selection, key, rules));
      }
      return;
    }

    const result = applyChoice(selection, key, rules, available);
    if (result.conflict) {
      const conflict = result.conflict;
      // Two options that cannot be ordered together: the new pick wins, the old one goes.
      if (conflict.rule.type === "excludes") {
        const without = selection.filter((item) => item !== conflict.becauseKey);
        const retry = applyChoice(without, key, rules, available);
        if (!retry.conflict) {
          updateBuild(
            trim,
            retry.selection,
            `${nameOf(conflict.becauseKey)} ${labels.removed} ${text(conflict.rule.reason, locale)}`,
          );
          return;
        }
      }
      setFeedback({ query: currentParams.toString(), note: text(conflict.rule.reason, locale) });
      return;
    }

    updateBuild(
      trim,
      result.selection,
      result.added.length ? `${labels.addedWith} ${result.added.map(nameOf).join(", ")}` : null,
    );
  }

  /** The build goes into the cart with its option ids, then the request form takes over. */
  function addToCart() {
    const { trim, selection } = readBuild(new URLSearchParams(window.location.search));
    const chosen = trim.options.filter((option) => selection.includes(option.key));
    dispatch(
      addLine({
        variantId: trim.id,
        optionIds: chosen.filter((item) => item.type !== "accessory").map((item) => item.id),
        accessoryIds: chosen.filter((item) => item.type === "accessory").map((item) => item.id),
        qty: 1,
      }),
    );
    router.push(cartHref);
  }

  /** Back to the trim's own included build, keeping the trim you are on. */
  function resetBuild() {
    const current = readBuild(new URLSearchParams(window.location.search));
    updateBuild(
      current.trim,
      defaultSelection(current.trim.options, preferred, rules),
      labels.resetNote,
    );
  }

  const groups = OPTION_TYPES.map((type) => ({
    type,
    items: options.filter((option) => option.type === type),
  })).filter((group) => group.items.length > 0);

  const colour = selection.find((key) => byKey.get(key)?.type === "colour");
  const render = stage.kind === "render" && colour ? renders[colour] : undefined;
  const stageSrc = render ?? stage.photo;
  const noteLine = note ?? (adjusted ? labels.rejectedNote : modelNote);
  const summaryLabel = modelName.toLowerCase().endsWith(trimName.toLowerCase())
    ? t("summaryLabelPlain", { model: modelName })
    : t("summaryLabel", { model: modelName, trim: trimName });

  return (
    <>
      <div className="cfg">
        <div className="cfgstage">
          <div className="im" style={{ aspectRatio: String(stage.aspect) }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img key={stageSrc} src={stageSrc} alt={`${modelName} ${trimName}`} />
          </div>
          <div className="bar">
            <div>
              <span className="lbl">{trimName}</span>
              <b>
                <bdi dir="ltr">{modelName}</bdi>
              </b>
              <span className="photonote">{render ? labels.renderNote : labels.photoNote}</span>
            </div>
            <div className="sw" role="group" aria-label={labels.groupTitles.colour}>
              {options
                .filter((option) => option.type === "colour")
                .map((option) => {
                  const on = selection.includes(option.key);
                  return (
                    <button
                      key={option.key}
                      type="button"
                      className={on ? "on" : undefined}
                      style={{ background: "none" }}
                      aria-label={text(option.name, locale)}
                      aria-pressed={on}
                      onClick={() => pick(option.key)}
                    >
                      <i style={{ background: option.swatch ?? "transparent" }} />
                    </button>
                  );
                })}
            </div>
          </div>
        </div>

        <div className="cfgopts">
          <div className="cfgtop">
            <span>{trimName}</span>
            <button type="button" className="cfgreset" onClick={resetBuild}>
              {labels.reset}
            </button>
          </div>
          <p className="cfgnote">{labels.optionsDemoNote}</p>
          {trims.length > 1 ? (
            <div className="cgrp trimgrp">
              <div className="hd">
                <h2>{labels.trimTitle}</h2>
                <span>{t("trimCount", { count: trims.length })}</span>
              </div>
              <div className="trims" role="group" aria-label={labels.trims}>
                {trims.map((candidate) => (
                  <button
                    key={candidate.id}
                    type="button"
                    aria-pressed={candidate.id === trim.id}
                    onClick={() => switchTrim(candidate)}
                  >
                    {candidate.name}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
          {groups.map((group, index) => (
            <div className="cgrp" key={group.type}>
              <div className="hd">
                <h2>{labels.groupTitles[group.type]}</h2>
                <span>{t("optionCount", { count: group.items.length })}</span>
              </div>
              {group.items.map((option) => {
                const on = selection.includes(option.key);
                const dependency = on
                  ? rules.find(
                      (rule) =>
                        rule.type === "requires" &&
                        rule.b === option.key &&
                        selection.includes(rule.a),
                    )
                  : undefined;
                return (
                  <button
                    key={option.key}
                    type="button"
                    className={on ? "crow sel" : "crow"}
                    aria-pressed={on}
                    onClick={() => pick(option.key)}
                  >
                    <span className="nm">
                      <i className="box">{on ? "✓" : ""}</i>
                      <span>
                        {text(option.name, locale)}
                        {dependency ? (
                          <span className="fl">
                            {text(dependency.added ?? dependency.reason, locale)}
                          </span>
                        ) : null}
                      </span>
                    </span>
                    <span className="p">
                      {option.priceEgp > 0 ? (
                        <bdi>
                          {formatAddon(option.priceEgp, locale, " ", currency, rate.egpPerUsd)}
                        </bdi>
                      ) : (
                        labels.included
                      )}
                    </span>
                  </button>
                );
              })}
              {index === groups.length - 1 && noteLine ? (
                <div className="crule" role="status" data-live={note ? "true" : "false"}>
                  {noteLine}
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </div>

      <div className="csum">
        <div>
          <span className="k">{summaryLabel}</span>
          <div className="tot" key={total}>
            <bdi dir="ltr">{money(total)}</bdi>
          </div>
        </div>
        <div className="mid">
          <div>
            <span className="k">{labels.base}</span>
            <b>
              <bdi dir="ltr">{money(baseEgp)}</bdi>
            </b>
          </div>
          <div>
            <span className="k">{labels.options}</span>
            <b>
              <bdi>{formatAddon(total - baseEgp, locale, " ", currency, rate.egpPerUsd)}</bdi>
            </b>
          </div>
        </div>
        <button type="button" className="sq" onClick={addToCart}>
          <span>{labels.addToCollection}</span>
          <span>
            <Arrow />
          </span>
        </button>
      </div>

      <div className="mfoot">{labels.note}</div>
    </>
  );
}
