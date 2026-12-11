"use client";

import { useTranslations } from "next-intl";

import { useMoney } from "@/components/money-provider";

export type FormOptions = {
  models: { id: string; marque: string; label: string; hero: string; tagline: string; priceEgp: number | null }[];
  showrooms: { id: string; label: string; city: string; address: string; phone: string }[];
  days: { value: string; label: string }[];
};

export function RequestSummary({ options, modelId, showroomId, date }: {
  options: FormOptions;
  modelId: string;
  showroomId: string;
  date: string;
}) {
  const t = useTranslations("testDriveRail");
  const request = useTranslations("requestPage");
  const { money } = useMoney();
  const model = options.models.find((item) => item.id === modelId);
  const showroom = options.showrooms.find((item) => item.id === showroomId);
  const day = options.days.find((item) => item.value === date);

  return (
    <div className="col l" data-reveal aria-live="polite" data-testid="request-summary">
      <div className="hd"><span>{t("carTitle")}</span><span aria-hidden="true">01</span></div>
      {model && (
        <div className="trphoto">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={model.hero} alt={model.label} decoding="async" />
        </div>
      )}
      <div className="li">
        <span>{model?.label ?? request("fields.modelPlaceholder")}</span>
        {model?.priceEgp != null && <span className="p">{t("carFrom")} <bdi>{money(model.priceEgp)}</bdi></span>}
      </div>
      {model && <div className="li sub">{model.tagline}</div>}
      <div className="hd"><span>{t("roomTitle")}</span><span aria-hidden="true">02</span></div>
      <div className="li">
        <span>{showroom?.label ?? request("fields.showroomPlaceholder")}</span>
        {showroom && <span className="p">{showroom.city}</span>}
      </div>
      {showroom && (
        <>
          <div className="li sub"><span>{showroom.address}</span><span className="p"><bdi dir="ltr">{showroom.phone}</bdi></span></div>
          <div className="conote">{request("fields.hoursNote")}</div>
        </>
      )}
      <div className="hd"><span>{request("success.rows.when")}</span><span aria-hidden="true">03</span></div>
      <div className="li">{day?.label ?? request("fields.datePlaceholder")}</div>
    </div>
  );
}
