import type { watch as En } from "../en/watch";

export const watch: typeof En = {
  meta: {
    notFoundTitle: "Reloj no encontrado | Northcrest Watches",
    description:
      "{name}, Ref. {reference} — {price} USD. {availability}. {condition}. {accessories}. Entrega asegurada en EE. UU. por Northcrest Trading LLC.",
  },
  status: {
    available: "Disponible",
    reserved: "Reservado",
    sold: "Vendido",
    currentlyReserved: "Reservado por ahora",
  },
  ref: "Ref. {reference}",
  breadcrumb: {
    label: "Ruta de navegación",
    home: "Inicio",
    collection: "Colección",
  },
  priceNote:
    "Se prefiere transferencia bancaria (Wire / ACH) · La autorización con tarjeta está sujeta a la revisión del concierge para montos altos",
  included: {
    title: "Qué incluye esta pieza",
    box: "Caja original",
    card: "Tarjeta ({date})",
    hangTag: "Etiqueta original",
    verified: "Verificado en mano",
  },
  actions: {
    buyNow: "Comprar",
    inquireViewing: "Consultar / Ver la pieza",
    inquire: "Consultar",
    whatsapp: "Hablar con el concierge por WhatsApp",
    whatsappMessage:
      "Hola, Northcrest Watches. Me interesa el {watch} (Ref. {reference}), publicado en {price} USD.",
  },
  trust: {
    authenticTitle: "100% auténtico",
    authenticNote: "Inspeccionado en mano",
    insuredTitle: "Asegurado en EE. UU.",
    insuredNote: "Entrega con firma",
    invoiceTitle: "Factura de la LLC",
    invoiceNote: "Pieza única reservada",
  },
  specs: {
    title: "Especificaciones de la pieza",
    brand: "Marca",
    model: "Modelo",
    reference: "Referencia",
    condition: "Estado",
    case: "Caja del reloj",
    bezel: "Bisel",
    bracelet: "Brazalete",
    cardDate: "Fecha de la tarjeta",
    accessories: "Estuche y documentos",
  },
  provenance: {
    eyebrow: "Procedencia documentada",
    cardAlt: "{title} con su tarjeta de garantía fechada",
    cardStamp: "Tarjeta · {date}",
    caption: "Tarjeta de garantía fechada",
  },
  details: {
    conditionTitle: "Procedencia e informe de estado",
    conditionBody:
      "Estado de la pieza: {condition}. Incluye: {accessories} (tarjeta fechada en {date}). Cada reloj es verificado en mano, uno por uno, por {entity} antes de publicarse, y se asigna siempre como pieza única.",
    paymentTitle: "Transferencia bancaria y revisión de tarjetas de alto valor",
    paymentBody:
      "Al completar el checkout, la Ref. {reference} queda reservada de inmediato y se emite una Pro Forma numerada de {entity}. Las transferencias se confirman antes del envío asegurado; las autorizaciones con tarjeta elegibles pasan por 3-D Secure y solo se capturan tras la revisión del concierge.",
    shippingTitle: "Envío asegurado en EE. UU. y documentación",
    shippingBody:
      "Todas las adquisiciones en EE. UU. viajan con seguro total y requieren la firma de un adulto en la entrega. Los pedidos pagados reciben la Sales Invoice oficial en PDF de {entity}, junto con el número de seguimiento que envía nuestro concierge en Florida.",
  },
  gallery: {
    emptyTitle: "Fotos próximamente",
    emptyBody: "Contacte a nuestro concierge para una visita privada o fotografías de estudio.",
    enlarge: "Ampliar foto: {caption}",
    fullInspect: "Ver en detalle",
    loupe: "Lupa {state}",
    loupeOff: "apagada",
    previous: "Foto anterior",
    next: "Foto siguiente",
    thumbnails: "Galería de la pieza",
    show: "Mostrar {caption}",
    photoN: "foto {n}",
    dialog: "{title} — foto {n} de {total}",
    resetZoom: "Volver al tamaño normal",
    zoomIn: "Ampliar 2x",
    closeZoom: "Cerrar ampliación",
    viewPhoto: "Ver foto {n}",
  },
  quick: {
    copyRef: "Copiar ref.",
    refCopied: "Ref. copiada",
    share: "Compartir",
    linkCopied: "Enlace copiado",
  },
};
