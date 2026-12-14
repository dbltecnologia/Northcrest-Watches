import type { watch as En } from "../en/watch";

export const watch: typeof En = {
  meta: {
    notFoundTitle: "未找到该腕表 | Northcrest Watches",
    description:
      "{name}，型号 {reference} — {price} USD。{availability}。{condition}。{accessories}。由 Northcrest Trading LLC 提供美国境内保价配送。",
  },
  status: {
    available: "在售",
    reserved: "已预留",
    sold: "已售出",
    currentlyReserved: "目前已预留",
  },
  ref: "型号 {reference}",
  breadcrumb: {
    label: "当前位置",
    home: "首页",
    collection: "臻藏系列",
  },
  priceNote: "优先接受银行电汇（Wire / ACH）· 信用卡授权须经礼宾团队的高额交易审核",
  included: {
    title: "随表附件",
    box: "原装表盒",
    card: "保卡（{date}）",
    hangTag: "原装吊牌",
    verified: "实物亲验",
  },
  actions: {
    buyNow: "立即购买",
    inquireViewing: "咨询 / 预约鉴赏",
    inquire: "咨询",
    whatsapp: "通过 WhatsApp 咨询礼宾顾问",
    whatsappMessage:
      "您好，Northcrest Watches，我对标价 {price} USD 的 {watch}（型号 {reference}）感兴趣。",
  },
  trust: {
    authenticTitle: "100% 正品",
    authenticNote: "实物亲验",
    insuredTitle: "美国境内保价",
    insuredNote: "须本人签收",
    invoiceTitle: "公司发票",
    invoiceNote: "单枚锁定",
  },
  specs: {
    title: "腕表规格",
    brand: "品牌",
    model: "款式",
    reference: "型号",
    condition: "成色",
    case: "表壳",
    bezel: "表圈",
    bracelet: "表链",
    cardDate: "保卡日期",
    accessories: "表盒与文件",
  },
  provenance: {
    eyebrow: "来源存档",
    cardAlt: "{title} 及其注明日期的保卡",
    cardStamp: "保卡 · {date}",
    caption: "注明日期的保卡",
  },
  details: {
    conditionTitle: "来源与成色报告",
    conditionBody:
      "成色：{condition}。附件：{accessories}（保卡日期 {date}）。每一枚腕表在上架前均由 {entity} 逐一实物查验，并始终以单枚形式专属预留。",
    paymentTitle: "银行电汇与高额信用卡审核",
    paymentBody:
      "提交订单后，型号 {reference} 即刻为您预留，并由 {entity} 出具带编号的 Pro Forma。电汇款项确认后方安排保价发货；符合条件的信用卡授权须通过 3-D Secure 验证，并在礼宾团队审核后才会扣款。",
    shippingTitle: "美国境内保价配送与文件",
    shippingBody:
      "所有美国境内订单均全额保价寄送，须由成年人签收。付款完成后，您将收到 {entity} 出具的正式 PDF 版 Sales Invoice，以及佛罗里达礼宾团队提供的物流单号。",
  },
  gallery: {
    emptyTitle: "照片即将上线",
    emptyBody: "欢迎联系礼宾顾问，预约私人鉴赏或索取棚拍照片。",
    enlarge: "放大照片：{caption}",
    fullInspect: "细节鉴赏",
    loupe: "放大镜 {state}",
    loupeOff: "关闭",
    previous: "上一张",
    next: "下一张",
    thumbnails: "腕表图集",
    show: "查看{caption}",
    photoN: "第 {n} 张照片",
    dialog: "{title} — 第 {n} 张，共 {total} 张",
    resetZoom: "恢复原始大小",
    zoomIn: "放大 2 倍",
    closeZoom: "关闭放大",
    viewPhoto: "查看第 {n} 张照片",
  },
  quick: {
    copyRef: "复制型号",
    refCopied: "型号已复制",
    share: "分享此表",
    linkCopied: "链接已复制",
  },
};
