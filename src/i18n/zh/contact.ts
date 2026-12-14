import type { contact as En } from "../en/contact";

export const contact: typeof En = {
  eyebrow: "私人礼宾",
  title: "联系我们",
  intro:
    "欢迎直接联系 {store}（{entity}），咨询腕表来源、私人寻表、电汇核实或美国境内保价配送等事宜。",
  cards: {
    email: "电子邮箱",
    phone: "电话",
    openWhatsapp: "打开 WhatsApp 对话",
    whatsappMessage: "您好，Northcrest Watches，我想咨询贵店的高级腕表系列。",
    whatsappMessageWatch:
      "您好，Northcrest Watches，我对标价 {price} USD 的 {watch}（型号 {reference}）感兴趣。",
    hoursTitle: "礼宾服务时间（EST）",
    hoursBody: "私人咨询与高额订单审核均由 {entity} 在佛罗里达直接处理。",
  },
  form: {
    heading: "发送私人咨询",
    intro: "对成色、来源、电汇或美国境内保价配送有疑问？欢迎直接致函我们的团队。",
    defaultMessage: "您好，我想进一步了解 {watch}。",
    defaultMessageWithRef: "您好，我想进一步了解 {watch}（型号 {reference}）。",
    name: "姓名",
    namePlaceholder: "王伟",
    email: "电子邮箱",
    phone: "电话 / WhatsApp（选填）",
    message: "留言",
    messagePlaceholder: "请告诉我们您感兴趣的腕表...",
    send: "发送咨询",
    sending: "正在发送...",
    errorSend: "留言未能发送，请重试。",
    errorConnection: "网络连接出错，请稍后重试。",
    sentTitle: "已收到您的咨询",
    sentBody: "{name}，感谢您的来信。Northcrest Watches 礼宾团队已收到您的留言，将尽快回复。",
    type: "咨询类型",
    types: {
      general: "一般咨询",
      buy: "购买腕表",
      sell: "出售腕表",
      consignment: "寄售",
      source: "寻找腕表",
    },
    sendAnother: "再发一条留言",
  },
};
