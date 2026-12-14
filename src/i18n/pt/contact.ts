import type { contact as En } from "../en/contact";

export const contact: typeof En = {
  eyebrow: "Concierge particular",
  title: "Fale conosco",
  intro:
    "Fale diretamente com a {store} ({entity}) sobre procedência, busca de peças sob encomenda, conferência de transferência bancária ou envio com seguro nos EUA.",
  cards: {
    email: "E-mail",
    phone: "Telefone",
    openWhatsapp: "Abrir conversa no WhatsApp",
    whatsappMessage:
      "Olá, Northcrest Watches. Gostaria de saber mais sobre a coleção de relógios de luxo.",
    whatsappMessageWatch:
      "Olá, Northcrest Watches. Tenho interesse no {watch} (Ref. {reference}), anunciado por {price} USD.",
    hoursTitle: "Horário do concierge (EST)",
    hoursBody:
      "As consultas particulares e a análise de pedidos de alto valor são conduzidas diretamente da Flórida pela {entity}.",
  },
  form: {
    heading: "Envie uma consulta reservada",
    intro:
      "Dúvidas sobre estado, procedência, transferência bancária ou envio com seguro nos EUA? Escreva diretamente à nossa equipe.",
    defaultMessage: "Olá, gostaria de mais informações sobre o {watch}.",
    defaultMessageWithRef: "Olá, gostaria de mais informações sobre o {watch} (Ref. {reference}).",
    name: "Nome completo",
    namePlaceholder: "Maria Silva",
    email: "E-mail",
    phone: "Telefone / WhatsApp (opcional)",
    message: "Mensagem",
    messagePlaceholder: "Conte qual peça despertou o seu interesse...",
    send: "Enviar consulta",
    sending: "Enviando...",
    errorSend: "Não foi possível enviar a sua mensagem. Tente novamente.",
    errorConnection: "Falha de conexão. Tente novamente em instantes.",
    sentTitle: "Consulta recebida",
    sentBody:
      "Obrigado, {name}. A equipe de concierge da Northcrest Watches recebeu a sua mensagem e responderá em breve.",
    type: "Tipo de consulta",
    types: {
      general: "Consulta geral",
      buy: "Comprar um relógio",
      sell: "Vender um relógio",
      consignment: "Consignação",
      source: "Encontrar um relógio",
    },
    sendAnother: "Enviar outra mensagem",
  },
};
