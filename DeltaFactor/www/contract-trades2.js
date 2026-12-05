/* Delta Factor — trade templates, part 2 (guide §۲-۱۳ b2.md, §۲-۱۴…۲-۱۸ b3.md, §۲-۱۹…۲-۲۵ b4.md; warnings §۴ warn.md) */
(function () {
  "use strict";
  var DC = window.DeltaContracts = window.DeltaContracts || {};
  var trades = DC.trades = DC.trades || {};
  var common = DC.commonWarnings || [];

  function f(id, label, type, required) { return { id: id, label: label, type: type || "text", required: !!required }; }
  function art(title) { return { title: title, clauses: Array.prototype.slice.call(arguments, 1) }; }
  function empty(v) { return v == null || String(v).trim() === ""; }
  function num(v) {
    if (v == null || v === "") return 0;
    var s = String(v).replace(/[۰-۹]/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹".indexOf(d); })
      .replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); })
      .replace(/[,٬،\s]/g, "").replace(/٫/g, ".");
    var n = parseFloat(s);
    return isNaN(n) ? 0 : n;
  }
  /* missing must_fields → one warning naming them (warn.md ۴-۲) */
  function mustCheck(t, d, ids, key) {
    var miss = ids.filter(function (id) { return empty(d[id]); }).map(function (id) {
      var x = t.fields.filter(function (fl) { return fl.id === id; })[0];
      return x ? x.label : id;
    });
    return miss.length ? [{ level: "warn", key: key, text: "پیش از چاپ تکمیل کنید: " + miss.join("، ") + "." }] : [];
  }

  var add = {};

  /* ---------- ۲-۱۳ carsale (warn: plate transfer + official deed) ---------- */
  add.carsale = {
    title: "قرارداد فروش خودرو (قولنامه)",
    parties: { p1: "فروشنده", p2: "خریدار" },
    fields: [
      f("car_type", "نوع و تیپ خودرو", "text", true),
      f("model_year", "مدل (سال)", "number", true),
      f("color", "رنگ", "text", true),
      f("engine_no", "شماره موتور", "text", true),
      f("vin", "شماره شاسی / VIN", "text", true),
      f("plate_no", "شماره پلاک", "text", true),
      f("card_no", "شماره سند / کارت خودرو", "text", true),
      f("odometer", "کارکرد (کیلومتر)", "number", true),
      f("tpl_no", "شماره بیمه‌نامه شخص ثالث", "text", true),
      f("tpl_expiry", "اعتبار بیمه شخص ثالث تا", "date", true),
      f("tpl_discount", "تخفیف بیمه (سال/٪)", "text", true),
      f("tpl_transfer", "تخفیفات بیمه: با خودرو منتقل می‌شود / نزد فروشنده می‌ماند", "select", true),
      f("body_condition", "وضعیت رنگ و بدنه (طبق کارشناسی)", "textarea", true),
      f("liens", "توقیف / رهن بانکی", "text", true),
      f("inspection_no", "شماره برگ کارشناسی", "text", true),
      f("inspection_date", "تاریخ کارشناسی", "date", true),
      f("carsale_penalty", "خسارت در صورت خلاف اقرار فروشنده", "text", true),
      f("plate_days", "مهلت حضور در مرکز تعویض پلاک و دفترخانه (روز)", "number", true),
      f("fees_payer", "هزینه تعویض پلاک و حق‌الثبت بر عهده", "text", true),
      f("no_show_penalty", "وجه التزام روزانه عدم حضور (ریال)", "number", true),
      f("handover_date", "تاریخ تحویل خودرو", "date", true),
      f("handover_time", "ساعت تحویل خودرو", "time", true),
      f("plate_change_date", "تاریخ تعویض پلاک (پلیس +۱۰)", "date", false),
      f("deed_notary", "شماره دفترخانه سند رسمی انتقال", "text", false),
      f("deed_no", "شماره سند رسمی انتقال", "text", false)
    ],
    clauses: [
      art("مشخصات خودرو", "خودروی {{car_type}} مدل {{model_year}} به رنگ {{color}}، شماره موتور {{engine_no}}، شاسی {{vin}}، پلاک {{plate_no}}، سند/کارت {{card_no}} و کارکرد {{odometer}} کیلومتر، با وضعیت بدنه‌ی {{body_condition}}؛ وضعیت توقیف/رهن: {{liens}}."),
      art("اقرار فروشنده", "فروشنده اقرار می‌کند مالک رسمی خودرو است و خودرو فاقد هرگونه توقیف، رهن، منع نقل و انتقال و معارض است. در صورت خلاف، علاوه بر حق فسخ خریدار، فروشنده مکلف به استرداد ثمن به نرخ روز با خسارت {{carsale_penalty}} است."),
      art("وضعیت فنی", "خودرو با وضعیت مندرج در برگ کارشناسی پیوست (شماره {{inspection_no}} مورخ {{inspection_date}}) و با رؤیت خریدار فروخته شد. عیوب اعلام‌نشده در کارشناسی، به‌ویژه تعویض یا تصادف شاسی، تعویض موتور بدون ثبت، رنگ اعلام‌نشده و دستکاری کیلومتر، موجب خیار برای خریدار است."),
      art("پیش‌پرداخت", "مبلغ پیش‌پرداخت به‌عنوان «بخشی از ثمن» پرداخت شد، نه صرفاً بیعانه. هر شرط بیعانه باید اثر انصراف هر طرف را صریحاً بیان کند: انصراف خریدار = از دست دادن مبلغ؛ انصراف فروشنده = استرداد به‌اضافه‌ی معادل همان مبلغ."),
      art("تعویض پلاک و سند رسمی", "طرفین متعهدند ظرف {{plate_days}} روز در مرکز تعویض پلاک (پلیس +۱۰) و سپس دفترخانه حاضر شوند؛ دفترخانه پیش از تعویض پلاک سند انتقال صادر نمی‌کند (ماده ۲۹ قانون رسیدگی به تخلفات رانندگی و ماده ۴ آیین‌نامه‌ی آن). تاریخ تعویض پلاک: {{plate_change_date}}؛ سند رسمی شماره {{deed_no}} دفترخانه {{deed_notary}}.",
        "خلافی، عوارض شهرداری و مالیات نقل‌وانتقال تا روز تعویض پلاک بر عهده‌ی فروشنده، و هزینه‌ی تعویض پلاک و حق‌الثبت بر عهده‌ی {{fees_payer}} است. وجه التزام عدم حضور هر طرف: روزانه {{no_show_penalty}} ریال."),
      art("مسئولیت تا تعویض پلاک", "مسئولیت هرگونه تخلف رانندگی، کیفری و مدنی ناشی از استفاده از خودرو از لحظه‌ی تحویل (ساعت {{handover_time}} روز {{handover_date}}) بر عهده‌ی خریدار و پیش از آن بر عهده‌ی فروشنده است."),
      art("بیمه‌نامه", "بیمه‌نامه‌ی شخص ثالث شماره {{tpl_no}} معتبر تا {{tpl_expiry}} با تخفیف {{tpl_discount}}؛ تخفیفات: {{tpl_transfer}}."),
      art("وکالت", "اگر به‌جای سند انتقال وکالت‌نامه تنظیم شود، این قرارداد مبنای اصلی معامله است و وکالت صرفاً برای اجرای آن است.")
    ],
    warnings: [
      { level: "warn", key: "warn_car_plate_official", text: "قولنامه‌ی عادی به‌تنهایی انتقال رسمی نیست؛ انتقال خودرو با تعویض پلاک در مراکز پلیس +۱۰ و سند رسمی انجام می‌شود. خلافی و عوارض تا تعویض پلاک با فروشنده است (طبق قرارداد)." }
    ],
    check: function (d) {
      return empty(d.plate_change_date) || empty(d.deed_no)
        ? [{ level: "info", key: "info_car_plate_pending", text: "تاریخ تعویض پلاک و شماره سند رسمی هنوز ثبت نشده؛ پس از انجام، در قرارداد وارد کنید." }] : [];
    },
    block: function () { return null; }
  };

  /* ---------- ۲-۱۴ lease (required: registration + tracking code, two witnesses) ---------- */
  add.lease = {
    title: "قرارداد اجاره ملک",
    parties: { p1: "موجر", p2: "مستأجر" },
    fields: [
      f("owner_authority", "مالک و سند اختیار (اگر موجر مالک نیست)", "text", false),
      f("use_type", "کاربری (مسکونی/تجاری/اداری)", "select", true),
      f("registry_plate", "پلاک ثبتی", "text", true),
      f("property_address", "نشانی ملک", "text", true),
      f("property_postal", "کد پستی ملک", "text", true),
      f("area", "متراژ (مترمربع)", "number", true),
      f("floor", "طبقه", "text", true),
      f("parking_storage", "پارکینگ / انباری", "text", true),
      f("duration_months", "مدت اجاره (ماه)", "number", true),
      f("start_date", "تاریخ شروع", "date", true),
      f("end_date", "تاریخ پایان", "date", true),
      f("rent", "اجاره‌بهای ماهانه (ریال)", "number", true),
      f("pay_day", "روز پرداخت هر ماه", "number", true),
      f("iban", "شماره شبا موجر", "text", true),
      f("qard", "ودیعه / قرض‌الحسنه (ریال)", "number", true),
      f("occupants", "تعداد ساکنان", "number", true),
      f("amenities", "امکانات و لوازم", "textarea", true),
      f("utilities", "انشعابات (کنتور مستقل/مشترک)", "text", true),
      f("registration_system", "سامانه ثبت (خودنویس / کاتب)", "select", true),
      f("registration_days", "مهلت ثبت در سامانه (روز)", "number", true),
      f("tracking_code", "کد رهگیری", "text", true),
      f("transfer_allowed", "انتقال منافع به غیر (دارد/ندارد)", "select", true),
      f("late_eviction_per_day", "وجه التزام روزانه تأخیر در تخلیه (ریال)", "number", true),
      f("rent_late_days", "تأخیر مجاز اجاره‌بها پیش از فسخ (روز)", "number", true),
      f("witness1", "شاهد اول", "text", true),
      f("witness1_nid", "کد ملی شاهد اول", "text", true),
      f("witness2", "شاهد دوم", "text", true),
      f("witness2_nid", "کد ملی شاهد دوم", "text", true)
    ],
    clauses: [
      art("موضوع و مدت", "موجر یک واحد {{use_type}} به پلاک ثبتی {{registry_plate}} به نشانی {{property_address}} (کد پستی {{property_postal}})، به مساحت {{area}} مترمربع در طبقه {{floor}} با {{parking_storage}} و متعلقات مندرج در صورت‌جلسه‌ی تحویل را به مدت {{duration_months}} ماه از {{start_date}} تا {{end_date}} برای سکونت/استفاده‌ی {{occupants}} نفر به مستأجر اجاره داد.",
        "[opt] مالک و سند اختیار موجر: {{owner_authority}}."),
      art("اجاره‌بها و ودیعه", "اجاره‌بهای ماهانه {{rent}} ریال تا روز {{pay_day}} هر ماه به حساب {{iban}} پرداخت می‌شود. مبلغ {{qard}} ریال به‌عنوان قرض‌الحسنه/ودیعه به موجر پرداخت شد که هم‌زمان با تخلیه و تحویل، پس از کسر بدهی‌های قطعی مستأجر (اجاره‌بهای معوق، قبوض، خسارات تأییدشده در صورت‌جلسه) مسترد می‌شود؛ تخلیه موکول به استرداد ودیعه است (ماده ۴ ق.ر.م.م)."),
      art("ثبت و کد رهگیری", "طرفین متعهدند این قرارداد را حداکثر ظرف {{registration_days}} روز (ترجیحاً هم‌زمان با امضا) در سامانه‌ی {{registration_system}} (ثبت معاملات املاک و مستغلات یا ثبت الکترونیک اسناد) ثبت و پس از تأیید موجر، مستأجر و دو شاهد کد رهگیری اخذ کنند (ماده ۲ ق.ر.م.م، اصلاحی ۱۴۰۳). کد رهگیری: {{tracking_code}}."),
      art("تحویل و هزینه‌ها", "وضعیت ملک، لوازم ({{amenities}}) و شماره کنتورها ({{utilities}}) در صورت‌جلسه‌ی تحویل با عکس ثبت و پیوست می‌شود.",
        "هزینه‌های جاری (آب، برق، گاز، شارژ، تلفن) و تعمیرات جزئی ناشی از استفاده بر عهده‌ی مستأجر؛ هزینه‌های اساسی (سازه، تأسیسات اصلی، شارژ عمرانی/نوسازی) بر عهده‌ی موجر است."),
      art("انتقال، تخلیه و فسخ", "مستأجر حق انتقال منافع به غیر را {{transfer_allowed}}.",
        "در پایان مدت، مستأجر ملک را با وضعیت صورت‌جلسه‌ی تحویل (با استهلاک متعارف) تخلیه و تحویل می‌دهد؛ برای هر روز تأخیر {{late_eviction_per_day}} ریال اجرت‌المثل/وجه التزام تعلق می‌گیرد.",
        "موارد فسخ موجر: تأخیر بیش از {{rent_late_days}} روز در پرداخت اجاره‌بها پس از اخطار، تغییر کاربری، انتقال به غیر بدون اجازه، تعدی و تفریط. موارد فسخ مستأجر: عیب مانع انتفاع، عدم تحویل در موعد، مستحق‌للغیر درآمدن.",
        "تمدید فقط با قرارداد جدید، ثبت مجدد و کد رهگیری جدید ممکن است؛ سقف افزایش اجاره‌بها طبق مصوبه‌ی سال جاری شورای عالی مسکن."),
      art("شهود", "این قرارداد به امضای دو شاهد مورد اعتماد طرفین رسید: {{witness1}} (کد ملی {{witness1_nid}}) و {{witness2}} (کد ملی {{witness2_nid}}).")
    ],
    warnings: [
      { level: "required", key: "warn_lease_tracking_code", text: "ثبت در سامانه خودنویس یا کاتب، تأیید موجر، مستأجر و دو شاهد، و اخذ کد رهگیری الزامی است. بدون کد رهگیری، دستور تخلیه‌ی فوری صادر نمی‌شود و موجر مسکونی معافیت مالیاتی را از دست می‌دهد." }
    ],
    check: function (d) {
      var w = mustCheck(this, d, ["duration_months", "rent", "qard", "witness1", "witness2"], "warn_lease_must");
      if (num(d.duration_months) > 24) w.push({ level: "required_official", key: "warn_lease_official", text: "اجاره‌ی بیش از دو سال انتقال منافع است و باید در سامانه ثبت الکترونیک اسناد (دفترخانه) ثبت رسمی شود." });
      if (empty(d.tracking_code)) w.push({ level: "warn", key: "warn_lease_no_code", text: "کد رهگیری هنوز وارد نشده است." });
      return w;
    },
    block: function () { return null; }
  };

  /* ---------- ۲-۱۵ propsale (draft only, watermark) ---------- */
  add.propsale = {
    title: "پیش‌نویس توافق فروش ملک (برای دفترخانه)",
    parties: { p1: "فروشنده", p2: "خریدار" },
    watermark: "پیش‌نویس برای دفترخانه — فاقد اعتبار به‌عنوان سند عادی",
    fields: [
      f("plate_main", "پلاک ثبتی اصلی", "text", true),
      f("plate_sub", "پلاک ثبتی فرعی", "text", true),
      f("registry_section", "بخش ثبتی", "text", true),
      f("deed_ref", "شماره سند / دفتر / صفحه یا شناسه حدنگار", "text", true),
      f("property_address", "نشانی ملک", "text", true),
      f("property_postal", "کد پستی ملک", "text", true),
      f("area_land", "مساحت عرصه (مترمربع)", "number", true),
      f("area_building", "مساحت اعیان (مترمربع)", "number", true),
      f("appurtenances", "متعلقات (پارکینگ، انباری با شماره)", "text", true),
      f("total_price", "ثمن کل (ریال، مبلغ دقیق)", "number", true),
      f("payment_terms", "نحوه پرداخت و اقساط", "textarea", true),
      f("deposit", "مبلغ پرداختی به‌عنوان بخشی از ثمن (ریال)", "number", true),
      f("notary_no", "شماره دفترخانه", "text", true),
      f("notary_date", "تاریخ حضور در دفترخانه", "date", true),
      f("no_show_penalty", "وجه التزام روزانه عدم حضور (ریال)", "number", true),
      f("no_show_fasakh_days", "حق فسخ پس از عدم حضور (روز)", "number", true),
      f("handover_date", "تاریخ تحویل ملک", "date", true),
      f("late_handover_penalty", "وجه التزام روزانه تأخیر تحویل (ریال)", "number", true),
      f("liens", "وضعیت رهن / بازداشت", "text", true),
      f("property_debts", "بدهی‌های ملک", "text", true),
      f("e_registry_code", "شناسه/کد رهگیری سامانه ثبت الکترونیک اسناد", "text", false),
      f("no_transfer_until_paid", "شرط عدم انتقال تا پرداخت کامل ثمن (دارد/ندارد)", "select", false),
      f("khiar_terms", "خیار شرط (صاحب خیار و مدت معین)", "text", false)
    ],
    clauses: [
      art("ماهیت سند", "این متن فقط پیش‌نویس توافق برای ارائه به دفتر اسناد رسمی است و مبایعه‌نامه‌ی قطعی نیست. طبق قانون الزام به ثبت رسمی معاملات اموال غیرمنقول (مواد ۱، ۲، ۳ و ۱۱)، تعهد به انتقال ملک مشمول باید در سامانه ثبت الکترونیک اسناد ثبت شود؛ وگرنه جز دعوای استرداد عوضین، دعوایی درباره‌ی آن در دادگاه و داوری مسموع نیست.",
        "[opt] شناسه/کد رهگیری سامانه ثبت الکترونیک اسناد: {{e_registry_code}}."),
      art("ملک", "ملک به پلاک ثبتی {{plate_main}} فرعی {{plate_sub}} بخش {{registry_section}}، سند {{deed_ref}}، به نشانی {{property_address}} (کد پستی {{property_postal}})، عرصه {{area_land}} و اعیان {{area_building}} مترمربع، با متعلقات {{appurtenances}}. وضعیت رهن/بازداشت: {{liens}}؛ بدهی‌ها: {{property_debts}}."),
      art("اقرار فروشنده", "ملک فاقد بازداشت، رهن، معارض و منع معامله است؛ بدهی‌های شهرداری (عوارض نوسازی، پسماند)، دارایی، آب، برق، گاز، تلفن و شارژ تا روز تحویل بر عهده‌ی فروشنده است و پایان‌کار/عدم خلاف ارائه می‌شود."),
      art("ثمن و پرداخت", "ثمن کل {{total_price}} ریال به این ترتیب: {{payment_terms}}. مبلغ {{deposit}} ریال به‌عنوان بخشی از ثمن پرداخت شد و باقی هم‌زمان با تنظیم سند رسمی در دفترخانه شماره {{notary_no}} در تاریخ {{notary_date}} پرداخت می‌شود. مالیات نقل‌وانتقال قطعی (۵٪ ارزش معاملاتی) و حق واگذاری محل (۲٪) از طریق دفترخانه وصول می‌شود.",
        "[opt] طبق تبصره ۱ ماده ۱ قانون الزام، شرط عدم انتقال ملک توسط خریدار تا پرداخت کامل ثمن یا پایان مهلت فسخ: {{no_transfer_until_paid}}."),
      art("دفترخانه و تحویل", "عدم حضور هر طرف در موعد، وجه التزام روزانه {{no_show_penalty}} ریال و پس از {{no_show_fasakh_days}} روز حق فسخ طرف مقابل را در پی دارد.",
        "ملک در تاریخ {{handover_date}} با صورت‌جلسه تحویل می‌شود؛ تأخیر فروشنده: روزانه {{late_handover_penalty}} ریال."),
      art("خیارات", "کلیه‌ی خیارات به‌جز غبن فاحش و تدلیس ساقط است؛ هر خیار شرط فقط با مدت معین معتبر است.",
        "[opt] خیار شرط: {{khiar_terms}}.")
    ],
    warnings: [
      { level: "draft_only", key: "warn_real_estate_official", text: "مبایعه‌نامه/قولنامه‌ی ملک باید در سامانه ثبت الکترونیک اسناد (دفترخانه) ثبت شود. قرارداد عادی در املاک مشمول، در دادگاه و داوری قابل استماع نیست؛ مشاوران املاک مجاز به تنظیم سند عادی نیستند. این متن فقط پیش‌نویس است." }
    ],
    block: function () { return null; } /* draft only: printed with watermark */
  };

  /* ---------- ۲-۱۶ catering ---------- */
  add.catering = {
    title: "قرارداد تشریفات و پذیرایی",
    parties: { p1: "پیمانکار پذیرایی", p2: "میزبان" },
    fields: [
      f("event_date", "تاریخ مراسم", "date", true),
      f("event_time", "ساعت مراسم", "time", true),
      f("venue", "محل مراسم", "text", true),
      f("guest_count", "تعداد مهمانان قطعی", "number", true),
      f("min_guaranteed", "حداقل تعداد تضمینی", "number", true),
      f("menu", "منوی کامل (اقلام، گرماژ/پرس هر نفر)", "textarea", true),
      f("service_staff", "سرویس‌دهی (گارسون، ظروف، میز و صندلی)", "textarea", true),
      f("serve_hours", "ساعت شروع و پایان سرو", "text", true),
      f("final_count_days", "مهلت اعلام تعداد قطعی (روز قبل)", "number", true),
      f("allergy_days", "مهلت اعلام حساسیت‌ها (روز قبل)", "number", true),
      f("cancel_full_days", "لغو با استرداد کامل تا (روز قبل)", "number", true),
      f("admin_fee", "هزینه اداری غیرقابل استرداد", "text", true),
      f("cancel_partial_days", "لغو با استرداد جزئی تا (روز قبل)", "number", true),
      f("partial_refund_percent", "درصد استرداد جزئی", "number", true),
      f("late_cancel_percent", "درصد کسر در لغو دیرهنگام", "number", true),
      f("serve_delay_minutes", "تأخیر مجاز سرو (دقیقه)", "number", true),
      f("delay_discount", "درصد کسر بابت تأخیر", "number", true)
    ],
    clauses: [
      art("مراسم و منو", "پذیرایی مراسم در {{event_date}} ساعت {{event_time}} در {{venue}} برای {{guest_count}} نفر (حداقل تضمینی {{min_guaranteed}} نفر)، با منوی {{menu}} و سرویس {{service_staff}}؛ سرو از {{serve_hours}}."),
      art("تعداد نفرات", "تعداد قطعی حداکثر {{final_count_days}} روز پیش از مراسم اعلام می‌شود؛ صورتحساب بر مبنای بیشترِ «تعداد قطعی اعلام‌شده» و «تعداد واقعی» است و کاهش پس از مهلت مشمول هزینه‌ی کامل است."),
      art("کیفیت و بهداشت", "غذا با مواد اولیه‌ی تازه، در آشپزخانه‌ی دارای پروانه‌ی بهداشتی معتبر و با کارکنان دارای کارت بهداشت تهیه و در ظروف دربسته و دمای مناسب حمل می‌شود. پیمانکار مسئول مسمومیت یا آسیب ناشی از غذای ارائه‌شده است.",
        "میزبان حساسیت‌ها و رژیم‌های خاص مهمانان را تا {{allergy_days}} روز قبل اعلام می‌کند و پیمانکار برای آنها منوی جایگزین تهیه می‌کند."),
      art("لغو مراسم", "لغو تا {{cancel_full_days}} روز قبل: استرداد کامل پیش‌پرداخت به‌جز {{admin_fee}}؛ بین {{cancel_full_days}} تا {{cancel_partial_days}} روز: استرداد {{partial_refund_percent}}٪؛ کمتر از آن: هزینه‌ی مواد خریداری‌شده به‌اضافه‌ی {{late_cancel_percent}}٪ مبلغ. لغو به علت قوه قاهره (مانند فوت بستگان درجه‌یک یا دستور مقامات) تابع ماده‌ی قوه قاهره است."),
      art("تأخیر، ظروف و تجهیزات", "تأخیر بیش از {{serve_delay_minutes}} دقیقه در سرو، {{delay_discount}}٪ از مبلغ کسر می‌کند.",
        "خسارت شکستن یا مفقود شدن ظروف توسط مهمانان، طبق فهرست قیمت پیوست بر عهده‌ی میزبان است.")
    ],
    warnings: [],
    block: function () { return null; }
  };

  /* ---------- ۲-۱۷ beauty (medical services blocked) ---------- */
  var MEDICAL = [
    { re: /بوتاکس|botox/i, name: "بوتاکس" },
    { re: /فیلر|filler/i, name: "فیلر" },
    { re: /تزریق|injection/i, name: "تزریق (ژل و مانند آن)" },
    { re: /لیزر\s*پزشکی|medical\s*laser/i, name: "لیزر پزشکی" },
    { re: /مزوتراپی|mesotherapy/i, name: "مزوتراپی" },
    { re: /ریموو\s*تات[وو]|پاک\s*کردن\s*تاتو|tattoo\s*removal/i, name: "ریموو تاتو" }
  ];
  function normFa(s) { return String(s || "").replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/[\u200c\u200f\u200e]/g, " "); }
  add.beauty = {
    title: "قرارداد خدمات زیبایی",
    parties: { p1: "سالن", p2: "مشتری" },
    blockedServices: MEDICAL.map(function (m) { return m.name; }),
    fields: [
      f("service", "خدمت (فقط خدمات مجاز آرایشی)", "text", true),
      f("materials", "مواد / برند", "text", true),
      f("health_notes", "پرسش‌نامه سلامت: حساسیت، بارداری، بیماری پوستی", "textarea", true),
      f("patch_test", "نتیجه تست حساسیت", "text", false),
      f("fix_days", "مهلت اصلاح رایگان (روز)", "number", true),
      f("cancel_hours", "لغو بدون هزینه تا (ساعت قبل)", "number", true)
    ],
    clauses: [
      art("شرح خدمت و مواد", "خدمت {{service}} با مواد/برند {{materials}}؛ مواد دارای مجوز و تاریخ مصرف معتبر است. خدمات مداخله در امور پزشکی (بوتاکس، فیلر، تزریق ژل، لیزر پزشکی، مزوتراپی، ریموو تاتو) موضوع این قرارداد نیست."),
      art("پرسش‌نامه سلامت و تست حساسیت", "پیش از رنگ، کراتین، لیفت مژه، اکستنشن و موارد مشابه، تست حساسیت انجام و نتیجه ({{patch_test}}) ثبت می‌شود. مشتری سوابق خود را اعلام کرد: {{health_notes}}."),
      art("نتیجه و اصلاح", "در صورت عدم انطباق نتیجه با نمونه‌ی توافق‌شده (عکس پیوست)، اصلاح رایگان ظرف {{fix_days}} روز انجام می‌شود."),
      art("بهداشت، نوبت و لغو", "وسایل یک‌بارمصرف یا استریل‌شده است و ضوابط بهداشت محیط رعایت می‌شود.",
        "لغو تا {{cancel_hours}} ساعت قبل بدون هزینه است؛ پس از آن بیعانه کسر می‌شود."),
      art("مسئولیت", "سالن مسئول آسیب‌های ناشی از تقصیر، مواد غیرمجاز یا عدم رعایت بهداشت است؛ این مسئولیت با هیچ شرطی ساقط نمی‌شود.")
    ],
    warnings: [
      { level: "block_items", key: "warn_beauty_medical", text: "تزریق بوتاکس/ژل/فیلر، لیزر پزشکی و … در آرایشگاه مداخله‌ی غیرمجاز در امور پزشکی و جرم است (ماده ۳ قانون مقررات امور پزشکی)." }
    ],
    block: function (d) {
      d = d || {};
      var text = normFa([d.service, d.services, d.subject, d.items_table].filter(Boolean).join(" "));
      var hit = MEDICAL.filter(function (m) { return m.re.test(text); }).map(function (m) { return m.name; });
      if (!hit.length) return null;
      return "خدمت «" + hit.join("، ") + "» مداخله در امور پزشکی است و در آرایشگاه جرم است؛ این خدمت باید در قالب «خدمات درمانی کلینیک» (treat) و توسط مؤسسه‌ی پزشکی دارای پروانه ثبت شود.";
    }
  };

  /* ---------- ۲-۱۸ treat (required: licence, informed consent; release ≠ fault) ---------- */
  add.treat = {
    title: "رضایت‌نامه و قرارداد خدمات درمانی",
    parties: { p1: "مؤسسه پزشکی", p2: "بیمار" },
    fields: [
      f("clinic_license", "شماره پروانه مطب/مؤسسه (وزارت بهداشت)", "text", true),
      f("doctor", "پزشک معالج", "text", true),
      f("doctor_mcn", "شماره نظام پزشکی", "text", true),
      f("patient_name", "نام بیمار", "text", true),
      f("guardian", "ولی/قیم (زیر ۱۸ سال یا محجور)", "text", false),
      f("procedure", "شرح اقدام درمانی", "textarea", true),
      f("informed_consent", "رضایت آگاهانه: عوارض و جایگزین‌ها توضیح داده شد", "checkbox", true),
      f("fee", "تعرفه (ریال)", "number", true),
      f("followups", "جلسات کنترل", "text", false),
      f("photo_consent", "رضایت جداگانه برای انتشار تصاویر (دارد/ندارد)", "select", false)
    ],
    clauses: [
      art("مؤسسه و پزشک", "خدمت در مطب/مؤسسه‌ی دارای پروانه‌ی شماره {{clinic_license}} و توسط دکتر {{doctor}} با شماره نظام پزشکی {{doctor_mcn}} ارائه می‌شود."),
      art("رضایت آگاهانه", "اینجانب {{patient_name}} (یا ولی قانونی: {{guardian}}) اقرار می‌کنم پزشک معالج ماهیت اقدام «{{procedure}}»، هدف، روش، مدت بهبودی، عوارض شایع و مهم، روش‌های جایگزین و پیامد عدم انجام را به زبان قابل فهم توضیح داده، فرصت پرسش داشتم و آزادانه رضایت می‌دهم."),
      art("برائت", "اینجانب پزشک و کادر درمان را در صورت رعایت موازین علمی، فنی و مقررات پزشکی و عدم ارتکاب تقصیر، از ضمان ناشی از عوارض احتمالی این اقدام بری می‌کنم (ماده ۴۹۵ قانون مجازات اسلامی). این برائت شامل خسارات ناشی از قصور یا تقصیر نیست."),
      art("اظهارات بیمار", "بیمار سوابق پزشکی، داروها، حساسیت‌ها و بارداری را صادقانه اعلام کرد؛ مسئولیت عواقب کتمان با بیمار است."),
      art("تعرفه و پیگیری", "هزینه طبق تعرفه‌ی مصوب/اعلام‌شده {{fee}} ریال؛ مواد مصرفی و دارو جداگانه طبق فاکتور.",
        "[opt] جلسات کنترل: {{followups}}؛ برگه‌ی مراقبت‌های پس از درمان به بیمار تحویل شد."),
      art("محرمانگی پرونده", "اطلاعات پزشکی محرمانه است و جز به بیمار، ولی قانونی یا مراجع قانونی افشا نمی‌شود. تصاویر قبل و بعد فقط با رضایت کتبی جداگانه برای اهداف آموزشی یا تبلیغی منتشر می‌شود.")
    ],
    warnings: [
      { level: "required", key: "warn_medical", text: "فقط مطب/مؤسسه‌ی پزشکی دارای پروانه. رضایت آگاهانه و برائت قبل از درمان؛ برائت مسئولیت تقصیر را از بین نمی‌برد (مواد ۴۹۵ تا ۴۹۷ ق.م.ا)." }
    ],
    check: function (d) {
      var w = mustCheck(this, d, ["clinic_license", "doctor_mcn", "informed_consent"], "warn_medical_must");
      if (d.informed_consent === false) w.push({ level: "warn", key: "warn_medical_consent", text: "رضایت آگاهانه تأیید نشده است." });
      return w;
    },
    block: function () { return null; }
  };

  /* ---------- ۲-۱۹ course ---------- */
  add.course = {
    title: "قرارداد آموزش (آموزشگاه)",
    parties: { p1: "آموزشگاه", p2: "کارآموز" },
    fields: [
      f("institute_license", "شماره مجوز آموزشگاه", "text", true),
      f("course_title", "عنوان دوره", "text", true),
      f("standard_code", "استاندارد / کد دوره", "text", true),
      f("hours", "مدت (ساعت)", "number", true),
      f("sessions", "تعداد جلسات", "number", true),
      f("start_date", "تاریخ شروع", "date", true),
      f("end_date", "تاریخ پایان", "date", true),
      f("schedule", "برنامه جلسات", "text", true),
      f("instructor", "نام مربی", "text", true),
      f("place", "محل یا بستر آنلاین", "text", true),
      f("tuition", "شهریه (ریال)", "number", true),
      f("exam_fee", "هزینه آزمون/گواهی (ریال)", "number", false),
      f("certificate_type", "نوع گواهی (داخلی/فنی‌وحرفه‌ای/بین‌المللی)", "select", true),
      f("refund_days", "مهلت استرداد (روز)", "number", true),
      f("attendance_percent", "حداقل حضور برای گواهی (٪)", "number", true),
      f("guardian", "ولی/سرپرست (کارآموز زیر ۱۸ سال)", "text", false)
    ],
    clauses: [
      art("موضوع", "آموزش {{course_title}} به مدت {{hours}} ساعت طبق استاندارد {{standard_code}}، در {{sessions}} جلسه از {{start_date}} تا {{end_date}} ({{schedule}})، با مربی {{instructor}} در {{place}}؛ آموزشگاه دارای مجوز شماره {{institute_license}}."),
      art("شهریه", "شهریه {{tuition}} ریال است.", "[opt] هزینه‌ی آزمون/صدور گواهی {{exam_fee}} ریال جداگانه و طبق تعرفه‌ی مرجع صادرکننده."),
      art("انصراف و استرداد", "انصراف کتبی تا گذشت ۵٪ ساعات دوره: کسر ۲۰٪ شهریه و استرداد مابقی ظرف {{refund_days}} روز؛ پس از آن شهریه مسترد نمی‌شود. عدم شروع دوره ظرف یک ماه از تاریخ اعلام‌شده یا تعطیلی دوره از سوی آموزشگاه: استرداد کامل."),
      art("جلسات جبرانی و گواهی", "جلسات لغوشده از سوی آموزشگاه یا مربی جبران می‌شود؛ غیبت کارآموز جبرانی ندارد.",
        "صدور گواهی {{certificate_type}} منوط به حضور حداقل {{attendance_percent}}٪ و قبولی در آزمون است؛ آموزشگاه درباره‌ی نوع و اعتبار گواهی اطلاعات دقیق داده است."),
      art("انضباط و خسارت", "خسارت عمدی یا ناشی از بی‌احتیاطی کارآموز به تجهیزات بر عهده‌ی اوست.",
        "[opt] کارآموز زیر ۱۸ سال است و قرارداد به امضای ولی/سرپرست قانونی، {{guardian}}، می‌رسد.")
    ],
    warnings: [
      { level: "info", key: "info_course_refund", text: "آموزشگاه باید دارای مجوز باشد؛ استرداد شهریه طبق ضوابط فنی‌وحرفه‌ای (۲۰٪ کسر تا ۵٪ دوره) پیش‌فرض شده است." }
    ],
    block: function () { return null; }
  };

  /* ---------- ۲-۲۰ print ---------- */
  add.print = {
    title: "قرارداد چاپ و تبلیغات",
    parties: { p1: "چاپخانه", p2: "سفارش‌دهنده" },
    fields: [
      f("job_type", "نوع کار (کارت ویزیت، کاتالوگ، بنر، بسته‌بندی)", "text", true),
      f("dimensions", "ابعاد", "text", true),
      f("paper", "جنس و گرماژ کاغذ", "text", true),
      f("colors", "تعداد رنگ / چاپ", "text", true),
      f("finish", "پوشش (سلفون، UV)", "text", true),
      f("quantity", "تیراژ", "number", true),
      f("binding", "صحافی / برش", "text", true),
      f("file_spec", "فایل نهایی (فرمت، CMYK)", "text", true),
      f("delivery_date", "تاریخ تحویل", "date", true),
      f("qty_tolerance", "تلرانس تیراژ (±٪)", "number", true),
      f("design_rights", "طرح چاپخانه پس از تسویه: متعلق به سفارش‌دهنده / فقط حق استفاده", "select", true),
      f("permit_party", "اخذ مجوز محتوا بر عهده", "text", true),
      f("print_delay_penalty", "وجه التزام روزانه تأخیر (ریال)", "number", true),
      f("print_inspection_days", "مهلت اعلام ایراد (روز)", "number", true)
    ],
    clauses: [
      art("مشخصات کار", "{{job_type}} در ابعاد {{dimensions}}، کاغذ {{paper}}، {{colors}}، پوشش {{finish}}، تیراژ {{quantity}}، صحافی/برش {{binding}}، از فایل {{file_spec}}؛ تحویل {{delivery_date}}."),
      art("فایل و نمونه", "چاپ پس از تأیید کتبی نمونه‌ی نهایی/نمونه‌ی رنگ (Proof) آغاز می‌شود؛ مسئولیت غلط‌های املایی و محتوای تأییدشده با سفارش‌دهنده است."),
      art("تلرانس", "اختلاف رنگ نسبت به نمایش مانیتور طبیعی است و معیار، نمونه‌ی رنگ تأییدشده است. تلرانس تیراژ ±{{qty_tolerance}}٪ با تعدیل قیمت."),
      art("حقوق و مجوز محتوا", "سفارش‌دهنده تضمین می‌کند حق استفاده از متون، تصاویر، علائم تجاری و طرح‌ها را دارد و مسئولیت ادعای اشخاص ثالث با اوست. طرح‌هایی که چاپخانه طراحی کرده، پس از تسویه: {{design_rights}}.",
        "اخذ مجوز مراجع ذی‌صلاح (وزارت فرهنگ و ارشاد اسلامی/شهرداری) برای کتاب، نشریه و برخی تبلیغات محیطی بر عهده‌ی {{permit_party}} است."),
      art("تأخیر و ایراد کیفی", "وجه التزام تأخیر روزانه {{print_delay_penalty}} ریال است؛ تأخیر سفارش‌دهنده در تأیید نمونه به مدت اضافه می‌شود.",
        "ایرادات ظاهری ظرف {{print_inspection_days}} روز از تحویل اعلام می‌شود و کار معیوبِ ناشی از چاپخانه تجدید چاپ می‌شود.")
    ],
    warnings: [],
    block: function () { return null; }
  };

  /* ---------- ۲-۲۱ digital ---------- */
  add.digital = {
    title: "قرارداد طراحی سایت / نرم‌افزار",
    parties: { p1: "پیمانکار", p2: "کارفرما" },
    fields: [
      f("spec", "شرح فنی (SRS / پیوست امکانات)", "textarea", true),
      f("tech", "فناوری‌ها", "text", true),
      f("milestones", "فازبندی و Milestone", "textarea", true),
      f("acceptance", "معیار پذیرش هر فاز", "textarea", true),
      f("hosting_owner", "دامنه و هاست به نام", "text", true),
      f("acceptance_days", "مهلت اعلام ایراد هر فاز (روز)", "number", true),
      f("revision_rounds", "دور اصلاح رایگان", "number", true),
      f("ip_mode", "انتقال حقوق مادی (انحصاری / غیرانحصاری / فقط مجوز استفاده)", "select", true),
      f("free_support_months", "پشتیبانی رایگان (ماه)", "number", true),
      f("uptime", "دسترس‌پذیری میزبانی (٪)", "number", false),
      f("portfolio", "معرفی در نمونه‌کار (با/بدون اجازه کارفرما)", "select", true)
    ],
    clauses: [
      art("دامنه‌ی کار", "امکانات مطابق پیوست «شرح خدمات» ({{spec}}) با فناوری {{tech}} و فازهای {{milestones}}؛ هر امکان خارج از آن تغییر دامنه است و با برآورد جداگانه و تأیید کتبی انجام می‌شود."),
      art("فازها و پذیرش", "پرداخت هر فاز پس از تحویل و تأیید طبق معیار پذیرش ({{acceptance}}) است. کارفرما ظرف {{acceptance_days}} روز ایرادات را فهرست می‌کند و سکوت پس از این مهلت پذیرش فاز است. حداکثر {{revision_rounds}} دور اصلاح طراحی بدون هزینه."),
      art("مالکیت فکری و کد منبع", "پس از تسویه‌ی کامل، کلیه‌ی حقوق مادی نرم‌افزار/طرح تولیدشده برای این پروژه، از جمله تکثیر، نشر، تغییر، توسعه و بهره‌برداری تجاری، به‌صورت {{ip_mode}} به کارفرما منتقل و کد منبع کامل، مستندات، فایل‌های لایه‌باز و اطلاعات استقرار تحویل می‌شود (ماده ۶ قانون حمایت از حقوق پدیدآورندگان نرم‌افزار، ۱۳۷۹). اجزای متن‌باز/شخص‌ثالث تابع مجوز خود و فهرستشان پیوست است؛ فریم‌ورک داخلی پیمانکار با مجوز دائمی و غیرانحصاری در اختیار کارفرماست."),
      art("دامنه، هاست و حساب‌ها", "دامنه، هاست، درگاه پرداخت، پنل پیامک، اپ‌استورها و ایمیل‌ها به نام {{hosting_owner}} ثبت و رمزهای مدیریتی تحویل کارفرما می‌شود. پیمانکار حق قفل کردن یا از دسترس خارج کردن سایت به دلیل اختلاف مالی را ندارد، مگر در محیط آزمایشی پیش از تحویل."),
      art("پشتیبانی، امنیت و داده", "پشتیبانی رایگان رفع باگ {{free_support_months}} ماه از تحویل نهایی؛ پس از آن طبق قرارداد پشتیبانی جداگانه.",
        "[opt] اگر میزبانی با پیمانکار است: دسترس‌پذیری {{uptime}}٪، پشتیبان‌گیری منظم و تحویل نسخه‌ی پشتیبان به درخواست کارفرما.",
        "پیمانکار اصول متعارف امنیت (رمزنگاری رمزها، به‌روزرسانی، عدم نگهداری داده‌ی کارت بانکی) را رعایت می‌کند و داده‌ی کاربران را جز برای اجرای پروژه استفاده نمی‌کند."),
      art("نمونه‌کار و عدم نقض", "پیمانکار {{portfolio}} می‌تواند پروژه را در نمونه‌کارهای خود معرفی کند. پیمانکار تضمین می‌کند کد و طرح تحویلی ناقض حقوق اشخاص ثالث نیست و مسئولیت ادعاهای مربوط با اوست.")
    ],
    warnings: [],
    block: function () { return null; }
  };

  /* ---------- ۲-۲۲ transport ---------- */
  add.transport = {
    title: "قرارداد حمل بار / اسباب‌کشی",
    parties: { p1: "متصدی حمل", p2: "فرستنده" },
    fields: [
      f("origin", "مبدأ (نشانی، طبقه، آسانسور)", "text", true),
      f("destination", "مقصد (نشانی، طبقه، آسانسور)", "text", true),
      f("load_time", "تاریخ و ساعت بارگیری", "text", true),
      f("unload_deadline", "مهلت تخلیه", "text", true),
      f("vehicle", "نوع وسیله نقلیه", "text", true),
      f("items_list", "فهرست اقلام و ارزش اعلامی", "table", true),
      f("declared_value", "جمع ارزش اعلامی (ریال)", "number", true),
      f("valuables", "اقلام شکستنی / گران‌بها", "textarea", false),
      f("packing_party", "بسته‌بندی با", "text", true),
      f("workers", "تعداد کارگر", "number", true),
      f("cargo_policy", "شماره بیمه‌نامه بار", "text", true),
      f("cargo_cover", "سقف بیمه بار (ریال)", "number", true),
      f("liability_cap", "سقف مسئولیت متصدی", "text", false),
      f("delay_hours", "تأخیر مجاز (ساعت)", "number", true),
      f("delay_discount", "کسر کرایه بابت تأخیر (٪)", "number", true),
      f("hidden_damage_days", "مهلت اعلام آسیب پنهان (روز)", "number", true)
    ],
    clauses: [
      art("مسیر و وسیله", "حمل از {{origin}} به {{destination}} با {{vehicle}} و {{workers}} کارگر؛ بارگیری {{load_time}} و تخلیه حداکثر تا {{unload_deadline}}."),
      art("ارزش اعلامی و بیمه", "فرستنده ارزش اقلام را طبق فهرست پیوست، جمعاً {{declared_value}} ریال، اعلام می‌کند. بار تحت پوشش بیمه‌نامه‌ی شماره {{cargo_policy}} تا سقف {{cargo_cover}} ریال است. وجه نقد، طلا، اسناد و اشیای گران‌بها فقط با اعلام قبلی و درج جداگانه پذیرفته می‌شود ({{valuables}})؛ در غیر این صورت مسئولیتی نسبت به آنها نیست."),
      art("سقف مسئولیت", "مسئولیت متصدی در تلف، گم شدن یا آسیب، معادل ارزش اعلامی هر قلم است (ماده ۳۸۶ قانون تجارت)؛ متصدی مسئول حوادث در مدت حمل است، حتی اگر حمل را به دیگری بسپارد (ماده ۳۸۸). این سقف در تقصیر عمدی یا سنگین اعمال نمی‌شود.",
        "[opt] سقف توافقی مسئولیت: {{liability_cap}}."),
      art("بسته‌بندی و تأخیر", "بسته‌بندی توسط {{packing_party}}؛ آسیب ناشی از بسته‌بندی ناقص فرستنده بر عهده‌ی خود اوست.",
        "تأخیر بیش از {{delay_hours}} ساعت، {{delay_discount}}٪ کرایه را کسر می‌کند، مگر به علت قوه قاهره یا ترافیک غیرعادی مستند."),
      art("تحویل و هزینه‌های جانبی", "گیرنده هنگام تخلیه اقلام را بررسی و آسیب‌های ظاهری را در صورت‌جلسه ثبت می‌کند؛ آسیب‌های پنهان ظرف {{hidden_damage_days}} روز اعلام می‌شود.",
        "حمل با پله، باز و بست مبلمان و کمد، آسانسور برقی و انبارداری موقت طبق تعرفه‌ی پیوست و فقط با تأیید مشتری است.",
        "کارگران تحت نظر متصدی و بیمه‌شده‌اند؛ آسیب به ساختمان مبدأ یا مقصد ناشی از تقصیر آنها بر عهده‌ی متصدی است.")
    ],
    warnings: [
      { level: "info", key: "info_cargo_insurance", text: "ارزش اقلام را اعلام و بیمه‌ی بار را ثبت کنید؛ سقف مسئولیت متصدی قابل توافق است (مواد ۳۸۶ تا ۳۸۸ قانون تجارت)." }
    ],
    check: function (d) { return mustCheck(this, d, ["declared_value"], "info_cargo_must"); },
    block: function () { return null; }
  };

  /* ---------- ۲-۲۳ farm (product only, not land) ---------- */
  add.farm = {
    title: "قرارداد خرید و فروش محصول کشاورزی",
    parties: { p1: "فروشنده", p2: "خریدار" },
    fields: [
      f("crop", "نوع محصول و رقم", "text", true),
      f("grade", "درجه کیفی (درشتی، رطوبت، ناخالصی، باقی‌مانده سم)", "textarea", true),
      f("quantity", "مقدار (کیلو/تن)", "text", true),
      f("qty_tolerance", "تلرانس مقدار", "text", true),
      f("origin_farm", "محل تولید (باغ/مزرعه)", "text", true),
      f("harvest_date", "زمان برداشت/تحویل", "date", true),
      f("delivery_place", "محل تحویل (سر باغ/انبار خریدار)", "text", true),
      f("packing", "بسته‌بندی", "text", true),
      f("price_terms", "قیمت (ثابت یا فرمول نرخ روز بازار ± اختلاف)", "text", true),
      f("quality_tolerance", "تلرانس کیفیت", "text", true),
      f("scale", "باسکول مرضی‌الطرفین", "text", true),
      f("scale_payer", "هزینه توزین بر عهده", "text", true),
      f("advance", "پیش‌پرداخت سلف (ریال)", "number", false),
      f("refund_days", "مهلت استرداد پیش‌پرداخت مازاد (روز)", "number", false),
      f("harvest_delay_days", "تأخیر مجاز خریدار در برداشت (روز)", "number", true)
    ],
    clauses: [
      art("موضوع", "محصول {{crop}} از {{origin_farm}} به مقدار {{quantity}} (تلرانس {{qty_tolerance}})، با درجه‌ی کیفی {{grade}} و بسته‌بندی {{packing}}؛ تحویل در {{delivery_place}} در زمان {{harvest_date}}؛ قیمت: {{price_terms}}."),
      art("کیفیت و نمونه", "محصول باید مطابق نمونه‌ی مهروموم‌شده نزد طرفین و مشخصات کیفی پیوست باشد؛ کاهش کیفیت تا {{quality_tolerance}} با کسر قیمت به نسبت، و بیش از آن با حق رد خریدار."),
      art("توزین و انتقال ریسک", "توزین با باسکول {{scale}} و ارائه‌ی قبض انجام می‌شود و هزینه‌ی آن بر عهده‌ی {{scale_payer}} است.",
        "ریسک تلف تا بارگیری در محل تحویل با فروشنده و پس از آن با خریدار است."),
      art("پیش‌خرید (سلف)", "[opt] در فروش پیش از برداشت، مبلغ {{advance}} ریال پیش‌پرداخت شد؛ اگر محصول به علت آفات، سرمازدگی یا تگرگ (قوه قاهره با گواهی جهاد کشاورزی) کاهش یابد، تعهد به نسبت کاهش می‌یابد و پیش‌پرداخت مازاد ظرف {{refund_days}} روز مسترد می‌شود."),
      art("سموم و تأخیر", "فروشنده رعایت دوره‌ی کارنس و عدم استفاده از سموم غیرمجاز را تضمین می‌کند؛ اگر باقی‌مانده‌ی سم بیش از حد مجاز باشد، خریدار حق رد و مطالبه‌ی خسارت دارد.",
        "تأخیر خریدار در برداشت بیش از {{harvest_delay_days}} روز، خسارت ماندن محصول را بر عهده‌ی او می‌گذارد.")
    ],
    warnings: [
      { level: "info", key: "info_farm_land", text: "این قالب برای محصول است؛ فروش زمین کشاورزی نیاز به سند رسمی و تأیید حفظ کاربری از جهاد کشاورزی دارد." }
    ],
    block: function () { return null; }
  };

  /* ---------- ۲-۲۴ gold (VAT 9% only on wage + profit + commission) ---------- */
  function grp(n, dp) {
    var s = dp ? n.toFixed(dp) : String(Math.round(n));
    var p = s.split(".");
    p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return p.join(".");
  }
  var GOLD_VAT = 0.09;
  function goldCalc(d) {
    var gold = num(d.weight) * num(d.gold_rate);
    var base = num(d.wage) + num(d.profit) + num(d.commission);
    var vat = Math.round(base * GOLD_VAT);
    return { gold_value: gold, vat_base: base, vat: vat, total: gold + num(d.stone_value) + base + vat };
  }
  add.gold = {
    title: "قرارداد فروش طلا و جواهر",
    parties: { p1: "فروشنده", p2: "خریدار" },
    vat: { rate: GOLD_VAT, base: ["wage", "profit", "commission"] },
    calc: goldCalc,
    fields: [
      f("item", "نوع مصنوع", "text", true),
      f("karat", "عیار (مثلاً ۷۵۰ = ۱۸ عیار)", "text", true),
      f("weight", "وزن (گرم، دو رقم اعشار)", "number", true),
      f("gold_rate", "نرخ روز هر گرم (ریال)", "number", true),
      f("rate_basis", "مبنای نرخ", "text", true),
      f("gold_value", "ارزش اصل طلا (وزن × نرخ)", "number", true),
      f("wage", "اجرت ساخت (ریال)", "number", true),
      f("profit", "سود فروشنده (ریال)", "number", true),
      f("commission", "حق‌العمل (ریال)", "number", false),
      f("vat_base", "مشمول مالیات (اجرت + سود + حق‌العمل)", "number", true),
      f("vat_gold", "مالیات ارزش افزوده ۹٪ (ریال)", "number", true),
      f("stones", "سنگ و جواهر (نوع، قیراط، اصل/مصنوعی، گواهی)", "textarea", false),
      f("stone_value", "ارزش سنگ (ریال)", "number", false),
      f("hallmark", "انگ / استاندارد", "text", true),
      f("product_code", "کد شناسه کالا / کد رهگیری انگ", "text", true),
      f("einvoice_no", "شماره صورتحساب الکترونیکی", "text", true),
      f("gold_total", "مبلغ نهایی (ریال)", "number", true),
      f("buyback_days", "مهلت بازخرید/تعویض (روز)", "number", false),
      f("buyback_deduction", "کسر بازخرید", "text", false),
      f("customer_gold", "طلای تحویلی مشتری (وزن و عیار) در سفارش ساخت", "text", false),
      f("melt_loss", "افت ساخت حداکثر (٪)", "number", false),
      f("delivery_date", "تاریخ تحویل سفارش", "date", false),
      f("rate_lock", "نرخ طلا: قفل در روز سفارش / روز تحویل", "select", false)
    ],
    clauses: [
      art("اوصاف", "کالای فروخته‌شده {{item}} به عیار {{karat}} و وزن {{weight}} گرم، دارای انگ/استاندارد {{hallmark}} و کد {{product_code}} است. فروشنده تضمین می‌کند عیار واقعی کمتر از عیار اعلامی نیست؛ در صورت خلاف (با آزمایش ری‌گیری یا اداره استاندارد)، خریدار حق فسخ و استرداد کامل وجه یا مطالبه‌ی مابه‌التفاوت را دارد."),
      art("تفکیک قیمت و مالیات", "ارزش اصل طلا: {{weight}} گرم × {{gold_rate}} ریال ({{rate_basis}}) = {{gold_value}} ریال؛ اصل طلا، جواهر و پلاتین معاف از مالیات است.",
        "اجرت ساخت {{wage}} ریال، سود فروشنده {{profit}} ریال و حق‌العمل {{commission}} ریال، جمعاً {{vat_base}} ریال، تنها مبنای مالیات و عوارض ارزش افزوده به نرخ ۹٪ معادل {{vat_gold}} ریال است (بند ب ماده ۲۶ قانون مالیات بر ارزش افزوده).",
        "مبلغ نهایی {{gold_total}} ریال است و اقلام بالا به تفکیک در صورتحساب الکترونیکی شماره {{einvoice_no}} سامانه مؤدیان، صادرشده با پایانه فروشگاهی، درج شده است."),
      art("سنگ و جواهر", "[opt] مشخصات سنگ‌ها: {{stones}}؛ ارزش سنگ {{stone_value}} ریال. ارزش سنگ‌های بدلی جزء ارزش طلا محاسبه نمی‌شود."),
      art("بازخرید و تعویض", "[opt] فروشنده کالا را تا {{buyback_days}} روز با کسر {{buyback_deduction}} بازخرید یا تعویض می‌کند؛ بازخرید بعدی به نرخ روز طلای دست‌دوم و بدون اجرت است."),
      art("سفارش ساخت", "[opt] طلای تحویلی مشتری با وزن و عیار {{customer_gold}} در رسید جداگانه ثبت می‌شود؛ افت ساخت حداکثر {{melt_loss}}٪، تحویل {{delivery_date}} و نرخ طلا {{rate_lock}}.")
    ],
    warnings: [
      { level: "required", key: "warn_gold_vat", text: "مالیات ۹٪ فقط روی اجرت، سود و حق‌العمل؛ درج تفکیکی در صورتحساب الکترونیکی سامانه مؤدیان و استفاده از پایانه فروشگاهی الزامی است." }
    ],
    /* fill computed amounts when left empty; skeleton [vat] clause uses the same 9% figures */
    prepare: function (d) {
      var c = goldCalc(d);
      if (empty(d.weight) || empty(d.gold_rate)) return d;
      if (empty(d.gold_value)) d.gold_value = grp(c.gold_value);
      if (empty(d.commission)) d.commission = "0";
      if (empty(d.vat_base)) d.vat_base = grp(c.vat_base);
      if (empty(d.vat_gold)) d.vat_gold = grp(c.vat);
      if (empty(d.gold_total)) d.gold_total = grp(c.total);
      d.vat_percent = "9";
      d.vat_amount = d.vat_gold;
      d.total = d.gold_total;
      return d;
    },
    check: function (d) {
      var w = mustCheck(this, d, ["karat", "weight", "gold_rate", "wage", "profit"], "warn_gold_must");
      if (!empty(d.vat_gold) && !empty(d.wage)) {
        var c = goldCalc(d);
        if (Math.abs(num(d.vat_gold) - c.vat) > 1) w.push({ level: "warn", key: "warn_gold_vat_mismatch", text: "مالیات واردشده با ۹٪ (اجرت + سود + حق‌العمل) برابر نیست؛ محاسبه‌ی مالیات روی کل مبلغ یا اصل طلا خلاف قانون است." });
      }
      return w;
    },
    block: function () { return null; }
  };

  /* ---------- ۲-۲۵ custom (bespoke furniture) ---------- */
  add.custom = {
    title: "قرارداد ساخت سفارشی مبلمان",
    parties: { p1: "سازنده", p2: "خریدار" },
    fields: [
      f("design", "نقشه/طرح و ابعاد (پیوست امضاشده)", "textarea", true),
      f("frame_material", "جنس اسکلت (راش/روسی، MDF، فلز)", "text", true),
      f("cover_material", "جنس رویه (پارچه با کد/نمونه، چرم)", "text", true),
      f("foam", "نوع فوم و دانسیته", "text", true),
      f("finish", "رنگ / رنگ‌کاری", "text", true),
      f("hardware", "یراق‌آلات", "text", true),
      f("quantity", "تعداد", "number", true),
      f("delivery_date", "زمان تحویل", "date", true),
      f("deposit", "پیش‌پرداخت (ریال)", "number", true),
      f("dim_tolerance", "تلرانس ابعاد (± سانتی‌متر)", "number", true),
      f("frame_warranty", "گارانتی اسکلت (ماه)", "number", true),
      f("foam_warranty", "گارانتی فوم/فنر (ماه)", "number", true),
      f("fabric_warranty", "گارانتی رویه (ماه)", "number", true),
      f("after_sales_years", "خدمات پس از گارانتی (سال)", "number", true),
      f("custom_delay_penalty", "وجه التزام روزانه تأخیر (ریال)", "number", true),
      f("cap", "سقف وجه التزام (٪)", "number", true),
      f("floor", "حمل تا طبقه", "text", true)
    ],
    clauses: [
      art("طرح و نمونه", "ساخت {{quantity}} عدد بر اساس نقشه و ابعاد پیوست ({{design}})، اسکلت {{frame_material}}، رویه {{cover_material}}، فوم {{foam}}، رنگ {{finish}} و یراق {{hardware}}؛ هر تغییر پس از شروع ساخت با هزینه و زمان اضافه و تأیید کتبی."),
      art("پیش‌پرداخت و شروع", "ساخت پس از دریافت پیش‌پرداخت {{deposit}} ریال آغاز می‌شود و مابقی هنگام تحویل ({{delivery_date}}) پرداخت می‌شود."),
      art("تلرانس، مالکیت و ریسک", "تلرانس ابعاد ±{{dim_tolerance}} سانتی‌متر است؛ بیش از آن سازنده مکلف به اصلاح یا ساخت مجدد است.",
        "مالکیت با تحویل و تسویه به خریدار منتقل می‌شود و ریسک تا تحویل در محل خریدار با سازنده است."),
      art("انصراف پس از شروع", "به‌دلیل سفارشی بودن، انصراف خریدار پس از برش/ساخت موجب پرداخت هزینه‌ی مواد مصرف‌شده و اجرت کار انجام‌شده طبق صورت‌جلسه است و بیش از آن قابل کسر نیست."),
      art("گارانتی", "اسکلت {{frame_warranty}} ماه، فوم/فنر {{foam_warranty}} ماه و رویه {{fabric_warranty}} ماه در برابر عیوب ساخت؛ خدمات پس از گارانتی {{after_sales_years}} سال با هزینه."),
      art("تأخیر، حمل و نصب", "پس از موعد تحویل، وجه التزام روزانه {{custom_delay_penalty}} ریال تا سقف {{cap}}٪ تعلق می‌گیرد و پس از سقف، خریدار حق فسخ و استرداد پیش‌پرداخت دارد.",
        "حمل تا طبقه {{floor}} است و آسیب حین حمل با سازنده؛ مشکل ورود به ساختمان (در یا آسانسور کوچک‌تر از ابعاد اعلامی) با خریدار است، اگر ابعاد ورودی را خریدار اعلام کرده باشد.")
    ],
    warnings: [],
    block: function () { return null; }
  };

  /* register: shared warnings, titles */
  Object.keys(add).forEach(function (k) {
    add[k].warnings = (add[k].warnings || []).concat(common);
    trades[k] = add[k];
    if (DC.titles && !DC.titles[k]) DC.titles[k] = add[k].title;
  });

  /* renderTrade with per-template prepare (computed fields) and check (data-dependent warnings) */
  var baseRender = DC.renderTrade;
  if (typeof baseRender === "function" && !baseRender._v2) {
    DC.renderTrade = function (key, data) {
      var t = trades[key];
      data = Object.assign({}, data || {});
      if (t && t.prepare) data = t.prepare(data);
      var r = baseRender(key, data);
      if (!r.blocked && t && t.check) r.warnings = t.check(data).concat(r.warnings || []);
      return r;
    };
    DC.renderTrade._v2 = true;
  }
})();
