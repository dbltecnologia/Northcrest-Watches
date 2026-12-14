import type { checkout as En } from "../en/checkout";

export const checkout: typeof En = {
  meta: {
    title: "Paiement sécurisé | Northcrest Watches",
  },
  common: {
    totalUsd: "Total en USD",
    returnToBoutique: "Retour à la boutique",
    contactConcierge: "Contacter le concierge",
  },
  page: {
    backToWatch: "Retour à la montre",
    badgeLock: "Pièce unique bloquée",
    badgeReview: "Vérification haute valeur",
    badgeInvoice: "Facture officielle de la LLC",
    eyebrow: "Acquisition privée",
    titleBefore: "Paiement ",
    titleEm: "sécurisé",
    titleAfter: "",
  },
  form: {
    eyebrow: "Réservation et paiement haute valeur",
    title: "Coordonnées de l’acheteur et livraison",
    introStripe:
      "En validant, vous réservez immédiatement cette montre et {entity} émet une Pro Forma. La carte est seulement autorisée à ce stade ; elle n’est débitée qu’après notre vérification haute valeur.",
    introPreview:
      "Phase 1, aperçu et réservation par virement bancaire : en validant, vous réservez immédiatement cette montre et une facture officielle en PDF est générée par {entity}. L’encaissement réel par carte sera activé une fois finalisés l’ouverture du compte auprès du prestataire de paiement américain et l’examen fiscal de l’expert-comptable (CPA) de Floride.",
    errorGeneric: "Impossible de réserver cette montre. Veuillez réessayer.",
    errorNetwork:
      "Erreur de connexion lors de la création de votre réservation. Veuillez réessayer.",
    stepContact: "Coordonnées",
    fullName: "Nom légal complet",
    email: "E-mail",
    phone: "Téléphone (États-Unis / WhatsApp)",
    stepShipping: "Adresse de livraison",
    street: "Adresse",
    city: "Ville",
    state: "État",
    statePlaceholder: "État…",
    zip: "Code postal (ZIP)",
    country: "Pays",
    resaleLabel: "N° de Resale Certificate (revendeurs uniquement)",
    resalePlaceholder: "Facultatif",
    resaleHelp:
      "Les achats pour revente exonérés de taxe sont vérifiés avant l’expédition.",
    stepPayment: "Mode de paiement",
    notesLabel: "Remarques sur la commande (facultatif)",
    notesPlaceholder: "Créneau de livraison souhaité ou instructions pour le concierge...",
    submitting: "Réservation en cours...",
    submitWire: "Réserver la montre et générer la facture",
    submitCard: "Réserver la montre et passer à la carte",
    submitPreview: "Finaliser l’aperçu du paiement et générer la facture",
  },
  payment: {
    cardLimitBefore: "Pour les achats supérieurs à ",
    cardLimitAfter:
      ", nous acceptons uniquement le virement bancaire (Bank Wire Transfer), pour votre sécurité comme pour la nôtre.",
    stripeTitle: "Carte de crédit (autorisation et vérification haute valeur)",
    stripeText:
      "Votre carte est autorisée après la réservation, avec 3D Secure. Elle n’est débitée qu’une fois la commande approuvée par notre équipe.",
    previewTitle: "Carte de crédit (aperçu / vérification haute valeur)",
    previewText:
      "Simule le paiement, réserve la montre et génère instantanément une facture en PDF (0,00 $ débité à ce stade).",
    wireTitle: "Virement bancaire (ACH / Wire Transfer)",
    wireText:
      "La pièce vous est réservée en exclusivité pendant 48 heures, le temps que Northcrest Trading LLC vérifie le virement. Pro Forma numérotée en PDF émise immédiatement.",
  },
  summary: {
    ariaLabel: "Récapitulatif de la commande",
    eyebrow: "Récapitulatif de la commande",
    photoSoon: "Photo à venir",
    reference: "Réf. {reference}",
    subtotal: "Sous-total de la montre",
    shipping: "Expédition assurée",
    complimentary: "Offerte",
    salesTax: "Taxe de vente (Sales Tax) ({rate} %)",
    taxPending: "Indiquez l’État de livraison pour la calculer",
    lockNote:
      "Le stock est automatiquement bloqué dès la validation, afin que cette pièce ne puisse pas être vendue deux fois.",
  },
  confirmation: {
    eyebrow: "Pièce réservée · Facture prête",
    orderTitle: "Commande {number}",
    copy: "Copier",
    copied: "Copié",
    thanksBefore: "Merci, ",
    thanksAfterName: ". La montre ",
    thanksAfterWatch: " (Réf. {reference}) a été ",
    thanksStrong: "réservée dans notre stock",
    thanksAfter:
      ", afin qu’elle ne puisse pas être vendue deux fois pendant la vérification de votre commande haute valeur.",
    status: "Statut",
    statusCardAuthorized: "Carte autorisée · En cours de vérification",
    statusAwaitingCard: "En attente de l’autorisation de la carte",
    statusPreview: "En vérification haute valeur (aperçu)",
    statusAwaitingWire: "En attente du virement bancaire",
    reservedUntil: "Réservée jusqu’au",
    paymentMethod: "Mode de paiement",
    methodWire: "Virement bancaire (ACH / Wire Transfer)",
    methodStripe: "Carte de crédit (autorisée, pas encore débitée)",
    methodPreview: "Carte de crédit (aperçu — 0,00 $ encaissé)",
    issuedBy: "Émise par",
    cardAuthorizedNote:
      "Votre carte a été autorisée. Le montant est bloqué et ne sera débité qu’après notre vérification haute valeur ; vous recevrez votre facture officielle par e-mail.",
    downloadInvoice: "Télécharger la facture (PDF)",
    downloadProForma: "Télécharger la Pro Forma (PDF)",
  },
  bankReturn: {
    processingTitle: "Autorisation en cours",
    authorizedTitle: "Carte autorisée",
    processingText:
      "Votre banque confirme encore l’autorisation 3D Secure. Nous vous écrirons par e-mail dès que la vérification sera terminée et que votre commande passera en vérification haute valeur.",
    authorizedText:
      "Merci. Votre banque a confirmé l’autorisation. Le montant est bloqué et ne sera débité qu’après notre vérification haute valeur. La confirmation de votre commande vous a été envoyée par e-mail.",
    failedEyebrow: "Échec de la vérification 3D Secure",
    failedTitle: "Autorisation de la carte non aboutie",
    failedText:
      "Votre banque n’a pas finalisé l’autorisation de la carte et aucun paiement n’a été encaissé. Cette référence ayant été réservée temporairement pendant le paiement, veuillez contacter notre concierge pour réessayer ou passer votre commande en virement bancaire (Bank Wire Transfer).",
  },
  unavailable: {
    eyebrow: "Indisponible à l’achat en ligne",
    titleReserved: "{name} est réservée",
    titleSold: "{name} est vendue",
    text: "Cette pièce n’est plus ouverte à l’achat en ligne. Contactez notre concierge pour être prévenu si elle redevient disponible ou pour que nous recherchions une référence similaire.",
    backToCollection: "Retour à la collection",
  },
  card: {
    loadError:
      "Le formulaire de carte sécurisé n’a pas pu être chargé. Actualisez la page ou contactez-nous.",
    declined: "Votre carte n’a pas pu être autorisée.",
    declinedTryOther:
      "Votre carte n’a pas pu être autorisée. Essayez une autre carte ou un virement bancaire.",
    eyebrow: "Autorisation de la carte",
    introBefore: "Votre carte est autorisée maintenant, mais ",
    introStrong: "n’est pas débitée",
    introAfter:
      " tant que notre équipe n’a pas terminé la vérification haute valeur. Votre banque peut vous demander une confirmation (3D Secure).",
    authorizing: "Autorisation en cours...",
    authorize: "Autoriser la carte",
  },
};
