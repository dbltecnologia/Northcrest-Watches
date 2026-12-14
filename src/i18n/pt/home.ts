import type { home as En } from "../en/home";

export const home: typeof En = {
  status: {
    available: "Disponível",
    reserved: "Reservado",
    sold: "Vendido",
  },
  hero: {
    eyebrow: "Peça em destaque",
    payment: "Transferência bancária · Entrega com seguro nos EUA incluída",
    acquire: "Adquirir esta peça",
    inquire: "Consultar disponibilidade",
    viewDossier: "Ver o dossiê completo",
    scrollCue: "Role para ver o conjunto e as especificações",
    emptyTitle: "Relógios de luxo selecionados",
    emptyBody:
      "Novas peças estão sendo preparadas. Fale com o nosso concierge para uma busca sob encomenda.",
  },
  showcase: {
    prev: "Ângulo anterior da peça em destaque",
    next: "Próximo ângulo da peça em destaque",
    play: "Reproduzir a sequência de fotos",
    pause: "Pausar a sequência de fotos",
    ref: "Ref. {reference}",
    cardDated: "Cartão datado de {date}",
    slidesLabel: "Fotos da peça em destaque",
    viewAngle: "Ver o ângulo {n}: {caption}",
  },
  ticker: {
    label: "Relógios da coleção",
    pause: "Pausar a faixa de relógios",
    resume: "Retomar a faixa de relógios",
  },
  marquee: {
    label: "Manufaturas com que trabalhamos",
    sourcing: "Busca sob encomenda · Flórida",
    pause: "Pausar a faixa de manufaturas",
    resume: "Retomar a faixa de manufaturas",
  },
  manifesto: {
    eyebrow: "A Maison Northcrest",
    text: "Alguns objetos marcam o tempo. Poucos guardam memórias. Nós buscamos estes últimos — uma referência autenticada por vez, inspecionada em mãos e confiada a colecionadores que entendem a diferença.",
    figures: [
      { value: "1 de 1", label: "Peça única, reserva única", body: "Uma referência nunca é alocada duas vezes." },
      { value: "48 h", label: "Prazo de reserva", body: "A peça fica reservada enquanto a transferência é compensada." },
      { value: "50 + DC", label: "Entrega com seguro", body: "Envio com assinatura no recebimento em todo o território dos EUA." },
      { value: "100%", label: "Inspeção em mãos", body: "Fotografada e verificada antes de ser anunciada." },
    ],
  },
  editorial: {
    eyebrow: "Fotografado em mãos",
    title: "Por dentro do conjunto completo de colecionador",
    prev: "Imagem anterior do lookbook",
    next: "Próxima imagem do lookbook",
    carouselLabel: "Lookbook do conjunto de colecionador",
    inspect: "Ver de perto",
    detail: "Detalhe {n}",
    subtitles: [
      "Caixa de 40 mm em Oystersteel, luneta bidirecional Cerachrom em preto e azul e pulseira Jubilee de cinco elos.",
      "Cartão de garantia autenticado, com a data conferida em mãos antes da alocação.",
      "Estojo de apresentação completo, luva, livretos e etiqueta verde de cronômetro.",
      "Cada fotografia mostra exatamente o relógio e o conjunto completo em posse da Northcrest Trading LLC.",
    ],
    subtitleFallback: "Verificado individualmente em mãos pela Northcrest Trading LLC.",
  },
  spotlight: {
    eyebrow: "Dossiê do relógio",
    pills: {
      box: "Estojo original",
      card: "Cartão ({date})",
      hangTag: "Etiqueta",
      verified: "Verificado em mãos",
    },
    specs: {
      reference: "Referência",
      case: "Caixa",
      bezel: "Luneta",
      bracelet: "Pulseira",
      condition: "Estado",
      cardDate: "Data no cartão",
      boxPapers: "Estojo e documentos",
    },
    buyNow: "Comprar agora",
    fullListing: "Ficha completa e concierge",
  },
  collection: {
    eyebrow: "Acervo selecionado",
    title: "A Coleção",
    countOne: "{n} relógio",
    countOther: "{n} relógios",
    filterLabel: "Filtrar por disponibilidade",
    filterAll: "Todos",
    searchPlaceholder: "Buscar marca, modelo ou ref...",
    searchLabel: "Buscar relógios por marca, modelo ou referência",
    clearSearch: "Limpar a busca",
    emptyTitle: "Nenhuma referência correspondente no acervo",
    emptyBody:
      "Nosso concierge na Flórida pode buscar modelos específicos diretamente para colecionadores nos EUA.",
    resetFilters: "Limpar filtros",
    requestSourcing: "Solicitar busca sob encomenda",
    photosSoon: "Fotos em breve",
    inspectPiece: "Ver a peça",
    ref: "Ref. {reference}",
    card: "Cartão {date}",
    viewPiece: "Ver a peça",
    sourcingEyebrow: "Busca sob encomenda",
    sourcingTitle: "Procura uma referência específica?",
    sourcingBody:
      "Conte-nos o modelo, o mostrador e o estado que você procura. Nosso concierge na Flórida busca peças autenticadas, com conjunto completo, diretamente para colecionadores nos EUA.",
  },
  process: {
    eyebrow: "Protocolo de atendimento pessoal",
    title: "Como funciona a aquisição privada",
    intro:
      "Pensado para transações de alta relojoaria de cinco dígitos — a reserva imediata pela internet aliada à verificação pessoal, feita por gente.",
    steps: [
      {
        title: "Reserva exclusiva",
        body: "Ao concluir o pedido, a sua referência de peça única é reservada na hora e a Northcrest Trading LLC emite uma Pro Forma numerada.",
      },
      {
        title: "Verificação e pagamento",
        body: "Todo pedido de alto valor passa pela análise pessoal do concierge — por transferência bancária ou cartão com autorização 3D Secure — antes de o pagamento ser concluído.",
      },
      {
        title: "Envio com seguro nos EUA",
        body: "Feita a verificação, o relógio segue com seguro integral, em entrega expressa para todo o território dos Estados Unidos, com assinatura no recebimento e a documentação oficial da LLC.",
      },
    ],
  },
  standard: {
    eyebrow: "O padrão Northcrest",
    titleBefore: "Procedência, ",
    titleEm: "no papel",
    titleAfter: ".",
    body: "Cada referência é inspecionada em mãos antes de ser oferecida, e cada aquisição é registrada por escrito pela Northcrest Trading LLC — para que a peça chegue com a sua documentação, e não apenas com uma descrição.",
    pillars: [
      {
        title: "Fatura oficial da LLC",
        body: "Uma fatura de venda numerada, em PDF, emitida pela Northcrest Trading LLC, com a referência, os acessórios, o cálculo dos impostos e o registro do pagamento.",
      },
      {
        title: "Notas de estado feitas em mãos",
        body: "Cada referência é fotografada e inspecionada em mãos, com notas de estado transparentes.",
      },
      {
        title: "Cartão de garantia e acessórios",
        body: "Um cartão de garantia datado e os acessórios completos acompanham a peça.",
      },
    ],
  },
  services: {
    eyebrow: "Serviços para clientes",
    title: "Comprar, vender, encontrar, consignar",
    buySell: {
      title: "Comprar e vender",
      body: "Pensando na próxima aquisição ou na venda de uma peça sua? Comece com uma conversa confidencial.",
      link: "Iniciar consulta",
    },
    sourcing: {
      title: "Busca sob encomenda",
      body: "Diga a referência que você procura. Conversamos sobre disponibilidade e opções de busca.",
      link: "Encontrar um relógio",
    },
    consignment: {
      title: "Consignação",
      body: "Um processo pessoal para proprietários que desejam apresentar um relógio à nossa rede de colecionadores.",
      link: "Falar sobre consignação",
    },
    care: {
      title: "Autenticidade e cuidado",
      body: "Condição, procedência e documentação são avaliadas e registradas para cada relógio.",
      link: "Tirar uma dúvida",
    },
  },
  viewing: {
    eyebrow: "Com hora marcada",
    titleBefore: "Agende uma ",
    titleEm: "apresentação privada",
    titleAfter: "",
    body: "Converse com o nosso concierge sobre uma peça da coleção, uma referência que você procura ou os detalhes de uma aquisição de alto valor.",
    contact: "Falar com o concierge",
    explore: "Conhecer a coleção",
  },
};
