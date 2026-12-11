/** Verified official publications used by the vehicle detail references. */
const publications: Readonly<Partial<Record<string, readonly [publisher: string, title: string]>>> = {
  "https://www.bmw.com.sg/en/all-models/3-series/bmw-3-series-sedan/bmw-3-series-sedan-technical-data.html":
    ["BMW Singapore", "BMW 3 Series Sedan technical data"],
  "https://www.bmw.com.sg/en/all-models/5-series/sedan/bmw-5-series-sedan-technical-data.html":
    ["BMW Singapore", "BMW 5 Series Sedan technical data"],
  "https://www.bmw.com.sg/en/all-models/5-series/sedan/bmw-5-series-sedan-overview.html":
    ["BMW Singapore", "BMW 5 Series Sedan overview"],
  "https://www.bmw.com.my/en/all-models/x-series/x5/bmw-x5-technical-data%20.html":
    ["BMW Malaysia", "BMW X5 technical data"],
  "https://www.bmw.com.my/en/topics/discover/news/2025-news/the-new-bmw-x5-ix.html":
    ["BMW Malaysia", "The new BMW X5 & iX (2025)"],
  "https://www.bmw.com.sg/en/all-models/bmw-i/i4/bmw-i4-gran-coupe-technical-data.html":
    ["BMW Singapore", "BMW i4 Gran Coupé technical data"],
  "https://www.bmw.de/de/neufahrzeuge/m/bmw-3er-m-modelle/bmw-m3-limousine-technische-daten.html":
    ["BMW Germany", "BMW M3 Limousine technische Daten"],
  "https://www.mini.co.il/content/dam/MINI/marketIL/mini_co_il/technical-specs-and-disclaimers-2026/june2026/40346%20MINI%20Cooper%203%20Doors.pdf":
    ["MINI Israel", "MINI Cooper 3-Doors technical sheet (June 2026)"],
  "https://newsroom.bmwgroup.com/emea/the-new-mini-cooper-convertible":
    ["BMW Group", "The new MINI Cooper Convertible (October 2024)"],
  "https://newsroom.bmwgroup.com/global/the-new-mini-aceman":
    ["BMW Group", "The new MINI Aceman (April 2024)"],
  "https://www.press.bmwgroup.com/deutschland/article/attachment/T0441184DE/622369#page=12":
    ["BMW Group", "The new MINI Aceman (September 2024)"],
  "https://newsroom.bmwgroup.com/global/efficient-drive-and-expressive-design-the-new-mini-countryman-c":
    ["BMW Group", "Efficient drive and expressive design: The new MINI Countryman C"],
  "https://www.mini.co.uk/content/dam/MINI/common/Range/new-generation/countryman/ice/bodytype-hub/mini-U25-ICE-vehicle-footprint.pdf.asset.1716286067116.pdf#page=3":
    ["MINI", "MINI Countryman vehicle footprint"],
  "https://www.mini.co.uk/en_GB/home/range/mini-countryman/technical-data.html":
    ["MINI UK", "MINI Countryman technical data"],
  "https://rolls-roycemotorcars-apac.com/pdf/Phantom.pdf#page=48":
    ["Rolls-Royce Motor Cars", "Phantom technical brochure, standard wheelbase"],
  "https://rolls-roycemotorcars-apac.com/pdf/Phantom.pdf#page=49":
    ["Rolls-Royce Motor Cars", "Phantom technical brochure, extended wheelbase"],
  "https://newsroom.rolls-roycemotorcars.com/rolls-royce-phantom-100-years-of-perfection/":
    ["Rolls-Royce Motor Cars", "Phantom: 100 years of perfection (2025)"],
  "https://newsroom.rolls-roycemotorcars.com/rolls-royce-presents-cullinan-series-ii-a-bold-evolution-of-the-worlds-pre-eminent-super-luxury-suv/":
    ["Rolls-Royce Motor Cars", "Rolls-Royce presents Cullinan Series II (2024)"],
  "https://newsroom.rolls-roycemotorcars.com/rolls-royce-spectre-the-rolls-royce-that-changes-everything/":
    ["Rolls-Royce Motor Cars", "Spectre: the Rolls-Royce that changes everything (2023)"],
  "https://newsroom.rolls-roycemotorcars.com/rolls-royce-ghost-a-symbol-of-endless-pure-expression":
    ["Rolls-Royce Motor Cars", "Ghost: a symbol of endless pure expression (2023)"],
  "https://newsroom.rolls-roycemotorcars.com/ghost-series-ii-the-most-advanced-driver-focused-v12-rolls-royce-ever-created":
    ["Rolls-Royce Motor Cars", "Ghost Series II (2024)"],
  "https://newsroom.rolls-roycemotorcars.com/rolls-royce-black-badge-cullinan-series-ii-the-alter-ego-evolved/":
    ["Rolls-Royce Motor Cars", "Black Badge Cullinan Series II: the alter ego, evolved (2024)"],
};

export function getSpecificationPublication(url: string) {
  return publications[url];
}
