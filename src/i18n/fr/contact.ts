import type { contact as En } from "../en/contact";

export const contact: typeof En = {
  eyebrow: "Concierge privé",
  title: "Nous contacter",
  intro:
    "Échangez directement avec {store} ({entity}) au sujet de la provenance, de la recherche de pièces sur demande, de la vérification d’un virement ou de l’expédition assurée aux États-Unis.",
  cards: {
    email: "E-mail",
    phone: "Téléphone",
    openWhatsapp: "Ouvrir la conversation WhatsApp",
    whatsappMessage:
      "Bonjour Northcrest Watches, je souhaiterais en savoir plus sur votre collection de montres de luxe.",
    whatsappMessageWatch:
      "Bonjour Northcrest Watches, je suis intéressé(e) par la {watch} (Réf. {reference}), proposée à {price} USD.",
    hoursTitle: "Horaires du concierge (EST)",
    hoursBody:
      "Les consultations privées et l’examen des commandes de grande valeur sont assurés directement depuis la Floride par {entity}.",
  },
  form: {
    heading: "Envoyer une demande privée",
    intro:
      "Une question sur l’état, la provenance, le virement bancaire ou l’expédition assurée aux États-Unis ? Écrivez directement à notre équipe.",
    defaultMessage: "Bonjour, je souhaiterais plus d’informations sur la {watch}.",
    defaultMessageWithRef:
      "Bonjour, je souhaiterais plus d’informations sur la {watch} (Réf. {reference}).",
    name: "Nom complet",
    namePlaceholder: "Marie Dupont",
    email: "Adresse e-mail",
    phone: "Téléphone / WhatsApp (facultatif)",
    message: "Message",
    messagePlaceholder: "Dites-nous quelle pièce vous intéresse...",
    send: "Envoyer la demande",
    sending: "Envoi en cours...",
    errorSend: "Impossible d’envoyer votre message. Veuillez réessayer.",
    errorConnection: "Erreur de connexion. Veuillez réessayer dans un instant.",
    sentTitle: "Demande reçue",
    sentBody:
      "Merci, {name}. L’équipe de concierge de Northcrest Watches a bien reçu votre message et vous répondra très prochainement.",
    type: "Type de demande",
    types: {
      general: "Demande générale",
      buy: "Acheter une montre",
      sell: "Vendre une montre",
      consignment: "Dépôt-vente",
      source: "Rechercher une montre",
    },
    sendAnother: "Envoyer un autre message",
  },
};
