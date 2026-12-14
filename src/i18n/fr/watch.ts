import type { watch as En } from "../en/watch";

export const watch: typeof En = {
  meta: {
    notFoundTitle: "Montre introuvable | Northcrest Watches",
    description:
      "{name}, Réf. {reference} — {price} USD. {availability}. {condition}. {accessories}. Livraison assurée aux États-Unis par Northcrest Trading LLC.",
  },
  status: {
    available: "Disponible",
    reserved: "Réservée",
    sold: "Vendue",
    currentlyReserved: "Actuellement réservée",
  },
  ref: "Réf. {reference}",
  breadcrumb: {
    label: "Fil d’Ariane",
    home: "Accueil",
    collection: "Collection",
  },
  priceNote:
    "Virement bancaire (Wire / ACH) de préférence · Autorisation par carte soumise à l’examen du concierge pour les montants élevés",
  included: {
    title: "Ce qui accompagne cette pièce",
    box: "Écrin d’origine",
    card: "Carte ({date})",
    hangTag: "Étiquette d’origine",
    verified: "Vérifiée en main",
  },
  actions: {
    buyNow: "Acheter",
    inquireViewing: "Se renseigner / Voir la pièce",
    inquire: "Se renseigner",
    whatsapp: "Écrire au concierge sur WhatsApp",
    whatsappMessage:
      "Bonjour Northcrest Watches, je suis intéressé(e) par la {watch} (Réf. {reference}), proposée à {price} USD.",
  },
  trust: {
    authenticTitle: "100 % authentique",
    authenticNote: "Inspectée en main",
    insuredTitle: "Assurée aux É.-U.",
    insuredNote: "Remise contre signature",
    invoiceTitle: "Facture de la LLC",
    invoiceNote: "Pièce unique réservée",
  },
  specs: {
    title: "Caractéristiques de la pièce",
    brand: "Marque",
    model: "Modèle",
    reference: "Référence",
    condition: "État",
    case: "Boîtier",
    bezel: "Lunette",
    bracelet: "Bracelet",
    cardDate: "Date de la carte",
    accessories: "Écrin et documents",
  },
  provenance: {
    eyebrow: "Provenance documentée",
    cardAlt: "{title} avec sa carte de garantie datée",
    cardStamp: "Carte · {date}",
    caption: "Carte de garantie datée",
  },
  details: {
    conditionTitle: "Provenance et rapport d’état",
    conditionBody:
      "État de la pièce : {condition}. Elle est accompagnée de : {accessories} (carte datée de {date}). Chaque montre est vérifiée en main, une à une, par {entity} avant sa mise en vente, et toujours attribuée en pièce unique.",
    paymentTitle: "Virement bancaire et examen des cartes pour montants élevés",
    paymentBody:
      "La validation de la commande réserve immédiatement la Réf. {reference} et génère une Pro Forma numérotée émise par {entity}. Les virements sont confirmés avant l’expédition assurée ; les autorisations par carte éligibles passent par 3-D Secure et ne sont débitées qu’après examen du concierge.",
    shippingTitle: "Expédition assurée aux États-Unis et documents",
    shippingBody:
      "Toutes les acquisitions aux États-Unis sont expédiées entièrement assurées, avec signature d’un adulte à la livraison. Les commandes réglées reçoivent la Sales Invoice officielle en PDF de {entity}, ainsi que le numéro de suivi transmis par notre concierge en Floride.",
  },
  gallery: {
    emptyTitle: "Photos à venir",
    emptyBody: "Contactez notre concierge pour une présentation privée ou des photos de studio.",
    enlarge: "Agrandir la photo : {caption}",
    fullInspect: "Voir en détail",
    loupe: "Loupe {state}",
    loupeOff: "désactivée",
    previous: "Photo précédente",
    next: "Photo suivante",
    thumbnails: "Galerie de la pièce",
    show: "Afficher {caption}",
    photoN: "photo {n}",
    dialog: "{title} — photo {n} sur {total}",
    resetZoom: "Revenir à la taille normale",
    zoomIn: "Agrandir 2x",
    closeZoom: "Fermer l’agrandissement",
    viewPhoto: "Voir la photo {n}",
  },
  quick: {
    copyRef: "Copier la réf.",
    refCopied: "Réf. copiée",
    share: "Partager",
    linkCopied: "Lien copié",
  },
};
