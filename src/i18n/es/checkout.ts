import type { checkout as En } from "../en/checkout";

export const checkout: typeof En = {
  meta: {
    title: "Pago seguro | Northcrest Watches",
  },
  common: {
    totalUsd: "Total en USD",
    returnToBoutique: "Volver a la boutique",
    contactConcierge: "Contactar al concierge",
  },
  page: {
    backToWatch: "Volver al reloj",
    badgeLock: "Pieza única bloqueada",
    badgeReview: "Revisión de alto valor",
    badgeInvoice: "Factura oficial de la LLC",
    eyebrow: "Adquisición privada",
    titleBefore: "Pago ",
    titleEm: "seguro",
    titleAfter: "",
  },
  form: {
    eyebrow: "Reserva y pago de alto valor",
    title: "Datos del comprador y del envío",
    introStripe:
      "Al enviar, el reloj queda reservado de inmediato y {entity} emite una Pro Forma. La tarjeta solo se autoriza ahora y el cargo se realiza después de nuestra revisión de alto valor.",
    introPreview:
      "Fase 1, vista previa y reserva por transferencia bancaria: al enviar, el reloj queda reservado de inmediato y se genera una factura oficial en PDF de {entity}. El cobro real con tarjeta se activará cuando concluyan el alta en la pasarela de pagos de EE. UU. y la revisión fiscal del contador (CPA) de Florida.",
    errorGeneric: "No fue posible reservar este reloj. Inténtelo de nuevo.",
    errorNetwork: "Error de conexión al crear su reserva. Inténtelo de nuevo.",
    stepContact: "Contacto",
    fullName: "Nombre legal completo",
    email: "Correo electrónico",
    phone: "Teléfono (EE. UU. / WhatsApp)",
    stepShipping: "Dirección de envío",
    street: "Dirección",
    city: "Ciudad",
    state: "Estado",
    statePlaceholder: "Estado…",
    zip: "Código postal (ZIP)",
    country: "País",
    resaleLabel: "N.º de Resale Certificate (solo distribuidores)",
    resalePlaceholder: "Opcional",
    resaleHelp:
      "Las compras para reventa exentas de impuestos se verifican antes del envío.",
    stepPayment: "Forma de pago",
    notesLabel: "Notas del pedido (opcional)",
    notesPlaceholder: "Horario de entrega preferido o instrucciones para el concierge...",
    submitting: "Reservando el reloj...",
    submitWire: "Reservar el reloj y generar la factura",
    submitCard: "Reservar el reloj y continuar con la tarjeta",
    submitPreview: "Completar la vista previa del pago y generar la factura",
  },
  payment: {
    cardLimitBefore: "Para compras superiores a ",
    cardLimitAfter:
      ", solo aceptamos transferencia bancaria (Bank Wire Transfer), por su seguridad y la nuestra.",
    stripeTitle: "Tarjeta de crédito (autorización y revisión de alto valor)",
    stripeText:
      "Su tarjeta se autoriza después de la reserva, con 3D Secure. El cargo solo se realiza cuando nuestro equipo aprueba el pedido.",
    previewTitle: "Tarjeta de crédito (vista previa / revisión de alto valor)",
    previewText:
      "Simula el pago, reserva el reloj y genera al instante una factura en PDF (USD 0.00 cobrados ahora).",
    wireTitle: "Transferencia bancaria (ACH / Wire Transfer)",
    wireText:
      "La pieza queda reservada en exclusiva durante 48 horas mientras Northcrest Trading LLC verifica la transferencia. Pro Forma numerada en PDF emitida de inmediato.",
  },
  summary: {
    ariaLabel: "Resumen del pedido",
    eyebrow: "Resumen del pedido",
    photoSoon: "Foto próximamente",
    reference: "Ref. {reference}",
    subtotal: "Subtotal del reloj",
    shipping: "Envío asegurado",
    complimentary: "De cortesía",
    salesTax: "Impuesto sobre las ventas (Sales Tax) ({rate}%)",
    taxPending: "Indique el estado de envío para calcularlo",
    lockNote:
      "El inventario se bloquea automáticamente al enviar, para que esta pieza no pueda venderse dos veces.",
  },
  confirmation: {
    eyebrow: "Pieza reservada · Factura lista",
    orderTitle: "Pedido {number}",
    copy: "Copiar",
    copied: "Copiado",
    thanksBefore: "Gracias, ",
    thanksAfterName: ". El reloj ",
    thanksAfterWatch: " (Ref. {reference}) ha quedado ",
    thanksStrong: "reservado en nuestro inventario",
    thanksAfter:
      ", para que no pueda venderse dos veces mientras se revisa su pedido de alto valor.",
    status: "Estado del pedido",
    statusCardAuthorized: "Tarjeta autorizada · En revisión",
    statusAwaitingCard: "En espera de la autorización de la tarjeta",
    statusPreview: "En revisión de alto valor (vista previa)",
    statusAwaitingWire: "En espera de la transferencia bancaria",
    reservedUntil: "Reservado hasta",
    paymentMethod: "Forma de pago",
    methodWire: "Transferencia bancaria (ACH / Wire Transfer)",
    methodStripe: "Tarjeta de crédito (autorizada, aún sin cargo)",
    methodPreview: "Tarjeta de crédito (vista previa — USD 0.00 cobrados)",
    issuedBy: "Emitido por",
    cardAuthorizedNote:
      "Su tarjeta ha sido autorizada. El importe queda retenido y solo se cobrará después de nuestra revisión de alto valor; recibirá la factura oficial por correo electrónico.",
    downloadInvoice: "Descargar la factura (PDF)",
    downloadProForma: "Descargar la Pro Forma (PDF)",
  },
  bankReturn: {
    processingTitle: "Autorización en proceso",
    authorizedTitle: "Tarjeta autorizada",
    processingText:
      "Su banco aún está confirmando la autorización 3D Secure. Le escribiremos por correo en cuanto termine la verificación y su pedido pase a la revisión de alto valor.",
    authorizedText:
      "Gracias. Su banco confirmó la autorización. El importe queda retenido y solo se cobrará después de nuestra revisión de alto valor. La confirmación del pedido fue enviada por correo electrónico.",
    failedEyebrow: "Verificación 3D Secure no completada",
    failedTitle: "Autorización de la tarjeta no completada",
    failedText:
      "Su banco no completó la autorización de la tarjeta y no se realizó ningún cobro. Como esta referencia quedó reservada temporalmente durante el pago, contacte a nuestro concierge para intentarlo de nuevo o cambiar su pedido a transferencia bancaria (Bank Wire Transfer).",
  },
  unavailable: {
    eyebrow: "No disponible para la compra",
    titleReserved: "{name} está reservado",
    titleSold: "{name} ya fue vendido",
    text: "Esta pieza ya no está abierta a la compra en línea. Contacte a nuestro concierge para recibir un aviso si vuelve a estar disponible o para que localicemos una referencia similar.",
    backToCollection: "Volver a la colección",
  },
  card: {
    loadError:
      "No se pudo cargar el formulario seguro de la tarjeta. Actualice la página o contáctenos.",
    declined: "No fue posible autorizar su tarjeta.",
    declinedTryOther:
      "No fue posible autorizar su tarjeta. Pruebe con otra tarjeta o con una transferencia bancaria.",
    eyebrow: "Autorización de la tarjeta",
    introBefore: "Su tarjeta se autoriza ahora, pero ",
    introStrong: "no se cobra",
    introAfter:
      " hasta que nuestro equipo complete la revisión de alto valor. Su banco puede pedirle una confirmación (3D Secure).",
    authorizing: "Autorizando...",
    authorize: "Autorizar la tarjeta",
  },
};
