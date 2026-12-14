import type { watch as En } from "../en/watch";

export const watch: typeof En = {
  meta: {
    notFoundTitle: "Orologio non trovato | Northcrest Watches",
    description:
      "{name}, Ref. {reference} — {price} USD. {availability}. {condition}. {accessories}. Consegna assicurata negli Stati Uniti a cura di Northcrest Trading LLC.",
  },
  status: {
    available: "Disponibile",
    reserved: "Riservato",
    sold: "Venduto",
    currentlyReserved: "Attualmente riservato",
  },
  ref: "Ref. {reference}",
  breadcrumb: {
    label: "Percorso di navigazione",
    home: "Home",
    collection: "Collezione",
  },
  priceNote:
    "Bonifico bancario (Wire / ACH) preferito · Autorizzazione su carta soggetta alla verifica del concierge per importi elevati",
  included: {
    title: "Cosa accompagna questo esemplare",
    box: "Scatola originale",
    card: "Garanzia ({date})",
    hangTag: "Cartellino originale",
    verified: "Verificato di persona",
  },
  actions: {
    buyNow: "Acquista",
    inquireViewing: "Informazioni / Visione",
    inquire: "Informazioni",
    whatsapp: "Scrivi al concierge su WhatsApp",
    whatsappMessage:
      "Buongiorno Northcrest Watches, sono interessato/a al {watch} (Ref. {reference}), proposto a {price} USD.",
  },
  trust: {
    authenticTitle: "100% autentico",
    authenticNote: "Ispezionato di persona",
    insuredTitle: "Assicurato negli USA",
    insuredNote: "Consegna con firma",
    invoiceTitle: "Fattura della LLC",
    invoiceNote: "Pezzo unico riservato",
  },
  specs: {
    title: "Caratteristiche dell’esemplare",
    brand: "Marca",
    model: "Modello",
    reference: "Referenza",
    condition: "Condizioni",
    case: "Cassa",
    bezel: "Lunetta",
    bracelet: "Bracciale",
    cardDate: "Data della garanzia",
    accessories: "Scatola e documenti",
  },
  provenance: {
    eyebrow: "Provenienza documentata",
    cardAlt: "{title} con la garanzia datata",
    cardStamp: "Garanzia · {date}",
    caption: "Garanzia datata",
  },
  details: {
    conditionTitle: "Provenienza e rapporto sulle condizioni",
    conditionBody:
      "Condizioni dell’esemplare: {condition}. Corredo: {accessories} (garanzia datata {date}). Ogni orologio viene verificato di persona, uno per uno, da {entity} prima di essere messo in vendita ed è sempre assegnato come pezzo unico.",
    paymentTitle: "Bonifico bancario e verifica delle carte per importi elevati",
    paymentBody:
      "Completando il checkout, la Ref. {reference} viene riservata all’istante ed è emessa una Pro Forma numerata da {entity}. I bonifici vengono confermati prima della spedizione assicurata; le autorizzazioni su carta idonee passano da 3-D Secure e sono addebitate solo dopo la verifica del concierge.",
    shippingTitle: "Spedizione assicurata negli USA e documentazione",
    shippingBody:
      "Tutte le acquisizioni negli Stati Uniti viaggiano con assicurazione completa e richiedono la firma di un adulto alla consegna. Gli ordini saldati ricevono la Sales Invoice ufficiale in PDF di {entity}, insieme al numero di tracciamento inviato dal nostro concierge in Florida.",
  },
  gallery: {
    emptyTitle: "Foto in arrivo",
    emptyBody: "Contatti il nostro concierge per una visione privata o per fotografie in studio.",
    enlarge: "Ingrandisci la foto: {caption}",
    fullInspect: "Vedi in dettaglio",
    loupe: "Lente {state}",
    loupeOff: "spenta",
    previous: "Foto precedente",
    next: "Foto successiva",
    thumbnails: "Galleria dell’esemplare",
    show: "Mostra {caption}",
    photoN: "foto {n}",
    dialog: "{title} — foto {n} di {total}",
    resetZoom: "Torna alla dimensione normale",
    zoomIn: "Ingrandisci 2x",
    closeZoom: "Chiudi l’ingrandimento",
    viewPhoto: "Vedi la foto {n}",
  },
  quick: {
    copyRef: "Copia ref.",
    refCopied: "Ref. copiata",
    share: "Condividi",
    linkCopied: "Link copiato",
  },
};
