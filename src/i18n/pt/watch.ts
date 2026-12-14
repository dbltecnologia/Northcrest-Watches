import type { watch as En } from "../en/watch";

export const watch: typeof En = {
  meta: {
    notFoundTitle: "Relógio não encontrado | Northcrest Watches",
    description:
      "{name}, Ref. {reference} — {price} USD. {availability}. {condition}. {accessories}. Entrega com seguro nos EUA pela Northcrest Trading LLC.",
  },
  status: {
    available: "Disponível",
    reserved: "Reservado",
    sold: "Vendido",
    currentlyReserved: "Reservado no momento",
  },
  ref: "Ref. {reference}",
  breadcrumb: {
    label: "Você está aqui",
    home: "Início",
    collection: "Coleção",
  },
  priceNote:
    "Preferência por transferência bancária (Wire / ACH) · Autorização no cartão sujeita à análise do concierge para alto valor",
  included: {
    title: "O que acompanha esta peça",
    box: "Caixa original",
    card: "Cartão ({date})",
    hangTag: "Etiqueta original",
    verified: "Conferido em mãos",
  },
  actions: {
    buyNow: "Comprar",
    inquireViewing: "Consultar / Ver a peça",
    inquire: "Consultar",
    whatsapp: "Falar com o concierge no WhatsApp",
    whatsappMessage:
      "Olá, Northcrest Watches. Tenho interesse no {watch} (Ref. {reference}), anunciado por {price} USD.",
  },
  trust: {
    authenticTitle: "100% autêntico",
    authenticNote: "Inspecionado em mãos",
    insuredTitle: "Seguro nos EUA",
    insuredNote: "Entrega com assinatura",
    invoiceTitle: "Fatura da LLC",
    invoiceNote: "Peça única reservada",
  },
  specs: {
    title: "Especificações da peça",
    brand: "Marca",
    model: "Modelo",
    reference: "Referência",
    condition: "Estado",
    case: "Caixa do relógio",
    bezel: "Luneta",
    bracelet: "Pulseira",
    cardDate: "Data do cartão",
    accessories: "Estojo e documentos",
  },
  provenance: {
    eyebrow: "Procedência documentada",
    cardAlt: "{title} com o cartão de garantia datado",
    cardStamp: "Cartão · {date}",
    caption: "Cartão de garantia datado",
  },
  details: {
    conditionTitle: "Procedência e laudo de estado",
    conditionBody:
      "Estado da peça: {condition}. Acompanha: {accessories} (cartão datado de {date}). Cada relógio é conferido em mãos, um a um, pela {entity} antes de ser anunciado, e é destinado sempre como peça única.",
    paymentTitle: "Transferência bancária e análise de cartão de alto valor",
    paymentBody:
      "Ao concluir o checkout, a Ref. {reference} fica reservada na hora e é emitida uma Pro Forma numerada pela {entity}. As transferências são confirmadas antes do envio com seguro; as autorizações em cartão elegíveis passam pelo 3-D Secure e só são capturadas depois da análise do concierge.",
    shippingTitle: "Envio com seguro nos EUA e documentação",
    shippingBody:
      "Todas as aquisições nos EUA seguem com seguro integral e exigem a assinatura de um adulto na entrega. Os pedidos pagos recebem a Sales Invoice oficial em PDF da {entity}, além do código de rastreio enviado pelo nosso concierge na Flórida.",
  },
  gallery: {
    emptyTitle: "Fotos em breve",
    emptyBody: "Fale com o nosso concierge para ver a peça em particular ou receber fotos de estúdio.",
    enlarge: "Ampliar foto: {caption}",
    fullInspect: "Ver em detalhe",
    loupe: "Lupa {state}",
    loupeOff: "desligada",
    previous: "Foto anterior",
    next: "Próxima foto",
    thumbnails: "Galeria da peça",
    show: "Mostrar {caption}",
    photoN: "foto {n}",
    dialog: "{title} — foto {n} de {total}",
    resetZoom: "Voltar ao tamanho normal",
    zoomIn: "Ampliar 2x",
    closeZoom: "Fechar ampliação",
    viewPhoto: "Ver foto {n}",
  },
  quick: {
    copyRef: "Copiar ref.",
    refCopied: "Ref. copiada",
    share: "Compartilhar",
    linkCopied: "Link copiado",
  },
};
