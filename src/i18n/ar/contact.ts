import type { contact as En } from "../en/contact";

export const contact: typeof En = {
  eyebrow: "كونسيرج خاص",
  title: "تواصل معنا",
  intro:
    "تواصل مباشرةً مع {store} ({entity}) بشأن المصدر، أو البحث عن قطع بالطلب، أو التحقق من التحويل المصرفي، أو الشحن المؤمَّن داخل الولايات المتحدة.",
  cards: {
    email: "البريد الإلكتروني",
    phone: "الهاتف",
    openWhatsapp: "افتح محادثة واتساب",
    whatsappMessage: "مرحبًا Northcrest Watches، أودّ الاستفسار عن مجموعتكم من الساعات الفاخرة.",
    whatsappMessageWatch:
      "مرحبًا Northcrest Watches، أنا مهتم بساعة {watch} (المرجع {reference}) المعروضة بسعر {price} USD.",
    hoursTitle: "ساعات عمل الكونسيرج (EST)",
    hoursBody:
      "تُدار الاستشارات الخاصة ومراجعة الطلبات المرتفعة القيمة مباشرةً من فلوريدا لدى {entity}.",
  },
  form: {
    heading: "أرسل استفسارًا خاصًا",
    intro:
      "هل لديك أسئلة عن الحالة أو المصدر أو التحويل المصرفي أو الشحن المؤمَّن داخل الولايات المتحدة؟ اكتب إلى فريقنا مباشرةً.",
    defaultMessage: "مرحبًا، أودّ الحصول على معلومات إضافية عن ساعة {watch}.",
    defaultMessageWithRef:
      "مرحبًا، أودّ الحصول على معلومات إضافية عن ساعة {watch} (المرجع {reference}).",
    name: "الاسم الكامل",
    namePlaceholder: "أحمد العلي",
    email: "البريد الإلكتروني",
    phone: "الهاتف / واتساب (اختياري)",
    message: "الرسالة",
    messagePlaceholder: "أخبرنا بالساعة التي تهمّك...",
    send: "إرسال الاستفسار",
    sending: "جارٍ الإرسال...",
    errorSend: "تعذّر إرسال رسالتك. يُرجى المحاولة مرة أخرى.",
    errorConnection: "خطأ في الاتصال. يُرجى المحاولة بعد لحظات.",
    sentTitle: "تم استلام استفسارك",
    sentBody:
      "شكرًا لك، {name}. استلم فريق الكونسيرج في Northcrest Watches رسالتك وسيردّ عليك قريبًا.",
    type: "نوع الاستفسار",
    types: {
      general: "استفسار عام",
      buy: "شراء ساعة",
      sell: "بيع ساعة",
      consignment: "البيع بالأمانة",
      source: "البحث عن ساعة",
    },
    sendAnother: "إرسال رسالة أخرى",
  },
};
