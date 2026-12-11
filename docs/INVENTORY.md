# INVENTORY (Step 3)

Full catalogue coverage target (model families, official current ranges):

- BMW: ~58 families
- MINI: ~8 families
- Rolls-Royce: ~7 families
- Total: ~73 families

Seeding plan: 15 models first (5 per brand), then fill the rest as data-only work. Variant-level specs need one more research pass before the seed is written; every Model record must carry its sourceUrl (see FOUNDATION.md section 4).

## Status after Step 3 (Dec 5 2026)

- The ~73 family figure is UNCONFIRMED and is a global lineup count, not what is sold in Egypt. Do not present it as an Egypt catalogue.
- Seeded: 15 models, 23 variants (5 per brand). Every model has an official sourceUrl and sourceMarket. egyptAvailability is "unknown" on all 15.
- Specs pending (no usable official figures found): MINI Cooper Convertible, MINI Countryman (dimensions only), Rolls-Royce Ghost, Rolls-Royce Black Badge Cullinan. BMW M3 variants other than Competition M xDrive carry power, 0-100, consumption and CO2 only.
- Older or preliminary sources: Rolls-Royce Phantom and Cullinan use APAC brochures (Cullinan is dated Aug 2018, original generation); Spectre uses the launch release (range and 0-100 preliminary); BMW i4 pages are marked provisional.
- Spec market differs per model (SG, MY, IL, UK, APAC, INTL), so numbers are indicative, not an Egypt spec sheet.

## BMW generation reference

`GET /api/generations` serves the supplied BMW generation index. Optional `brand`, `model`, and `chassisCode` filters match whole values without regard to case and can be combined.

- `/api/generations?brand=bmw`
- `/api/generations?brand=bmw&model=3%20Series`
- `/api/generations?brand=bmw&chassisCode=E30`

The source marks the entries as requiring verification. It supplies approximate generation-level years and allows missing end years and chassis codes. The showroom catalogue and its prices continue to come from `/api/models` and `/api/variants`.
