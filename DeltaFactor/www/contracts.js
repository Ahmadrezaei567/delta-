/* Delta Factor — contract skeleton & renderer (from common.md §۱-۳ and §۳-۳) */
(function () {
  "use strict";

  var LRI = "\u2066", PDI = "\u2069";

  /* ---------- 17 shared articles (common.md ۱-۳), condensed ---------- */
  var skeleton = [
    { no: 1, key: "parties", title: "طرفین قرارداد", clauses: [
      "این قرارداد در تاریخ {{contract_date}} در شهر {{city}} بین {{p1_title}} و {{p2_title}} با مشخصات مندرج در جدول طرفین منعقد گردید و طرفین با اهلیت کامل و قصد و رضای آزاد، به شرح مواد زیر ملتزم شدند.",
      "تبصره: امضاکننده از طرف شخص حقوقی اعلام می‌کند طبق آخرین آگهی تغییرات روزنامه رسمی/وکالت‌نامه، اختیار امضای این قرارداد را دارد و مسئولیت صحت این اعلام بر عهده‌ی اوست."
    ] },
    { no: 2, key: "subject", title: "موضوع قرارداد", clauses: [
      "موضوع قرارداد عبارت است از {{subject}} با مشخصات کمی و کیفی مندرج در پیوست شماره ۱ که جزء لاینفک قرارداد است. هر کالا یا خدمتی که در پیوست ذکر نشده، خارج از موضوع قرارداد است مگر به موجب الحاقیه‌ی کتبی."
    ] },
    { no: 3, key: "term", title: "مدت قرارداد", clauses: [
      "مدت قرارداد از تاریخ {{start_date}} تا تاریخ {{end_date}} (به مدت {{duration_days}} روز) است. تمدید فقط با توافق کتبی طرفین ممکن است. تأخیرهای ناشی از قوه قاهره یا تأخیر {{p2_title}} در انجام تعهدات خود (از جمله پرداخت و تحویل محل) به مدت قرارداد افزوده می‌شود."
    ] },
    { no: 4, key: "amount", title: "مبلغ قرارداد", clauses: [
      "مبلغ کل قرارداد {{amount}} ریال (به حروف: {{amount_words}} ریال) است.",
      "[vat] مالیات و عوارض ارزش افزوده به نرخ {{vat_percent}} درصد معادل {{vat_amount}} ریال جداگانه محاسبه و جمعاً {{total}} ریال تعیین می‌شود.",
      "در صورت اختلاف بین عدد و حروف، مبلغ به حروف ملاک است."
    ] },
    { no: 5, key: "payment", title: "نحوه پرداخت", clauses: [
      "پیش‌پرداخت: مبلغ {{deposit}} ریال هم‌زمان با امضای قرارداد به شماره حساب/شبا {{p1_iban}} به نام {{p1_name}} پرداخت می‌شود.",
      "باقی‌مانده طبق جدول اقساط پیوست ({{installments_table}}) پرداخت می‌شود.",
      "پرداخت با چک: هر برگ چک باید توسط صادرکننده در سامانه صیاد با مشخصات دریافت‌کننده، مبلغ و تاریخ ثبت و توسط دریافت‌کننده تأیید شود. تحویل چک «پرداخت» محسوب نمی‌شود و تعهد فقط با وصول کامل وجه ایفا می‌گردد. در صورت برگشت هر چک، کلیه‌ی چک‌ها/اقساط بعدی حال می‌شود.",
      "[opt] تأخیر در پرداخت هر قسط بیش از {{grace_days}} روز، علاوه بر وجه التزام ماده ۱۰، به {{p1_title}} حق تعلیق تعهدات و پس از {{fasakh_days}} روز حق فسخ می‌دهد."
    ] },
    { no: 6, key: "p1_duties", title: "تعهدات {{p1_title}}", clauses: [
      "انجام موضوع قرارداد مطابق مشخصات، استانداردهای اجباری و عرف حرفه.",
      "ارائه‌ی صورتحساب فروش (فاکتور) و در موارد مقرر، صورتحساب الکترونیکی.",
      "ارائه‌ی ضمانت‌نامه/کارت گارانتی کتبی.",
      "جبران خسارات ناشی از تقصیر خود یا کارکنانش.",
      "رعایت قوانین کار و تأمین اجتماعی در مورد کارکنان خود."
    ] },
    { no: 7, key: "p2_duties", title: "تعهدات {{p2_title}}", clauses: [
      "پرداخت به‌موقع مبالغ قرارداد.",
      "فراهم کردن دسترسی، محل و اطلاعات لازم در موعد.",
      "اعلام کتبی ایرادات در مهلت ماده ۸.",
      "همکاری در تحویل و امضای صورت‌جلسه."
    ] },
    { no: 8, key: "delivery", title: "تحویل و تأیید", clauses: [
      "تحویل با تنظیم «صورت‌جلسه‌ی تحویل» به امضای طرفین انجام می‌شود.",
      "{{p2_title}} ظرف {{inspection_days}} روز از تحویل، ایرادات ظاهری را کتباً اعلام می‌کند؛ عدم اعلام به منزله‌ی تأیید ظاهری است، اما مانع حقوق قانونی مربوط به عیوب مخفی و تعهدات گارانتی نیست.",
      "خطر تلف یا نقص کالا تا لحظه‌ی تحویل بر عهده‌ی {{p1_title}} و پس از آن بر عهده‌ی {{p2_title}} است، مگر خلاف آن توافق شود."
    ] },
    { no: 9, key: "warranty", title: "ضمانت و گارانتی", clauses: [
      "{{p1_title}} سلامت و انطباق موضوع قرارداد با مشخصات را به مدت {{warranty_months}} ماه از تاریخ تحویل تضمین می‌کند و در این مدت رفع عیب یا تعویض قطعه/کالای معیوب بدون اخذ وجه انجام می‌شود.",
      "موارد خارج از گارانتی (فقط ناشی از فعل مشتری): ضربه، سقوط، نفوذ مایعات، نوسان برق خارج از استاندارد، باز کردن یا تعمیر توسط اشخاص غیرمجاز، استفاده خلاف دستورالعمل کتبی تحویل‌شده.",
      "[opt] تضمین انجام تعهدات: {{p1_title}} مبلغ/چک/ضمانت‌نامه‌ی بانکی به مبلغ {{performance_bond}} ریال تسلیم می‌کند که پس از تحویل قطعی و تسویه‌حساب مسترد می‌شود."
    ] },
    { no: 10, key: "penalty", title: "وجه التزام", clauses: [
      "در صورت تأخیر {{p1_title}} در انجام یا تحویل موضوع قرارداد، برای هر روز تأخیر مبلغ {{penalty_per_day}} ریال وجه التزام (موضوع ماده ۲۳۰ قانون مدنی) به {{p2_title}} پرداخت می‌شود، حداکثر تا {{penalty_cap_percent}} درصد مبلغ کل قرارداد؛ پس از رسیدن به سقف، {{p2_title}} حق فسخ نیز دارد.",
      "در صورت تأخیر {{p2_title}} در پرداخت هر قسط، برای هر روز تأخیر مبلغ {{penalty_per_day_p2}} ریال وجه التزام تعلق می‌گیرد.",
      "پرداخت وجه التزام، متعهد را از انجام اصل تعهد معاف نمی‌کند."
    ] },
    { no: 11, key: "termination", title: "فسخ و خیارات", clauses: [
      "موارد فسخ برای هر یک از طرفین: الف) تأخیر طرف مقابل بیش از {{fasakh_days}} روز پس از اخطار کتبی؛ ب) تخلف از تعهدات اساسی مواد ۶ و ۷ که ظرف {{cure_days}} روز از اخطار رفع نشود؛ ج) برای {{p1_title}}: برگشت چک یا عدم پرداخت دو قسط متوالی.",
      "کلیه‌ی خیارات قانونی، به استثنای خیار غبن فاحش، خیار تدلیس، خیار تخلف از شرط و وصف، و خیار عیب{{consumer_rights_clause}}، از طرفین ساقط گردید.",
      "[khiar] {{p2_title}} حق دارد ظرف مدت {{khiar_days}} روز از تاریخ امضا، قرارداد را بدون ذکر دلیل فسخ کند.",
      "فسخ با ارسال اظهارنامه یا پیام کتبی به نشانی مندرج در ماده ۱۵ اعلام و از تاریخ ابلاغ مؤثر است؛ کار یا کالای انجام‌شده تا تاریخ فسخ به نسبت محاسبه و تسویه می‌شود."
    ] },
    { no: 12, key: "force_majeure", title: "قوه قاهره", clauses: [
      "هرگاه انجام تمام یا بخشی از تعهدات به علت حوادث خارج از اراده، غیرقابل پیش‌بینی و غیرقابل دفع (مانند جنگ، زلزله، سیل، آتش‌سوزی عمومی، همه‌گیری، تصمیمات الزام‌آور حاکمیتی) ممکن نشود، طرف متأثر مسئول خسارت نیست، مشروط بر اینکه ظرف {{fm_notice_days}} روز موضوع را کتباً اعلام کند.",
      "مدت قوه قاهره به مدت قرارداد افزوده می‌شود و اگر بیش از {{fm_max_days}} روز ادامه یابد، هر یک از طرفین حق فسخ دارد و تسویه به نسبت کار انجام‌شده صورت می‌گیرد. افزایش قیمت‌ها و نوسان ارز به‌تنهایی قوه قاهره محسوب نمی‌شود مگر در بند تعدیل ترتیب دیگری مقرر شده باشد."
    ] },
    { no: 13, key: "confidentiality", title: "محرمانگی و اطلاعات شخصی", clauses: [
      "طرفین متعهدند اطلاعات فنی، تجاری و شخصی طرف مقابل را که در اجرای قرارداد به دست می‌آورند، جز برای اجرای قرارداد یا به حکم مرجع قانونی، افشا یا استفاده نکنند. این تعهد تا {{nda_years}} سال پس از پایان قرارداد باقی است.",
      "[data] رمزها، تصاویر، فایل‌ها و اطلاعات تماس مشتری متعلق به مشتری است و پس از پایان کار، نسخه‌های نزد ارائه‌دهنده حذف می‌شود."
    ] },
    { no: 14, key: "disputes", title: "حل اختلاف", clauses: [
      "اختلافات ابتدا از طریق مذاکره ظرف {{negotiation_days}} روز از اعلام کتبی حل‌وفصل می‌شود.",
      "[arbitration] در صورت عدم توافق، موضوع به داوری {{arbitrator_name}} به کد ملی {{arbitrator_nid}} ارجاع می‌شود. مدت داوری {{arbitration_days}} روز از تاریخ ابلاغ موضوع به داور است و رأی داور برای طرفین لازم‌الاجراست. حق‌الزحمه‌ی داور را ابتدا خواهان می‌پردازد و نهایتاً بر عهده‌ی محکوم‌علیه است.",
      "[court] در صورت عدم توافق، مرجع رسیدگی دادگاه صالح محل {{court_city}} (یا شورای حل اختلاف در حدود صلاحیت) است."
    ] },
    { no: 15, key: "domicile", title: "اقامتگاه قانونی و ابلاغ", clauses: [
      "نشانی و شماره‌های تماس مندرج در جدول طرفین، اقامتگاه قانونی آنان برای اجرای این قرارداد و ابلاغ کلیه‌ی اوراق، اخطارها و اظهارنامه‌ها (موضوع ماده ۱۰۱۰ قانون مدنی) است. هر طرف تغییر نشانی را ظرف ۷ روز کتباً اطلاع دهد؛ در غیر این صورت ابلاغ به نشانی قبلی معتبر است.",
      "[sms] پیام در سامانه ثنا/پیامک به شماره همراه مندرج نیز برای اخطارهای قراردادی ابلاغ تلقی می‌شود."
    ] },
    { no: 16, key: "misc", title: "سایر شرایط", clauses: [
      "انتقال قرارداد یا واگذاری تعهدات به غیر بدون رضایت کتبی طرف مقابل ممنوع است.",
      "هرگونه اصلاح فقط با الحاقیه‌ی کتبی به امضای طرفین معتبر است.",
      "پیوست‌ها (مشخصات فنی، پیش‌فاکتور، نقشه، جدول اقساط، کارت گارانتی) جزء لاینفک قرارداد است؛ در صورت تعارض، متن قرارداد بر پیوست مقدم است مگر در مشخصات فنی.",
      "هزینه‌های ثبت و مالیات‌های قانونی بر عهده‌ی {{tax_payer}} است."
    ] },
    { no: 17, key: "copies", title: "نسخ و امضا", clauses: [
      "این قرارداد در {{n_articles}} ماده و {{n_notes}} تبصره و {{copies}} نسخه‌ی یکسان تنظیم شد که همه حکم واحد دارند و پس از امضا و اثر انگشت طرفین (و گواهی شهود) لازم‌الاجراست. هر صفحه باید پاراف شود."
    ] }
  ];

  /* ---------- Void / unenforceable clauses (common.md ۳-۳) — never generate ---------- */
  var voidClauses = [
    "سلب مسئولیت فروشنده از عیب کالا یا «کالای فروخته‌شده پس گرفته نمی‌شود» در فروش به مصرف‌کننده — غیرقابل استناد",
    "عدم ارائه‌ی گارانتی یا گارانتی فقط شفاهی — تخلف",
    "منوط کردن خرید کالا به خرید کالا/خدمت دیگر (فروش اجباری توأم) — تخلف",
    "عدم مسئولیت عرضه‌کننده در قبال تأخیر نسبت به مصرف‌کننده — غیرقابل استناد",
    "شرط خلاف مقتضای عقد (مثلاً «مالکیت هیچ‌گاه منتقل نمی‌شود») — باطل و مبطل",
    "شرط مجهول موجب جهل به عوضین (مثلاً «قیمت بعداً طبق نظر فروشنده») — باطل و مبطل",
    "شرط غیرمقدور، بی‌فایده یا نامشروع — باطل",
    "خیار شرط بدون مدت در بیع — شرط و بیع هر دو باطل",
    "سلب مسئولیت پزشک از تقصیر در برائت‌نامه — بی‌اثر",
    "خدمات پزشکی (بوتاکس، ژل، لیزر) در قرارداد آرایشگاه — نامشروع",
    "نگهبانی توسط شخص/شرکت فاقد مجوز فراجا — نامشروع/تخلف",
    "قولنامه‌ی عادی ملک یا پیش‌فروش/مشارکت در ساخت با سند عادی — غیرقابل استماع/جرم",
    "ضبط کل مبلغ پرداختی با یک روز تأخیر در قرارداد مصرفی — پرخطر",
    "«تعمیرگاه پس از ۳۰ روز مالک دستگاه می‌شود» — پرخطر/بی‌اثر",
    "اسقاط پیشاپیش خیار تدلیس — محل تردید",
    "«هرگونه شکایت به مراجع قانونی ممنوع است» — بی‌اثر",
    "داوری داور هم‌تابعیت طرف خارجی پیش از اختلاف — باطل"
  ];

  var titles = {
    sale: "قرارداد فروش کالا",
    service: "قرارداد ارائه خدمات",
    repair: "قرارداد تعمیر",
    installment: "قرارداد فروش اقساطی",
    gold: "قرارداد فروش طلا و جواهر",
    lease: "قرارداد اجاره",
    contracting: "قرارداد پیمانکاری"
  };

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function toFa(s) {
    return String(s).replace(/[0-9]/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹"[d]; });
  }
  /* Isolate every run of digits (with separators) as LTR inside RTL text */
  function wrapNums(s) {
    return String(s).replace(/[0-9۰-۹](?:[0-9۰-۹٬,./:\-]*[0-9۰-۹])?/g, function (m) {
      return LRI + m + PDI;
    });
  }
  function blank() { return '<span class="dc-blank">\u2003\u2003\u2003\u2003</span>'; }

  /* text → escaped HTML: placeholders filled, numbers isolated */
  function fill(text, data) {
    var parts = String(text).split(/(\{\{\s*[\w]+\s*\}\})/);
    return parts.map(function (p) {
      var m = p.match(/^\{\{\s*([\w]+)\s*\}\}$/);
      if (!m) return wrapNums(esc(p));
      var v = data[m[1]];
      if (v == null || v === "") return blank();
      return '<span class="dc-val">' + wrapNums(esc(toFa(v))) + "</span>";
    }).join("");
  }

  /* optional clause tags: [vat] [opt] [khiar] [data] [arbitration] [court] [sms] */
  function keepClause(c, data) {
    var m = c.match(/^\[(\w+)\]\s*/);
    if (!m) return { keep: true, text: c };
    var t = m[1], text = c.slice(m[0].length), on;
    if (t === "vat") on = !!data.vat_percent;
    else if (t === "khiar") on = !!data.khiar_days; /* no period → never emit (ماده ۴۰۱) */
    else if (t === "arbitration") on = data.dispute === "arbitration";
    else if (t === "court") on = data.dispute !== "arbitration";
    else if (t === "data") on = !!data.has_data;
    else if (t === "sms") on = !!data.sms_notice;
    else on = data["opt_" + data._art + "_" + t] !== false && data._optAll !== false;
    if (t === "opt") {
      /* optional clauses appear only when their key value is provided */
      var keys = (text.match(/\{\{\s*(\w+)\s*\}\}/g) || []).map(function (k) { return k.replace(/[{}\s]/g, ""); })
        .filter(function (k) { return !/^p[12]_/.test(k); });
      on = keys.some(function (k) { return data[k] != null && data[k] !== ""; });
    }
    return { keep: on, text: text };
  }

  function normTrade(tc) {
    if (!tc) return [];
    if (!Array.isArray(tc)) tc = [tc];
    return tc.map(function (a) {
      if (typeof a === "string") return { title: "شرایط اختصاصی", clauses: [a] };
      return { title: a.title || "شرایط اختصاصی", clauses: a.clauses || (a.text ? [a.text] : []) };
    });
  }

  function partyRows(p, data) {
    function v(k) { var x = data[p + "_" + k]; return x == null || x === "" ? blank() : wrapNums(esc(toFa(x))); }
    var legal = !!data[p + "_reg_no"];
    var rows = [
      ["نام / عنوان", v("name")],
      [legal ? "شماره ثبت / شناسه ملی" : "کد ملی", legal ? v("reg_no") + " / " + v("national_id") : v("national_id")]
    ];
    if (!legal && data[p + "_father"]) rows.push(["نام پدر", v("father")]);
    if (legal) {
      rows.push(["کد اقتصادی", v("economic_code")]);
      rows.push(["نماینده", v("rep_name") + " (" + v("rep_role") + ")، کد ملی " + v("rep_national_id")]);
      if (data[p + "_rep_authority_doc"]) rows.push(["مستند سمت", v("rep_authority_doc")]);
    }
    rows.push(["نشانی", v("address")]);
    rows.push(["کد پستی", v("postal_code")]);
    rows.push(["تلفن / همراه", v("phone") + " / " + v("mobile")]);
    return rows;
  }

  /* ---------- render ---------- */
  function render(templateKey, data, tradeClauses) {
    data = Object.assign({
      p1_title: "فروشنده", p2_title: "خریدار", copies: "2", dispute: "court"
    }, data || {});
    if (!data.consumer_rights_clause && data.consumer !== false) data.consumer_rights_clause = " و حقوق قانونی مصرف‌کننده";
    if (data.consumer === false) data.consumer_rights_clause = "";

    var title = data.contract_title || titles[templateKey] || "قرارداد";
    var trade = normTrade(tradeClauses);

    /* build article list: shared 1–7, trade-specific, then shared 8–17 */
    var list = [];
    skeleton.forEach(function (a) {
      list.push({ title: a.title, clauses: a.clauses, key: a.key });
      if (a.no === 7) trade.forEach(function (t) { list.push({ title: t.title, clauses: t.clauses, key: "trade" }); });
    });

    /* filter clauses first so counts are right */
    var notes = 0;
    list.forEach(function (a) {
      data._art = a.key;
      a.kept = a.clauses.map(function (c) { return keepClause(c, data); })
        .filter(function (x) { return x.keep; }).map(function (x) { return x.text; });
      a.kept.forEach(function (c) { if (/^تبصره/.test(c)) notes++; });
    });
    list = list.filter(function (a) { return a.kept.length; });
    if (data.n_articles == null) data.n_articles = String(list.length);
    if (data.n_notes == null) data.n_notes = String(notes);

    var h = [];
    h.push('<article class="dc-contract" dir="rtl" lang="fa">');

    /* header */
    h.push('<header class="dc-head">');
    h.push('<div class="dc-store"><strong>' + wrapNums(esc(data.store_name || "")) + "</strong>");
    if (data.store_address || data.store_phone) {
      h.push("<small>" + wrapNums(esc(toFa([data.store_address, data.store_phone].filter(Boolean).join(" · ")))) + "</small>");
    }
    h.push("</div>");
    h.push('<h1 class="dc-title">' + wrapNums(esc(title)) + "</h1>");
    h.push('<dl class="dc-meta"><div><dt>شماره قرارداد</dt><dd>' + (data.contract_no ? wrapNums(esc(toFa(data.contract_no))) : blank()) +
      "</dd></div><div><dt>تاریخ</dt><dd>" + (data.contract_date ? wrapNums(esc(toFa(data.contract_date))) : blank()) + "</dd></div></dl>");
    h.push("</header>");

    /* parties table */
    var r1 = partyRows("p1", data), r2 = partyRows("p2", data), n = Math.max(r1.length, r2.length);
    h.push('<table class="dc-parties"><thead><tr><th></th><th>طرف اول: ' + fill("{{p1_title}}", data) +
      "</th><th>طرف دوم: " + fill("{{p2_title}}", data) + "</th></tr></thead><tbody>");
    for (var i = 0; i < n; i++) {
      var a = r1[i], b = r2[i];
      h.push("<tr><th>" + esc((a || b)[0]) + "</th><td>" + (a ? a[1] : "") + "</td><td>" + (b ? b[1] : "") + "</td></tr>");
    }
    h.push("</tbody></table>");

    /* articles */
    h.push('<ol class="dc-articles">');
    list.forEach(function (art, idx) {
      var no = toFa(idx + 1);
      h.push('<li class="dc-art"><h2><span class="dc-no">ماده ' + wrapNums(no) + "</span> " + fill(art.title, data) + "</h2>");
      if (art.kept.length === 1) {
        h.push("<p>" + fill(art.kept[0], data) + "</p>");
      } else {
        h.push('<ol class="dc-clauses">');
        var sub = 0;
        art.kept.forEach(function (c) {
          if (/^تبصره/.test(c)) { h.push('<li class="dc-note">' + fill(c, data) + "</li>"); return; }
          sub++;
          h.push('<li><span class="dc-sub">' + wrapNums(no + "-" + toFa(sub)) + "</span> " + fill(c, data) + "</li>");
        });
        h.push("</ol>");
      }
      h.push("</li>");
    });
    h.push("</ol>");

    /* signatures */
    h.push('<section class="dc-signs">');
    h.push('<div class="dc-sign"><p>طرف اول (' + fill("{{p1_title}}", data) + ")</p><p class='dc-sname'>" + fill("{{p1_name}}", data) +
      '</p><div class="dc-box">امضا و اثر انگشت</div><div class="dc-box dc-stamp">مهر</div></div>');
    h.push('<div class="dc-sign"><p>طرف دوم (' + fill("{{p2_title}}", data) + ")</p><p class='dc-sname'>" + fill("{{p2_name}}", data) +
      '</p><div class="dc-box">امضا و اثر انگشت</div><div class="dc-box dc-stamp">مهر</div></div>');
    h.push("</section>");
    h.push('<section class="dc-witness">');
    h.push('<div class="dc-sign"><p>شاهد اول</p><p class="dc-sname">' + fill("{{witness1}}", data) + '</p><div class="dc-box">امضا</div></div>');
    h.push('<div class="dc-sign"><p>شاهد دوم</p><p class="dc-sname">' + fill("{{witness2}}", data) + '</p><div class="dc-box">امضا</div></div>');
    h.push("</section>");

    h.push('<p class="dc-initials">محل پاراف صفحات — طرف اول: <span class="dc-line"></span> طرف دوم: <span class="dc-line"></span></p>');
    h.push('<footer class="dc-foot">این قرارداد بر اساس قالب آماده تنظیم شده؛ برای معاملات مهم، بررسی توسط مشاور حقوقی توصیه می‌شود.</footer>');
    h.push("</article>");
    return h.join("");
  }

  var css = [
    ".dc-contract{direction:rtl;text-align:right;font:var(--type-body,15px/1.8 sans-serif);color:var(--text-primary,#111);background:var(--fill-primary-on,#fff);padding:32px;border:1px solid var(--stroke-primary,#ccc);border-radius:var(--r-s,12px);max-width:820px;margin:0 auto;line-height:1.9}",
    ".dc-head{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:16px;border-bottom:2px solid var(--text-primary,#111);padding-bottom:16px;margin-bottom:20px}",
    ".dc-store strong{display:block;font:var(--type-label,600 14px/1.4 sans-serif)}.dc-store small{color:var(--text-secondary,#555);font:var(--type-caption,12px/1.5 sans-serif)}",
    ".dc-title{font:var(--type-title,600 24px/1.3 sans-serif);margin:0;text-align:center}",
    ".dc-meta{margin:0;justify-self:end;font:var(--type-small,13px/1.6 sans-serif)}.dc-meta div{display:flex;gap:8px}.dc-meta dt{color:var(--text-secondary,#555)}.dc-meta dd{margin:0}",
    ".dc-parties{width:100%;border-collapse:collapse;margin:0 0 24px;font:var(--type-small,13px/1.7 sans-serif)}",
    ".dc-parties th,.dc-parties td{border:1px solid var(--stroke-secondary,#ddd);padding:6px 10px;text-align:right;vertical-align:top}",
    ".dc-parties thead th{background:var(--fill-tertiary,#f3f3f3);font-weight:600}.dc-parties tbody th{color:var(--text-secondary,#555);font-weight:500;white-space:nowrap;width:1%}",
    ".dc-articles,.dc-clauses{list-style:none;margin:0;padding:0}.dc-art{margin:0 0 16px;break-inside:avoid-page}",
    ".dc-art h2{font:var(--type-label,600 14px/1.5 sans-serif);font-weight:600;margin:0 0 6px}.dc-no{display:inline-block;margin-left:6px}",
    ".dc-art p,.dc-clauses li{margin:0 0 4px;text-align:justify}.dc-sub{font-weight:600;margin-left:4px}.dc-note{color:var(--text-secondary,#555)}",
    ".dc-val{font-weight:600}.dc-blank{display:inline-block;min-width:6em;border-bottom:1px dotted var(--text-secondary,#777)}",
    ".dc-signs,.dc-witness{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:28px}",
    ".dc-sign{border:1px solid var(--stroke-primary,#ccc);border-radius:var(--r-s,12px);padding:12px}.dc-sign p{margin:0;font:var(--type-small,13px/1.6 sans-serif)}.dc-sname{color:var(--text-secondary,#555)}",
    ".dc-box{height:72px;margin-top:8px;border:1px dashed var(--stroke-secondary,#ccc);border-radius:8px;display:flex;align-items:flex-end;justify-content:center;padding-bottom:4px;font:var(--type-caption,12px/1.4 sans-serif);color:var(--text-secondary,#666)}",
    ".dc-stamp{height:56px}.dc-witness .dc-box{height:52px}",
    ".dc-initials{margin:24px 0 0;font:var(--type-small,13px/1.6 sans-serif)}.dc-line{display:inline-block;width:110px;border-bottom:1px solid var(--text-primary,#111);margin:0 6px 0 18px}",
    ".dc-foot{margin-top:20px;padding-top:12px;border-top:1px solid var(--stroke-secondary,#ddd);font:var(--type-caption,12px/1.6 sans-serif);color:var(--text-secondary,#555);text-align:center}",
    "@media (max-width:640px){.dc-contract{padding:18px}.dc-head{grid-template-columns:1fr;text-align:center}.dc-meta{justify-self:center}.dc-signs,.dc-witness{grid-template-columns:1fr}}",
    "@media print{.dc-contract{border:0;padding:0;max-width:none;color:#000;background:#fff}.dc-sign,.dc-box{break-inside:avoid}}"
  ].join("\n");

  window.DeltaContracts = {
    skeleton: skeleton,
    voidClauses: voidClauses,
    titles: titles,
    render: render,
    css: css,
    _fill: fill,
    _wrapNums: wrapNums
  };
})();
