import type { contact as En } from "../en/contact";

export const contact: typeof En = {
  eyebrow: "Concierge privado",
  title: "Contáctenos",
  intro:
    "Hable directamente con {store} ({entity}) sobre procedencia, búsqueda de piezas por encargo, verificación de transferencias bancarias o envío asegurado en EE. UU.",
  cards: {
    email: "Correo electrónico",
    phone: "Teléfono",
    openWhatsapp: "Abrir chat de WhatsApp",
    whatsappMessage:
      "Hola, Northcrest Watches. Quisiera conocer más sobre su colección de relojes de lujo.",
    whatsappMessageWatch:
      "Hola, Northcrest Watches. Me interesa el {watch} (Ref. {reference}), publicado en {price} USD.",
    hoursTitle: "Horario del concierge (EST)",
    hoursBody:
      "Las consultas privadas y la revisión de pedidos de alto valor se atienden directamente desde Florida por {entity}.",
  },
  form: {
    heading: "Envíe una consulta privada",
    intro:
      "¿Preguntas sobre estado, procedencia, transferencia bancaria o envío asegurado en EE. UU.? Escriba directamente a nuestro equipo.",
    defaultMessage: "Hola, quisiera más información sobre el {watch}.",
    defaultMessageWithRef: "Hola, quisiera más información sobre el {watch} (Ref. {reference}).",
    name: "Nombre completo",
    namePlaceholder: "María García",
    email: "Correo electrónico",
    phone: "Teléfono / WhatsApp (opcional)",
    message: "Mensaje",
    messagePlaceholder: "Cuéntenos qué pieza le interesa...",
    send: "Enviar consulta",
    sending: "Enviando...",
    errorSend: "No fue posible enviar su mensaje. Inténtelo de nuevo.",
    errorConnection: "Error de conexión. Inténtelo de nuevo en un momento.",
    sentTitle: "Consulta recibida",
    sentBody:
      "Gracias, {name}. El equipo de concierge de Northcrest Watches recibió su mensaje y le responderá en breve.",
    type: "Tipo de consulta",
    types: {
      general: "Consulta general",
      buy: "Comprar un reloj",
      sell: "Vender un reloj",
      consignment: "Consignación",
      source: "Buscar un reloj",
    },
    sendAnother: "Enviar otro mensaje",
  },
};
