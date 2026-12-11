import json

P = {
    "nav": {
        "models": ("Models", "الطرازات"),
        "brands": ("Brands", "الماركات"),
        "finance": ("Finance", "التمويل"),
        "showrooms": ("Showrooms", "المعارض"),
        "collection": ("Collection", "المجموعة"),
        "account": ("Account", "الحساب"),
        "currency": ("EGP / USD", "ج.م / دولار"),
    },
    "hero": {
        "eyebrow": ("Concept showroom · Alexandria, Egypt", "معرض تصوري · الإسكندرية، مصر"),
        "titleA": ("Three marques.", "ثلاث ماركات."),
        "titleB": ("One showroom.", "معرض واحد."),
        "lede": (
            "BMW, MINI and Rolls-Royce, configured and reserved in one place. Every page in English and Arabic, priced in EGP and USD.",
            "بي إم دبليو وميني ورولز رويس، تُهيَّأ وتُحجز في مكان واحد. كل صفحة بالعربية والإنجليزية، وبالأسعار بالجنيه والدولار.",
        ),
        "ctaPrimary": ("Explore the models", "استكشف الطرازات"),
        "ctaSecondary": ("Book a test drive", "احجز تجربة قيادة"),
        "micro": ("Reservation only. No payment form anywhere.", "حجز فقط. لا يوجد نموذج دفع في أي صفحة."),
        "caption": ("Rolls-Royce Spectre · from EGP 39,000,000", "رولز رويس سبيكتر · يبدأ من 39,000,000 ج.م"),
        "alt": ("Rolls-Royce Spectre inside the showroom", "رولز رويس سبيكتر داخل المعرض"),
    },
    "marques": {
        "title": ("One standard, three characters.", "معيار واحد، ثلاث شخصيات."),
        "bmwBody": (
            "Sheer driving pleasure. Power and engineering, from the 3 Series to the X5.",
            "متعة القيادة الخالصة. قوة وهندسة، من الفئة الثالثة إلى X5.",
        ),
        "miniBody": (
            "Big love, small package. Individuality for the city, from the Cooper to the Countryman.",
            "شخصية كبيرة في حجم صغير. تميّز داخل المدينة، من كوبر إلى كانتريمان.",
        ),
        "rrBody": (
            "Effortless, by design. Craftsmanship and quiet, from the Ghost to the Spectre.",
            "رفاهية بلا جهد. حِرفة وسكون، من جوست إلى سبيكتر.",
        ),
        "bmwLink": ("Explore BMW", "استكشف بي إم دبليو"),
        "miniLink": ("Explore MINI", "استكشف ميني"),
        "rrLink": ("Explore Rolls-Royce", "استكشف رولز رويس"),
    },
    "featured": {
        "title": ("One from each marque.", "طراز من كل ماركة."),
        "bmwName": ("BMW 3 Series Sedan", "بي إم دبليو الفئة الثالثة سيدان"),
        "bmwSeries": ("The sport sedan benchmark", "معيار السيدان الرياضية"),
        "miniName": ("MINI Cooper 3 Door", "ميني كوبر 3 أبواب"),
        "miniSeries": ("The icon, reimagined", "الأيقونة، من جديد"),
        "rrName": ("Rolls-Royce Ghost", "رولز رويس جوست"),
        "rrSeries": ("Post-opulent, effortlessly agile", "رفاهية بلا مبالغة، ورشاقة بلا جهد"),
        "from": ("From", "يبدأ من"),
        "bmwAlt": ("BMW 3 Series Sedan", "بي إم دبليو الفئة الثالثة سيدان"),
        "miniAlt": ("MINI Cooper 3 Door", "ميني كوبر 3 أبواب"),
        "rrAlt": ("Rolls-Royce Ghost", "رولز رويس جوست"),
    },
    "configure": {
        "title": ("Make it yours.", "اجعلها لك."),
        "body": (
            "Choose the paint, the wheels, the leather. Every choice updates the price on the same page, and nothing is reserved until you say so.",
            "اختر اللون والجنوط والجلد. كل اختيار يحدّث السعر في الصفحة نفسها، ولا شيء يُحجز قبل موافقتك.",
        ),
        "link": ("Open the configurator", "افتح المُهيئ"),
        "alt": ("BMW M3 rear quarter", "بي إم دبليو M3 من الخلف"),
    },
    "craft": {
        "title": ("Engineering, then craft.", "هندسة، ثم حِرفة."),
        "bmwBody": (
            "Straight-six engines, rear-wheel drive, and an M division that still races what it sells.",
            "محركات سداسية الأسطوانات، دفع خلفي، وقسم M الذي لا يزال يسابق ما يبيعه.",
        ),
        "miniBody": (
            "Short overhangs and a go-kart stance, with more personalisation than any other small car.",
            "مقدمات قصيرة وثبات كارت السباق، مع خيارات تخصيص أكثر من أي سيارة صغيرة أخرى.",
        ),
        "rrBody": (
            "Hand-finished interiors and a ride tuned to remove the road rather than report it.",
            "مقصورات تُنجز يدويًا، وتعليق مُعاير ليمحو الطريق بدل أن ينقله.",
        ),
    },
    "heritage": {
        "title": ("Icons never fade.", "الأيقونات لا تخبو."),
        "note": (
            "The Heritage Collection holds the cars that made the marques. No prices, no reservations, one request: a test drive.",
            "مجموعة الطرازات الكلاسيكية تضم السيارات التي صنعت الماركات. بلا أسعار ولا حجوزات، وطلب واحد فقط: تجربة قيادة.",
        ),
        "link": ("Enter the collection", "ادخل المجموعة"),
        "alt": ("BMW M3 E30 parked on a street", "بي إم دبليو M3 E30 في الشارع"),
    },
    "visit": {
        "title": ("Three doors, one Pharos.", "ثلاثة أبواب، فاروس واحد."),
        "alexName": ("Pharos Alexandria", "فاروس الإسكندرية"),
        "alexCity": ("Alexandria · flagship", "الإسكندرية · المعرض الرئيسي"),
        "alexMarques": ("BMW · MINI · Rolls-Royce", "بي إم دبليو · ميني · رولز رويس"),
        "cairoName": ("Pharos New Cairo", "فاروس القاهرة الجديدة"),
        "cairoCity": ("New Cairo", "القاهرة الجديدة"),
        "cairoMarques": ("BMW · MINI", "بي إم دبليو · ميني"),
        "zayedName": ("Pharos Sheikh Zayed", "فاروس الشيخ زايد"),
        "zayedCity": ("Sheikh Zayed · private gallery", "الشيخ زايد · صالة خاصة"),
        "zayedMarques": ("BMW · Rolls-Royce", "بي إم دبليو · رولز رويس"),
        "testDrive": ("Book a test drive", "احجز تجربة قيادة"),
        "appointment": ("Request an appointment", "اطلب موعدًا"),
    },
    "footer": {
        "note": (
            "A concept showroom for BMW, MINI and Rolls-Royce in Egypt. Built as a portfolio project.",
            "معرض تصوري لبي إم دبليو وميني ورولز رويس في مصر. مشروع بورتفوليو.",
        ),
        "explore": ("Explore", "استكشف"),
        "visit": ("Visit", "زيارة"),
        "models": ("Models", "الطرازات"),
        "catalogue": ("Catalogue", "الكتالوج"),
        "compare": ("Compare", "قارن"),
        "heritage": ("The Heritage Collection", "مجموعة الطرازات الكلاسيكية"),
        "showrooms": ("Showrooms", "المعارض"),
        "testDrive": ("Book a test drive", "احجز تجربة قيادة"),
        "myCollection": ("My Collection", "مجموعتي"),
        "account": ("Account", "الحساب"),
        "legal": (
            "Pharos Motors is an independent, fictional portfolio project. It is not affiliated with, endorsed by, or authorised by BMW, MINI, Rolls-Royce Motor Cars or BMW Group. All prices, showroom information, reservations and finance estimates are illustrative; no real transactions take place.",
            "فاروس موتورز مشروع بورتفوليو مستقل وخيالي، غير تابع لأي من الشركات المذكورة. جميع الأسعار ومعلومات المعارض والحجوزات وتقديرات التمويل توضيحية، ولا تتم أي معاملات حقيقية.",
        ),
    },
    "heritageRows": {
        "r1era": ("1980s", "الثمانينات"),
        "r1name": ("BMW M3 E30", "بي إم دبليو M3 E30"),
        "r2era": ("1950s", "الخمسينات"),
        "r2name": ("BMW 507", "بي إم دبليو 507"),
        "r3era": ("1990s", "التسعينات"),
        "r3name": ("MINI Cooper", "ميني كوبر"),
        "story": ("Story", "القصة"),
    },
}


def build(idx):
    out = {}
    for group, items in P.items():
        out[group] = {k: v[idx] for k, v in items.items()}
    return out


for path, idx in (("messages/en.json", 0), ("messages/ar.json", 1)):
    data = json.load(open(path))
    data["homePage"] = build(idx)
    json.dump(data, open(path, "w"), ensure_ascii=False, indent=2)
    print(path, "keys", sum(len(v) for v in data["homePage"].values()))
