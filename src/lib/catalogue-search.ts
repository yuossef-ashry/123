import ar from "../../messages/ar.json";
import en from "../../messages/en.json";
import type { BrandId, Model } from "@/types/contract";

// Official model names remain in the catalogue. These are Arabic spellings customers may search.
const brandAliases: Record<BrandId, string> = {
  bmw: "بي إم دبليو بي إم دابليو",
  mini: "ميني",
  "rolls-royce": "رولز رويس رولزرويس",
};

const modelAliases: Record<string, string> = {
  "bmw-3-series": "الفئة الثالثة الفئة 3 ثري سيريز إم 340 آي",
  "bmw-5-series": "الفئة الخامسة الفئة 5 فايف سيريز",
  "bmw-x5": "إكس 5 اكس فايف",
  "bmw-i4": "آي 4 اي فور",
  "bmw-m3": "إم 3 ام ثري",
  "mini-cooper-3-door": "كوبر 3 أبواب كوبر ثلاثة أبواب",
  "mini-jcw-3-door": "جون كوبر ووركس جيه سي دبليو JCW",
  "mini-cooper-convertible": "كوبر مكشوفة كوبر كونفرتبل كابريو",
  "mini-aceman": "آيسمان ايسمان إيسمان",
  "mini-countryman": "كونتريمان كانتريمان كنتري مان",
  "rr-phantom": "فانتوم",
  "rr-cullinan": "كولينان كولينن",
  "rr-spectre": "سبيكتر سبكتر",
  "rr-ghost": "جوست غوست",
  "rr-black-badge-cullinan": "بلاك بادج كولينان كولينن",
};

export function catalogueSearchTerms(model: Model): string[] {
  return [
    brandAliases[model.brandId],
    modelAliases[model.id] ?? "",
    en.catalogue.bodyDetail[model.body],
    ar.catalogue.bodyDetail[model.body],
    ...(model.body === "saloon" ? ["sedan"] : []),
    ...(model.body === "suv" ? ["إس يو في"] : []),
  ];
}
