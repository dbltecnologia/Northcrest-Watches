import type { checkout as En } from "../en/checkout";

export const checkout: typeof En = {
  meta: {
    title: "Checkout seguro | Northcrest Watches",
  },
  common: {
    totalUsd: "Total em USD",
    returnToBoutique: "Voltar à boutique",
    contactConcierge: "Falar com o concierge",
  },
  page: {
    backToWatch: "Voltar ao relógio",
    badgeLock: "Peça única bloqueada",
    badgeReview: "Análise de alto valor",
    badgeInvoice: "Fatura oficial da LLC",
    eyebrow: "Aquisição privada",
    titleBefore: "Checkout ",
    titleEm: "seguro",
    titleAfter: "",
  },
  form: {
    eyebrow: "Reserva e checkout de alto valor",
    title: "Dados do comprador e da entrega",
    introStripe:
      "Ao enviar, o relógio é reservado imediatamente e a {entity} emite uma Pro Forma. O cartão é apenas autorizado agora e só é cobrado depois da nossa análise de alto valor.",
    introPreview:
      "Fase 1, prévia e reserva por transferência bancária: ao enviar, o relógio é reservado imediatamente e é gerada uma fatura oficial em PDF da {entity}. A cobrança real no cartão será ativada quando a habilitação no gateway de pagamento dos EUA e a revisão tributária do contador (CPA) da Flórida forem concluídas.",
    errorGeneric: "Não foi possível reservar este relógio. Tente novamente.",
    errorNetwork: "Erro de conexão ao criar a sua reserva. Tente novamente.",
    stepContact: "Contato",
    fullName: "Nome completo (como no documento)",
    email: "E-mail",
    phone: "Telefone (EUA / WhatsApp)",
    stepShipping: "Endereço de entrega",
    street: "Endereço",
    city: "Cidade",
    state: "Estado",
    statePlaceholder: "Estado…",
    zip: "ZIP Code",
    country: "País",
    resaleLabel: "Nº do Resale Certificate (somente revendedores)",
    resalePlaceholder: "Opcional",
    resaleHelp:
      "Compras para revenda com isenção de imposto são verificadas antes do envio.",
    stepPayment: "Forma de pagamento",
    notesLabel: "Observações do pedido (opcional)",
    notesPlaceholder: "Horário preferido de entrega ou instruções para o concierge...",
    submitting: "Reservando o relógio...",
    submitWire: "Reservar o relógio e gerar a fatura",
    submitCard: "Reservar o relógio e seguir para o cartão",
    submitPreview: "Concluir a prévia do checkout e gerar a fatura",
  },
  payment: {
    cardLimitBefore: "Para compras acima de ",
    cardLimitAfter:
      ", aceitamos somente transferência bancária (Bank Wire Transfer), para a sua segurança e a nossa.",
    stripeTitle: "Cartão de crédito (autorização e análise de alto valor)",
    stripeText:
      "O cartão é autorizado depois da reserva, com 3D Secure. A cobrança só acontece quando a nossa equipe aprova o pedido.",
    previewTitle: "Cartão de crédito (prévia / análise de alto valor)",
    previewText:
      "Simula o checkout, reserva o relógio e gera na hora uma fatura em PDF (US$ 0,00 cobrado agora).",
    wireTitle: "Transferência bancária (ACH / Wire Transfer)",
    wireText:
      "A peça fica reservada com exclusividade por 48 horas enquanto a Northcrest Trading LLC confirma a transferência. Pro Forma numerada em PDF emitida na hora.",
  },
  summary: {
    ariaLabel: "Resumo do pedido",
    eyebrow: "Resumo do pedido",
    photoSoon: "Foto em breve",
    reference: "Ref. {reference}",
    subtotal: "Subtotal do relógio",
    shipping: "Envio com seguro",
    complimentary: "Cortesia",
    salesTax: "Imposto sobre vendas (Sales Tax) ({rate}%)",
    taxPending: "Informe o estado de entrega para calcular",
    lockNote:
      "O estoque é bloqueado automaticamente no envio, para que esta peça não seja vendida duas vezes.",
  },
  confirmation: {
    eyebrow: "Peça reservada · Fatura pronta",
    orderTitle: "Pedido {number}",
    copy: "Copiar",
    copied: "Copiado",
    thanksBefore: "Obrigado, ",
    thanksAfterName: ". O relógio ",
    thanksAfterWatch: " (Ref. {reference}) foi ",
    thanksStrong: "reservado em nosso estoque",
    thanksAfter:
      ", para que não seja vendido duas vezes enquanto o seu pedido de alto valor é analisado.",
    status: "Situação",
    statusCardAuthorized: "Cartão autorizado · Em análise",
    statusAwaitingCard: "Aguardando autorização do cartão",
    statusPreview: "Em análise de alto valor (prévia)",
    statusAwaitingWire: "Aguardando a transferência bancária",
    reservedUntil: "Reservado até",
    paymentMethod: "Forma de pagamento",
    methodWire: "Transferência bancária (ACH / Wire Transfer)",
    methodStripe: "Cartão de crédito (autorizado, ainda não cobrado)",
    methodPreview: "Cartão de crédito (prévia — US$ 0,00 cobrado)",
    issuedBy: "Emitido por",
    cardAuthorizedNote:
      "O seu cartão foi autorizado. O valor está retido e só será cobrado depois da nossa análise de alto valor; a fatura oficial chegará por e-mail.",
    downloadInvoice: "Baixar a fatura (PDF)",
    downloadProForma: "Baixar a Pro Forma (PDF)",
  },
  bankReturn: {
    processingTitle: "Autorização em processamento",
    authorizedTitle: "Cartão autorizado",
    processingText:
      "O seu banco ainda está confirmando a autorização 3D Secure. Enviaremos um e-mail assim que a verificação terminar e o seu pedido seguir para a análise de alto valor.",
    authorizedText:
      "Obrigado. O seu banco confirmou a autorização. O valor está retido e só será cobrado depois da nossa análise de alto valor. A confirmação do pedido foi enviada por e-mail.",
    failedEyebrow: "Verificação 3D Secure não concluída",
    failedTitle: "Autorização do cartão não concluída",
    failedText:
      "O seu banco não concluiu a autorização do cartão e nenhum valor foi cobrado. Como esta referência ficou reservada temporariamente durante o checkout, fale com o nosso concierge para tentar de novo ou mudar o pedido para transferência bancária (Bank Wire Transfer).",
  },
  unavailable: {
    eyebrow: "Indisponível para checkout",
    titleReserved: "{name} está reservado",
    titleSold: "{name} foi vendido",
    text: "Esta peça não está mais aberta para checkout on-line. Fale com o nosso concierge para ser avisado se ela voltar a ficar disponível ou para localizarmos uma referência semelhante.",
    backToCollection: "Voltar à coleção",
  },
  card: {
    loadError:
      "Não foi possível carregar o formulário seguro do cartão. Atualize a página ou fale conosco.",
    declined: "Não foi possível autorizar o seu cartão.",
    declinedTryOther:
      "Não foi possível autorizar o seu cartão. Tente outro cartão ou uma transferência bancária.",
    eyebrow: "Autorização do cartão",
    introBefore: "O seu cartão é autorizado agora, mas ",
    introStrong: "não é cobrado",
    introAfter:
      " até a nossa equipe concluir a análise de alto valor. O seu banco pode pedir uma confirmação (3D Secure).",
    authorizing: "Autorizando...",
    authorize: "Autorizar o cartão",
  },
};
