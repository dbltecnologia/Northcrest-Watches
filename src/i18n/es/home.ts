import type { home as En } from "../en/home";

export const home: typeof En = {
  status: {
    available: "Disponible",
    reserved: "Reservado",
    sold: "Vendido",
  },
  hero: {
    eyebrow: "Pieza destacada",
    payment: "Transferencia bancaria · Envío asegurado en EE. UU. incluido",
    acquire: "Adquirir esta pieza",
    inquire: "Consultar disponibilidad",
    viewDossier: "Ver el dossier completo",
    scrollCue: "Desplácese para ver el conjunto y las especificaciones",
    emptyTitle: "Relojes de lujo seleccionados",
    emptyBody:
      "Estamos preparando nuevas piezas. Contacte a nuestro concierge para una búsqueda privada.",
  },
  showcase: {
    prev: "Ángulo anterior de la pieza destacada",
    next: "Siguiente ángulo de la pieza destacada",
    play: "Reproducir la secuencia de fotos",
    pause: "Pausar la secuencia de fotos",
    ref: "Ref. {reference}",
    cardDated: "Tarjeta fechada en {date}",
    slidesLabel: "Fotos de la pieza destacada",
    viewAngle: "Ver el ángulo {n}: {caption}",
  },
  ticker: {
    label: "Relojes de la colección",
    pause: "Pausar la cinta de relojes",
    resume: "Reanudar la cinta de relojes",
  },
  marquee: {
    label: "Manufacturas con las que trabajamos",
    sourcing: "Búsqueda privada · Florida",
    pause: "Pausar la cinta de manufacturas",
    resume: "Reanudar la cinta de manufacturas",
  },
  manifesto: {
    eyebrow: "La Maison Northcrest",
    text: "Algunos objetos marcan el tiempo. Unos pocos guardan recuerdos. Nosotros buscamos estos últimos — una referencia autenticada a la vez, inspeccionada en mano y confiada a coleccionistas que entienden la diferencia.",
    figures: [
      { value: "1 de 1", label: "Pieza única, reserva única", body: "Una referencia nunca se asigna dos veces." },
      { value: "48 h", label: "Plazo de reserva", body: "Su pieza queda reservada mientras se acredita la transferencia." },
      { value: "50 + DC", label: "Envío asegurado", body: "Entrega con firma del destinatario en todo EE. UU." },
      { value: "100%", label: "Inspección en mano", body: "Fotografiada y verificada antes de publicarse." },
    ],
  },
  editorial: {
    eyebrow: "Fotografiado en mano",
    title: "El conjunto completo de coleccionista, por dentro",
    prev: "Imagen anterior del lookbook",
    next: "Siguiente imagen del lookbook",
    carouselLabel: "Lookbook del conjunto de coleccionista",
    inspect: "Ver de cerca",
    detail: "Detalle {n}",
    subtitles: [
      "Caja de 40 mm en Oystersteel, bisel bidireccional Cerachrom en negro y azul y brazalete Jubilee de cinco eslabones.",
      "Tarjeta de garantía autenticada, con la fecha cotejada en mano antes de la asignación.",
      "Estuche de presentación completo, funda, libretos y etiqueta verde de cronómetro.",
      "Cada fotografía muestra exactamente el reloj y el conjunto completo en poder de Northcrest Trading LLC.",
    ],
    subtitleFallback: "Verificado individualmente en mano por Northcrest Trading LLC.",
  },
  spotlight: {
    eyebrow: "Dossier del reloj",
    pills: {
      box: "Estuche original",
      card: "Tarjeta ({date})",
      hangTag: "Etiqueta",
      verified: "Verificado en mano",
    },
    specs: {
      reference: "Referencia",
      case: "Caja",
      bezel: "Bisel",
      bracelet: "Brazalete",
      condition: "Estado",
      cardDate: "Fecha de la tarjeta",
      boxPapers: "Estuche y documentos",
    },
    buyNow: "Comprar ahora",
    fullListing: "Ficha completa y concierge",
  },
  collection: {
    eyebrow: "Inventario seleccionado",
    title: "La Colección",
    countOne: "{n} reloj",
    countOther: "{n} relojes",
    filterLabel: "Filtrar por disponibilidad",
    filterAll: "Todos",
    searchPlaceholder: "Buscar marca, modelo o ref...",
    searchLabel: "Buscar relojes por marca, modelo o referencia",
    clearSearch: "Borrar la búsqueda",
    emptyTitle: "No hay referencias que coincidan en el inventario",
    emptyBody:
      "Nuestro concierge en Florida puede conseguir modelos específicos directamente para coleccionistas en EE. UU.",
    resetFilters: "Restablecer filtros",
    requestSourcing: "Solicitar búsqueda privada",
    photosSoon: "Fotos próximamente",
    inspectPiece: "Ver la pieza",
    ref: "Ref. {reference}",
    card: "Tarjeta {date}",
    viewPiece: "Ver la pieza",
    sourcingEyebrow: "Búsqueda privada",
    sourcingTitle: "¿Busca una referencia específica?",
    sourcingBody:
      "Indíquenos el modelo, la esfera y el estado que busca. Nuestro concierge en Florida consigue piezas autenticadas, con conjunto completo, directamente para coleccionistas en EE. UU.",
  },
  process: {
    eyebrow: "Protocolo de atención personal",
    title: "Cómo funciona la adquisición privada",
    intro:
      "Pensado para transacciones de alta relojería de cinco cifras — la reserva inmediata en línea unida a una verificación personal, hecha por personas.",
    steps: [
      {
        title: "Reserva exclusiva",
        body: "Al confirmar el pedido, su referencia de pieza única queda reservada de inmediato y Northcrest Trading LLC emite una Pro Forma numerada.",
      },
      {
        title: "Verificación y pago",
        body: "Todo pedido de alto valor pasa por la revisión personal del concierge — por transferencia bancaria o tarjeta con autorización 3D Secure — antes de que el pago se complete.",
      },
      {
        title: "Envío asegurado en EE. UU.",
        body: "Una vez verificado, su reloj viaja con seguro total, en entrega exprés a todo Estados Unidos, con firma del destinatario y la documentación oficial de la LLC.",
      },
    ],
  },
  standard: {
    eyebrow: "El estándar Northcrest",
    titleBefore: "Procedencia, ",
    titleEm: "por escrito",
    titleAfter: ".",
    body: "Cada referencia se inspecciona en mano antes de ofrecerse, y cada adquisición queda registrada por escrito por Northcrest Trading LLC — para que la pieza llegue con su documentación, y no solo con una descripción.",
    pillars: [
      {
        title: "Factura oficial de la LLC",
        body: "Una factura de venta numerada, en PDF, emitida por Northcrest Trading LLC, con la referencia, los accesorios, el cálculo de impuestos y el registro del pago.",
      },
      {
        title: "Notas de estado hechas en mano",
        body: "Cada referencia se fotografía e inspecciona en mano, con notas de estado transparentes.",
      },
      {
        title: "Tarjeta de garantía y accesorios",
        body: "Una tarjeta de garantía fechada y los accesorios completos acompañan a la pieza.",
      },
    ],
  },
  services: {
    eyebrow: "Servicios para clientes",
    title: "Comprar, vender, buscar, consignar",
    buySell: {
      title: "Comprar y vender",
      body: "¿Piensa en su próxima adquisición o en vender una pieza suya? Comience con una conversación confidencial.",
      link: "Iniciar consulta",
    },
    sourcing: {
      title: "Búsqueda de relojes",
      body: "Díganos la referencia que busca. Hablaremos de disponibilidad y opciones de búsqueda.",
      link: "Buscar un reloj",
    },
    consignment: {
      title: "Consignación",
      body: "Un proceso personal para propietarios que desean presentar un reloj a nuestra red de coleccionistas.",
      link: "Hablar de consignación",
    },
    care: {
      title: "Autenticidad y cuidado",
      body: "El estado, la procedencia y la documentación se revisan y registran para cada reloj.",
      link: "Hacer una pregunta",
    },
  },
  viewing: {
    eyebrow: "Con cita previa",
    titleBefore: "Concierte una ",
    titleEm: "presentación privada",
    titleAfter: "",
    body: "Converse con nuestro concierge sobre una pieza de la colección, una referencia que busca o los detalles de una adquisición de alto valor.",
    contact: "Contactar al concierge",
    explore: "Explorar la colección",
  },
};
