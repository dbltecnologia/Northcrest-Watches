import type { checkout as En } from "../en/checkout";

export const checkout: typeof En = {
  meta: {
    title: "Pagamento sicuro | Northcrest Watches",
  },
  common: {
    totalUsd: "Totale in USD",
    returnToBoutique: "Torna alla boutique",
    contactConcierge: "Contatta il concierge",
  },
  page: {
    backToWatch: "Torna all’orologio",
    badgeLock: "Pezzo unico bloccato",
    badgeReview: "Verifica per importi elevati",
    badgeInvoice: "Fattura ufficiale della LLC",
    eyebrow: "Acquisizione privata",
    titleBefore: "Pagamento ",
    titleEm: "sicuro",
    titleAfter: "",
  },
  form: {
    eyebrow: "Prenotazione e pagamento per importi elevati",
    title: "Dati dell’acquirente e della spedizione",
    introStripe:
      "Con l’invio l’orologio viene riservato immediatamente e {entity} emette una Pro Forma. La carta viene soltanto autorizzata ora e l’addebito avviene solo dopo la nostra verifica per importi elevati.",
    introPreview:
      "Fase 1, anteprima e prenotazione con bonifico bancario: con l’invio l’orologio viene riservato immediatamente e viene generata una fattura ufficiale in PDF di {entity}. L’addebito reale su carta sarà attivato al termine dell’attivazione presso il gateway di pagamento statunitense e della revisione fiscale del commercialista (CPA) della Florida.",
    errorGeneric: "Non è stato possibile riservare questo orologio. Riprovi.",
    errorNetwork: "Errore di rete durante la creazione della prenotazione. Riprovi.",
    stepContact: "Contatti",
    fullName: "Nome e cognome legali",
    email: "E-mail",
    phone: "Telefono (USA / WhatsApp)",
    stepShipping: "Indirizzo di spedizione",
    street: "Indirizzo",
    city: "Città",
    state: "Stato",
    statePlaceholder: "Stato…",
    zip: "Codice postale (ZIP)",
    country: "Paese",
    resaleLabel: "N. di Resale Certificate (solo rivenditori)",
    resalePlaceholder: "Facoltativo",
    resaleHelp:
      "Gli acquisti per rivendita esenti da imposta vengono verificati prima della spedizione.",
    stepPayment: "Metodo di pagamento",
    notesLabel: "Note sull’ordine (facoltative)",
    notesPlaceholder: "Fascia di consegna preferita o istruzioni per il concierge...",
    submitting: "Prenotazione in corso...",
    submitWire: "Riserva l’orologio e genera la fattura",
    submitCard: "Riserva l’orologio e prosegui con la carta",
    submitPreview: "Completa l’anteprima del pagamento e genera la fattura",
  },
  payment: {
    cardLimitBefore: "Per acquisti superiori a ",
    cardLimitAfter:
      " accettiamo soltanto il bonifico bancario (Bank Wire Transfer), per la sua sicurezza e la nostra.",
    stripeTitle: "Carta di credito (autorizzazione e verifica per importi elevati)",
    stripeText:
      "La carta viene autorizzata dopo la prenotazione, con 3D Secure. L’addebito avviene solo quando il nostro team approva l’ordine.",
    previewTitle: "Carta di credito (anteprima / verifica per importi elevati)",
    previewText:
      "Simula il pagamento, riserva l’orologio e genera all’istante una fattura in PDF (0,00 $ addebitati ora).",
    wireTitle: "Bonifico bancario (ACH / Wire Transfer)",
    wireText:
      "Il pezzo resta riservato in esclusiva per 48 ore, il tempo necessario a Northcrest Trading LLC per verificare il bonifico. Pro Forma numerata in PDF emessa immediatamente.",
  },
  summary: {
    ariaLabel: "Riepilogo dell’ordine",
    eyebrow: "Riepilogo dell’ordine",
    photoSoon: "Foto in arrivo",
    reference: "Ref. {reference}",
    subtotal: "Subtotale dell’orologio",
    shipping: "Spedizione assicurata",
    complimentary: "In omaggio",
    salesTax: "Imposta sulle vendite (Sales Tax) ({rate}%)",
    taxPending: "Indichi lo Stato di spedizione per calcolarla",
    lockNote:
      "La disponibilità viene bloccata automaticamente all’invio, così questo pezzo non può essere venduto due volte.",
  },
  confirmation: {
    eyebrow: "Pezzo riservato · Fattura pronta",
    orderTitle: "Ordine {number}",
    copy: "Copia",
    copied: "Copiato",
    thanksBefore: "Grazie, ",
    thanksAfterName: ". L’orologio ",
    thanksAfterWatch: " (Ref. {reference}) è stato ",
    thanksStrong: "riservato nel nostro inventario",
    thanksAfter:
      ", così non potrà essere venduto due volte mentre il suo ordine di importo elevato viene verificato.",
    status: "Stato",
    statusCardAuthorized: "Carta autorizzata · In verifica",
    statusAwaitingCard: "In attesa dell’autorizzazione della carta",
    statusPreview: "In verifica per importi elevati (anteprima)",
    statusAwaitingWire: "In attesa del bonifico bancario",
    reservedUntil: "Riservato fino al",
    paymentMethod: "Metodo di pagamento",
    methodWire: "Bonifico bancario (ACH / Wire Transfer)",
    methodStripe: "Carta di credito (autorizzata, non ancora addebitata)",
    methodPreview: "Carta di credito (anteprima — 0,00 $ incassati)",
    issuedBy: "Emessa da",
    cardAuthorizedNote:
      "La sua carta è stata autorizzata. L’importo è bloccato e sarà addebitato solo dopo la nostra verifica per importi elevati; riceverà la fattura ufficiale via e-mail.",
    downloadInvoice: "Scarica la fattura (PDF)",
    downloadProForma: "Scarica la Pro Forma (PDF)",
  },
  bankReturn: {
    processingTitle: "Autorizzazione in corso",
    authorizedTitle: "Carta autorizzata",
    processingText:
      "La sua banca sta ancora confermando l’autorizzazione 3D Secure. Le scriveremo via e-mail non appena la verifica sarà completata e il suo ordine passerà alla verifica per importi elevati.",
    authorizedText:
      "Grazie. La sua banca ha confermato l’autorizzazione. L’importo è bloccato e sarà addebitato solo dopo la nostra verifica per importi elevati. La conferma dell’ordine è stata inviata via e-mail.",
    failedEyebrow: "Verifica 3D Secure non riuscita",
    failedTitle: "Autorizzazione della carta non completata",
    failedText:
      "La sua banca non ha completato l’autorizzazione della carta e non è stato incassato alcun pagamento. Poiché questa referenza è stata riservata temporaneamente durante il pagamento, contatti il nostro concierge per riprovare o per passare al bonifico bancario (Bank Wire Transfer).",
  },
  unavailable: {
    eyebrow: "Non disponibile per l’acquisto online",
    titleReserved: "{name} è riservato",
    titleSold: "{name} è stato venduto",
    text: "Questo pezzo non è più disponibile per l’acquisto online. Contatti il nostro concierge per essere avvisato se tornerà disponibile o per cercare una referenza simile.",
    backToCollection: "Torna alla collezione",
  },
  card: {
    loadError:
      "Non è stato possibile caricare il modulo sicuro della carta. Aggiorni la pagina o ci contatti.",
    declined: "Non è stato possibile autorizzare la sua carta.",
    declinedTryOther:
      "Non è stato possibile autorizzare la sua carta. Provi con un’altra carta o con un bonifico bancario.",
    eyebrow: "Autorizzazione della carta",
    introBefore: "La sua carta viene autorizzata ora, ma ",
    introStrong: "non viene addebitata",
    introAfter:
      " finché il nostro team non completa la verifica per importi elevati. La sua banca potrebbe chiederle una conferma (3D Secure).",
    authorizing: "Autorizzazione in corso...",
    authorize: "Autorizza la carta",
  },
};
