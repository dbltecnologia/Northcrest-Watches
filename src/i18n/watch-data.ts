import type { Watch } from "@/lib/types";
import type { Locale } from "./config";

// The watches are registered in English (seed and admin). This shows the seeded wording in the visitor's
// language; anything not listed here, such as text typed in the admin, is shown as it was written.
// Order of each row: pt, es, fr, it, ar, zh.
const ORDER: Locale[] = ["pt", "es", "fr", "it", "ar", "zh"];
const PHRASES: Record<string, string[]> = {
  "To be confirmed": ["A confirmar", "Por confirmar", "À confirmer", "Da confermare", "يُؤكَّد لاحقًا", "待确认"],
  "Details on request": ["Detalhes sob consulta", "Detalles a consultar", "Détails sur demande", "Dettagli su richiesta", "التفاصيل عند الطلب", "详情请咨询"],
  "Unworn / Full Set": ["Sem uso / Conjunto completo", "Sin uso / Juego completo", "Jamais portée / Full set", "Mai indossato / Corredo completo", "غير مستعملة / طقم كامل", "未佩戴 / 全套"],
  "Box, card and hang tag": ["Caixa, cartão e etiqueta", "Caja, tarjeta y etiqueta", "Boîte, carte et étiquette", "Scatola, garanzia e cartellino", "العلبة والبطاقة والملصق", "表盒、保卡和吊牌"],
  "Dial and bracelet": ["Mostrador e pulseira", "Esfera y brazalete", "Cadran et bracelet", "Quadrante e bracciale", "الميناء والسوار", "表盘与表带"],
  "Price, condition and included accessories on request": ["Preço, estado e acessórios incluídos sob consulta", "Precio, estado y accesorios incluidos a consultar", "Prix, état et accessoires inclus sur demande", "Prezzo, condizioni e accessori inclusi su richiesta", "السعر والحالة والملحقات المرفقة عند الطلب", "价格、成色及随附配件请咨询"],
  "Dial and Jubilee bracelet": ["Mostrador e pulseira Jubilee", "Esfera y brazalete Jubilee", "Cadran et bracelet Jubilee", "Quadrante e bracciale Jubilee", "الميناء وسوار Jubilee", "表盘与 Jubilee 表带"],
  "Watch and dated card": ["Relógio e cartão datado", "Reloj y tarjeta fechada", "Montre et carte datée", "Orologio e garanzia datata", "الساعة والبطاقة المؤرخة", "腕表与已填日期的保卡"],
  "Presentation box and accessories": ["Caixa de apresentação e acessórios", "Estuche y accesorios", "Écrin et accessoires", "Cofanetto e accessori", "علبة العرض والملحقات", "礼盒与配件"],
  "Packaging from above": ["Embalagem vista de cima", "Embalaje visto desde arriba", "Emballage vu de dessus", "Confezione vista dall'alto", "العبوة من الأعلى", "包装俯视图"],
  "Black and blue ceramic bezel": ["Luneta de cerâmica preta e azul", "Bisel de cerámica negra y azul", "Lunette en céramique noire et bleue", "Lunetta in ceramica nera e blu", "إطار من السيراميك الأسود والأزرق", "黑蓝陶瓷表圈"],
  "Jubilee bracelet": ["Pulseira Jubilee", "Brazalete Jubilee", "Bracelet Jubilee", "Bracciale Jubilee", "سوار Jubilee", "Jubilee 表带"],
  "A second time zone at a glance": ["Um segundo fuso horário num relance", "Un segundo huso horario de un vistazo", "Un second fuseau horaire d'un coup d'œil", "Un secondo fuso orario a colpo d'occhio", "منطقة زمنية ثانية بنظرة واحدة", "第二时区一目了然"],
  "The Rolex GMT-Master II reference 126710BLNR pairs a black and blue Cerachrom bezel and blue GMT hand with a five-link Jubilee bracelet": ["O Rolex GMT-Master II referência 126710BLNR combina luneta Cerachrom preta e azul e ponteiro GMT azul com pulseira Jubilee de cinco elos", "El Rolex GMT-Master II referencia 126710BLNR combina un bisel Cerachrom negro y azul y una aguja GMT azul con un brazalete Jubilee de cinco eslabones", "La Rolex GMT-Master II référence 126710BLNR associe une lunette Cerachrom noire et bleue et une aiguille GMT bleue à un bracelet Jubilee à cinq mailles", "Il Rolex GMT-Master II referenza 126710BLNR abbina una lunetta Cerachrom nera e blu e una lancetta GMT blu a un bracciale Jubilee a cinque maglie", "تجمع Rolex GMT-Master II بالمرجع 126710BLNR بين إطار Cerachrom بالأسود والأزرق وعقرب GMT أزرق مع سوار Jubilee بخمس حلقات", "劳力士 GMT-Master II 型号 126710BLNR，搭配黑蓝 Cerachrom 表圈、蓝色 GMT 指针与五格 Jubilee 表带"],
  "Presented as a complete set with box, dated warranty card, and hang tag": ["Acompanha conjunto completo com caixa, cartão de garantia datado e etiqueta", "Se entrega como juego completo con caja, tarjeta de garantía fechada y etiqueta", "Livrée en set complet avec boîte, carte de garantie datée et étiquette", "Fornito come corredo completo con scatola, garanzia datata e cartellino", "تُقدَّم كطقم كامل مع العلبة وبطاقة الضمان المؤرخة والملصق", "全套交付，含表盒、已填日期的保卡和吊牌"],
  "40.8 mm stainless steel": ["Aço inoxidável de 40,8 mm", "Acero inoxidable de 40,8 mm", "Acier inoxydable 40,8 mm", "Acciaio inossidabile 40,8 mm", "فولاذ مقاوم للصدأ 40.8 مم", "40.8 毫米不锈钢"],
  "41 mm Oystersteel": ["Oystersteel de 41 mm", "Oystersteel de 41 mm", "Oystersteel 41 mm", "Oystersteel 41 mm", "Oystersteel 41 مم", "41 毫米 Oystersteel"],
  "40 mm Oystersteel": ["Oystersteel de 40 mm", "Oystersteel de 40 mm", "Oystersteel 40 mm", "Oystersteel 40 mm", "Oystersteel 40 مم", "40 毫米 Oystersteel"],
  "42 mm RLX titanium": ["Titânio RLX de 42 mm", "Titanio RLX de 42 mm", "Titane RLX 42 mm", "Titanio RLX 42 mm", "تيتانيوم RLX 42 مم", "42 毫米 RLX 钛金属"],
  "37 mm Oystersteel and platinum": ["Oystersteel e platina de 37 mm", "Oystersteel y platino de 37 mm", "Oystersteel et platine 37 mm", "Oystersteel e platino 37 mm", "Oystersteel وبلاتين 37 مم", "37 毫米 Oystersteel 与铂金"],
  "Stainless steel": ["Aço inoxidável", "Acero inoxidable", "Acier inoxydable", "Acciaio inossidabile", "فولاذ مقاوم للصدأ", "不锈钢"],
  "Oystersteel and gold": ["Oystersteel e ouro", "Oystersteel y oro", "Oystersteel et or", "Oystersteel e oro", "Oystersteel وذهب", "Oystersteel 与金"],
  "Oystersteel and Everose gold": ["Oystersteel e ouro Everose", "Oystersteel y oro Everose", "Oystersteel et or Everose", "Oystersteel e oro Everose", "Oystersteel وذهب Everose", "Oystersteel 与 Everose 金"],
  "Everose gold": ["Ouro Everose", "Oro Everose", "Or Everose", "Oro Everose", "ذهب Everose", "Everose 金"],
  "Smooth Oystersteel": ["Oystersteel liso", "Oystersteel liso", "Oystersteel lisse", "Oystersteel liscio", "Oystersteel أملس", "光面 Oystersteel"],
  "Octagonal, brushed": ["Octogonal, escovada", "Octogonal, cepillado", "Octogonale, brossée", "Ottagonale, satinata", "مثمّن، مصقول بالفرشاة", "八角形，拉丝"],
  "Fluted gold": ["Ouro canelado", "Oro estriado", "Or cannelé", "Oro zigrinato", "ذهب مخدّد", "三角坑纹金"],
  "Grey and black ceramic": ["Cerâmica cinza e preta", "Cerámica gris y negra", "Céramique grise et noire", "Ceramica grigia e nera", "سيراميك رمادي وأسود", "灰黑陶瓷"],
  "Matte black ceramic": ["Cerâmica preta fosca", "Cerámica negra mate", "Céramique noire mate", "Ceramica nera opaca", "سيراميك أسود مطفأ", "哑光黑陶瓷"],
  "Octagonal steel": ["Aço octogonal", "Acero octogonal", "Acier octogonal", "Acciaio ottagonale", "فولاذ مثمّن", "八角形精钢"],
  "Fluted Everose gold": ["Ouro Everose canelado", "Oro Everose estriado", "Or Everose cannelé", "Oro Everose zigrinato", "ذهب Everose مخدّد", "三角坑纹 Everose 金"],
  "Black ceramic": ["Cerâmica preta", "Cerámica negra", "Céramique noire", "Ceramica nera", "سيراميك أسود", "黑色陶瓷"],
  "Round, polished": ["Redonda, polida", "Redondo, pulido", "Ronde, polie", "Rotonda, lucida", "دائري، مصقول", "圆形，抛光"],
  "Black ceramic tachymeter": ["Taquímetro de cerâmica preta", "Taquímetro de cerámica negra", "Tachymètre en céramique noire", "Tachimetro in ceramica nera", "تاكيمتر من السيراميك الأسود", "黑色陶瓷测速刻度"],
  "Black rubber-clad": ["Revestida de borracha preta", "Revestido de caucho negro", "Gainée de caoutchouc noir", "Rivestita in caucciù nero", "مكسوّ بالمطاط الأسود", "黑色橡胶包覆"],
  "Black and blue ceramic": ["Cerâmica preta e azul", "Cerámica negra y azul", "Céramique noire et bleue", "Ceramica nera e blu", "سيراميك أسود وأزرق", "黑蓝陶瓷"],
  "Platinum": ["Platina", "Platino", "Platine", "Platino", "بلاتين", "铂金"],
  "Red and blue ceramic": ["Cerâmica vermelha e azul", "Cerámica roja y azul", "Céramique rouge et bleue", "Ceramica rossa e blu", "سيراميك أحمر وأزرق", "红蓝陶瓷"],
  "Black composite strap": ["Pulseira de compósito preta", "Correa de material compuesto negra", "Bracelet composite noir", "Cinturino in composito nero", "حزام مركّب أسود", "黑色复合材质表带"],
  "Rubber strap with a spare blue strap": ["Pulseira de borracha com uma pulseira azul extra", "Correa de caucho con una correa azul adicional", "Bracelet caoutchouc avec un bracelet bleu supplémentaire", "Cinturino in caucciù con un cinturino blu di ricambio", "حزام مطاطي مع حزام أزرق إضافي", "橡胶表带，附一条蓝色备用表带"],
  "Integrated steel": ["Aço integrado", "Acero integrado", "Acier intégré", "Acciaio integrato", "فولاذ مدمج", "一体式精钢"],
  "Black rubber strap": ["Pulseira de borracha preta", "Correa de caucho negra", "Bracelet caoutchouc noir", "Cinturino in caucciù nero", "حزام مطاطي أسود", "黑色橡胶表带"],
  "Green textile strap": ["Pulseira têxtil verde", "Correa textil verde", "Bracelet textile vert", "Cinturino in tessuto verde", "حزام نسيجي أخضر", "绿色织物表带"],
  "Yellow rubber strap": ["Pulseira de borracha amarela", "Correa de caucho amarilla", "Bracelet caoutchouc jaune", "Cinturino in caucciù giallo", "حزام مطاطي أصفر", "黄色橡胶表带"],
  "Black embossed dial": ["Mostrador preto em relevo", "Esfera negra en relieve", "Cadran noir en relief", "Quadrante nero in rilievo", "ميناء أسود بنقش بارز", "黑色浮雕表盘"],
  "Mint green dial": ["Mostrador verde-menta", "Esfera verde menta", "Cadran vert menthe", "Quadrante verde menta", "ميناء أخضر نعناعي", "薄荷绿表盘"],
  "Grey dial with blue counters": ["Mostrador cinza com contadores azuis", "Esfera gris con contadores azules", "Cadran gris à compteurs bleus", "Quadrante grigio con contatori blu", "ميناء رمادي بعدادات زرقاء", "灰色表盘配蓝色计时盘"],
  "Slate dial with green Roman numerals": ["Mostrador ardósia com numerais romanos verdes", "Esfera pizarra con números romanos verdes", "Cadran ardoise à chiffres romains verts", "Quadrante ardesia con numeri romani verdi", "ميناء أردوازي بأرقام رومانية خضراء", "板岩灰表盘配绿色罗马数字"],
  "Black dial": ["Mostrador preto", "Esfera negra", "Cadran noir", "Quadrante nero", "ميناء أسود", "黑色表盘"],
  "Black dial with black counters": ["Mostrador preto com contadores pretos", "Esfera negra con contadores negros", "Cadran noir à compteurs noirs", "Quadrante nero con contatori neri", "ميناء أسود بعدادات سوداء", "黑色表盘配黑色计时盘"],
  "Chocolate dial": ["Mostrador chocolate", "Esfera chocolate", "Cadran chocolat", "Quadrante cioccolato", "ميناء بلون الشوكولاتة", "巧克力色表盘"],
  "Black dial with silver counters": ["Mostrador preto com contadores prateados", "Esfera negra con contadores plateados", "Cadran noir à compteurs argentés", "Quadrante nero con contatori argentati", "ميناء أسود بعدادات فضية", "黑色表盘配银色计时盘"],
  "Smoked grey dial": ["Mostrador cinza fumê", "Esfera gris ahumado", "Cadran gris fumé", "Quadrante grigio fumé", "ميناء رمادي مدخّن", "烟熏灰表盘"],
  "Black dial with silver counters and Arabic numerals": ["Mostrador preto com contadores prateados e numerais arábicos", "Esfera negra con contadores plateados y números arábigos", "Cadran noir à compteurs argentés et chiffres arabes", "Quadrante nero con contatori argentati e numeri arabi", "ميناء أسود بعدادات فضية وأرقام عربية", "黑色表盘配银色计时盘与阿拉伯数字"],
  "White dial": ["Mostrador branco", "Esfera blanca", "Cadran blanc", "Quadrante bianco", "ميناء أبيض", "白色表盘"],
  "Slate dial": ["Mostrador ardósia", "Esfera pizarra", "Cadran ardoise", "Quadrante ardesia", "ميناء أردوازي", "板岩灰表盘"],
  "Blue dial with yellow accents": ["Mostrador azul com detalhes amarelos", "Esfera azul con detalles amarillos", "Cadran bleu à touches jaunes", "Quadrante blu con dettagli gialli", "ميناء أزرق بلمسات صفراء", "蓝色表盘配黄色点缀"],
  "Sundust dial with baguette diamond markers": ["Mostrador Sundust com índices de diamantes baguete", "Esfera Sundust con índices de diamantes talla baguette", "Cadran Sundust à index diamants baguette", "Quadrante Sundust con indici in diamanti baguette", "ميناء Sundust بعلامات من الماس الباغيت", "Sundust 表盘配长方形钻石时标"],
  "Green dial": ["Mostrador verde", "Esfera verde", "Cadran vert", "Quadrante verde", "ميناء أخضر", "绿色表盘"],
};

const DATE_LOCALE: Record<Locale, string> = { en: "en-US", pt: "pt-BR", es: "es", fr: "fr", it: "it", ar: "ar", zh: "zh-CN" };

function phrase(text: string, locale: Locale): string {
  return PHRASES[text]?.[ORDER.indexOf(locale)] ?? text;
}

/** Each sentence is looked up on its own, so "Black dial. Oyster." needs no entry of its own. */
function sentences(text: string, locale: Locale): string {
  return text
    .split(/\.\s+/)
    .map((s) => {
      const bare = s.replace(/\.$/, "");
      return phrase(bare, locale) + (bare === s ? "" : ".");
    })
    .join(". ");
}

/** "March 4, 2025" and "November 2026" in the visitor's language; anything else (a bare year) is kept. */
function cardDate(text: string, locale: Locale): string {
  const full = /^[A-Z][a-z]+ \d{1,2}, \d{4}$/.test(text);
  if (!full && !/^[A-Z][a-z]+ \d{4}$/.test(text)) return phrase(text, locale);
  const date = new Date(`${full ? text : text.replace(" ", " 1, ")} UTC`);
  if (Number.isNaN(date.getTime())) return text;
  return date.toLocaleDateString(DATE_LOCALE[locale], {
    timeZone: "UTC",
    year: "numeric",
    month: "long",
    ...(full ? { day: "numeric" } : {}),
  });
}

export function localizeWatch(watch: Watch, locale: Locale): Watch {
  if (locale === "en") return watch;
  return {
    ...watch,
    reference: phrase(watch.reference, locale),
    caseMaterial: phrase(watch.caseMaterial, locale),
    bezel: phrase(watch.bezel, locale),
    bracelet: phrase(watch.bracelet, locale),
    condition: phrase(watch.condition, locale),
    cardDate: cardDate(watch.cardDate, locale),
    accessories: phrase(watch.accessories, locale),
    shortDescription: sentences(watch.shortDescription, locale),
    description: sentences(watch.description, locale),
    images: watch.images.map((img) => ({ ...img, caption: phrase(img.caption, locale) })),
  };
}
