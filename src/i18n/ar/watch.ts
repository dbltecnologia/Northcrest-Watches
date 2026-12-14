import type { watch as En } from "../en/watch";

export const watch: typeof En = {
  meta: {
    notFoundTitle: "الساعة غير موجودة | Northcrest Watches",
    description:
      "{name}، المرجع {reference} — {price} USD. {availability}. {condition}. {accessories}. توصيل مؤمَّن داخل الولايات المتحدة من Northcrest Trading LLC.",
  },
  status: {
    available: "متاحة",
    reserved: "محجوزة",
    sold: "مباعة",
    currentlyReserved: "محجوزة حاليًا",
  },
  ref: "المرجع {reference}",
  breadcrumb: {
    label: "مسار التصفح",
    home: "الرئيسية",
    collection: "المجموعة",
  },
  priceNote:
    "يُفضَّل التحويل المصرفي (Wire / ACH) · تفويض البطاقة يخضع لمراجعة الكونسيرج للمبالغ المرتفعة",
  included: {
    title: "ما يرافق هذه القطعة",
    box: "العلبة الأصلية",
    card: "البطاقة ({date})",
    hangTag: "البطاقة المعلّقة الأصلية",
    verified: "فُحصت باليد",
  },
  actions: {
    buyNow: "اشترِ الآن",
    inquireViewing: "استفسار / معاينة",
    inquire: "استفسار",
    whatsapp: "تحدّث مع الكونسيرج عبر واتساب",
    whatsappMessage:
      "مرحبًا Northcrest Watches، أنا مهتم بساعة {watch} (المرجع {reference}) المعروضة بسعر {price} USD.",
  },
  trust: {
    authenticTitle: "أصلية 100%",
    authenticNote: "فُحصت باليد",
    insuredTitle: "مؤمَّنة داخل أمريكا",
    insuredNote: "التسليم بتوقيع",
    invoiceTitle: "فاتورة من الشركة",
    invoiceNote: "قطعة واحدة محجوزة",
  },
  specs: {
    title: "مواصفات الساعة",
    brand: "العلامة",
    model: "الموديل",
    reference: "الرقم المرجعي",
    condition: "الحالة",
    case: "العلبة المعدنية",
    bezel: "الإطار",
    bracelet: "السوار",
    cardDate: "تاريخ البطاقة",
    accessories: "العلبة والمستندات",
  },
  provenance: {
    eyebrow: "مصدر موثَّق",
    cardAlt: "{title} مع بطاقة الضمان المؤرَّخة",
    cardStamp: "البطاقة · {date}",
    caption: "بطاقة الضمان المؤرَّخة",
  },
  details: {
    conditionTitle: "المصدر وتقرير الحالة",
    conditionBody:
      "حالة القطعة: {condition}. المرفقات: {accessories} (البطاقة مؤرَّخة في {date}). تُفحص كل ساعة باليد، واحدةً واحدة، لدى {entity} قبل عرضها، وتُخصَّص دائمًا كقطعة واحدة.",
    paymentTitle: "التحويل المصرفي ومراجعة البطاقات للمبالغ المرتفعة",
    paymentBody:
      "عند إتمام الطلب يُحجز المرجع {reference} فورًا وتُصدر {entity} فاتورة Pro Forma مرقَّمة. تُؤكَّد التحويلات قبل الشحن المؤمَّن، أما تفويضات البطاقات المؤهلة فتمر عبر 3-D Secure ولا يُخصم المبلغ إلا بعد مراجعة الكونسيرج.",
    shippingTitle: "الشحن المؤمَّن داخل الولايات المتحدة والمستندات",
    shippingBody:
      "تُشحن جميع المقتنيات داخل الولايات المتحدة بتأمين كامل، ويُشترط توقيع شخص بالغ عند الاستلام. تتلقى الطلبات المدفوعة فاتورة Sales Invoice رسمية بصيغة PDF من {entity}، مع رقم التتبع الذي يرسله الكونسيرج من فلوريدا.",
  },
  gallery: {
    emptyTitle: "الصور قريبًا",
    emptyBody: "تواصل مع الكونسيرج لمعاينة خاصة أو للحصول على صور الاستوديو.",
    enlarge: "تكبير الصورة: {caption}",
    fullInspect: "معاينة كاملة",
    loupe: "العدسة {state}",
    loupeOff: "متوقفة",
    previous: "الصورة السابقة",
    next: "الصورة التالية",
    thumbnails: "معرض صور القطعة",
    show: "عرض {caption}",
    photoN: "الصورة {n}",
    dialog: "{title} — الصورة {n} من {total}",
    resetZoom: "العودة إلى الحجم العادي",
    zoomIn: "تكبير 2x",
    closeZoom: "إغلاق التكبير",
    viewPhoto: "عرض الصورة {n}",
  },
  quick: {
    copyRef: "نسخ المرجع",
    refCopied: "نُسخ المرجع",
    share: "مشاركة القطعة",
    linkCopied: "نُسخ الرابط",
  },
};
