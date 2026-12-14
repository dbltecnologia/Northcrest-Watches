import type { contact as En } from "../en/contact";

export const contact: typeof En = {
  eyebrow: "Concierge privato",
  title: "Contatti",
  intro:
    "Si rivolga direttamente a {store} ({entity}) per provenienza, ricerca di esemplari su richiesta, verifica dei bonifici o spedizione assicurata negli Stati Uniti.",
  cards: {
    email: "E-mail",
    phone: "Telefono",
    openWhatsapp: "Apri la chat WhatsApp",
    whatsappMessage:
      "Buongiorno Northcrest Watches, vorrei maggiori informazioni sulla vostra collezione di orologi di lusso.",
    whatsappMessageWatch:
      "Buongiorno Northcrest Watches, sono interessato/a al {watch} (Ref. {reference}), proposto a {price} USD.",
    hoursTitle: "Orari del concierge (EST)",
    hoursBody:
      "Le consulenze private e la verifica degli ordini di alto valore sono seguite direttamente dalla Florida da {entity}.",
  },
  form: {
    heading: "Invii una richiesta riservata",
    intro:
      "Domande su condizioni, provenienza, bonifico bancario o spedizione assicurata negli Stati Uniti? Scriva direttamente al nostro team.",
    defaultMessage: "Buongiorno, vorrei maggiori informazioni sul {watch}.",
    defaultMessageWithRef: "Buongiorno, vorrei maggiori informazioni sul {watch} (Ref. {reference}).",
    name: "Nome e cognome",
    namePlaceholder: "Mario Rossi",
    email: "Indirizzo e-mail",
    phone: "Telefono / WhatsApp (facoltativo)",
    message: "Messaggio",
    messagePlaceholder: "Ci dica quale esemplare Le interessa...",
    send: "Invia la richiesta",
    sending: "Invio in corso...",
    errorSend: "Non è stato possibile inviare il messaggio. Riprovi.",
    errorConnection: "Errore di connessione. Riprovi tra un momento.",
    sentTitle: "Richiesta ricevuta",
    sentBody:
      "Grazie, {name}. Il team concierge di Northcrest Watches ha ricevuto il Suo messaggio e Le risponderà a breve.",
    type: "Tipo di richiesta",
    types: {
      general: "Richiesta generale",
      buy: "Acquistare un orologio",
      sell: "Vendere un orologio",
      consignment: "Conto vendita",
      source: "Cercare un orologio",
    },
    sendAnother: "Invia un altro messaggio",
  },
};
