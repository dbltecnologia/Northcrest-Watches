import type { home as En } from "../en/home";

export const home: typeof En = {
  status: {
    available: "Disponible",
    reserved: "Réservée",
    sold: "Vendue",
  },
  hero: {
    eyebrow: "Pièce à l’honneur",
    payment: "Virement bancaire · Livraison assurée aux États-Unis incluse",
    acquire: "Acquérir cette pièce",
    inquire: "S’informer de la disponibilité",
    viewDossier: "Voir le dossier complet",
    scrollCue: "Faites défiler pour découvrir le coffret et les caractéristiques",
    emptyTitle: "Montres de luxe sélectionnées",
    emptyBody:
      "De nouvelles pièces sont en préparation. Contactez notre concierge pour une recherche privée.",
  },
  showcase: {
    prev: "Vue précédente de la pièce à l’honneur",
    next: "Vue suivante de la pièce à l’honneur",
    play: "Lancer le diaporama",
    pause: "Mettre le diaporama en pause",
    ref: "Réf. {reference}",
    cardDated: "Carte datée de {date}",
    slidesLabel: "Photos de la pièce à l’honneur",
    viewAngle: "Voir la vue {n} : {caption}",
  },
  ticker: {
    label: "Montres de la collection",
    pause: "Mettre en pause le bandeau des montres",
    resume: "Relancer le bandeau des montres",
  },
  marquee: {
    label: "Les manufactures que nous recherchons",
    sourcing: "Recherche privée · Floride",
    pause: "Mettre le défilé des manufactures en pause",
    resume: "Reprendre le défilé des manufactures",
  },
  manifesto: {
    eyebrow: "La Maison Northcrest",
    text: "Certains objets donnent l’heure. Quelques-uns gardent la mémoire. Ce sont ceux-là que nous recherchons — une référence authentifiée à la fois, examinée en main et confiée à des collectionneurs qui saisissent la différence.",
    figures: [
      { value: "1 sur 1", label: "Pièce unique, réservation unique", body: "Une référence n’est jamais attribuée deux fois." },
      { value: "48 h", label: "Durée de réservation", body: "Votre pièce est réservée le temps que le virement soit reçu." },
      { value: "50 + DC", label: "Livraison assurée", body: "Remise contre signature partout aux États-Unis." },
      { value: "100%", label: "Examen en main", body: "Photographiée et vérifiée avant d’être proposée." },
    ],
  },
  editorial: {
    eyebrow: "Photographié en main",
    title: "Au cœur du coffret complet de collectionneur",
    prev: "Image précédente du lookbook",
    next: "Image suivante du lookbook",
    carouselLabel: "Lookbook du coffret de collectionneur",
    inspect: "Voir de près",
    detail: "Détail {n}",
    subtitles: [
      "Boîtier de 40 mm en Oystersteel, lunette bidirectionnelle Cerachrom noire et bleue, bracelet Jubilee à cinq mailles.",
      "Carte de garantie authentifiée, dont la date est contrôlée en main avant l’attribution.",
      "Écrin de présentation complet, surboîte, livrets et étiquette verte de chronomètre.",
      "Chaque photographie montre exactement la montre et le coffret complet détenus par Northcrest Trading LLC.",
    ],
    subtitleFallback: "Vérifié individuellement en main par Northcrest Trading LLC.",
  },
  spotlight: {
    eyebrow: "Dossier de la montre",
    pills: {
      box: "Écrin d’origine",
      card: "Carte ({date})",
      hangTag: "Étiquette",
      verified: "Vérifiée en main",
    },
    specs: {
      reference: "Référence",
      case: "Boîtier",
      bezel: "Lunette",
      bracelet: "Bracelet",
      condition: "État",
      cardDate: "Date de la carte",
      boxPapers: "Écrin et papiers",
    },
    buyNow: "Acheter",
    fullListing: "Fiche complète et concierge",
  },
  collection: {
    eyebrow: "Sélection en stock",
    title: "La Collection",
    countOne: "{n} montre",
    countOther: "{n} montres",
    filterLabel: "Filtrer par disponibilité",
    filterAll: "Toutes",
    searchPlaceholder: "Marque, modèle ou réf...",
    searchLabel: "Rechercher une montre par marque, modèle ou référence",
    clearSearch: "Effacer la recherche",
    emptyTitle: "Aucune référence correspondante en stock",
    emptyBody:
      "Notre concierge en Floride peut rechercher des modèles précis directement pour les collectionneurs aux États-Unis.",
    resetFilters: "Réinitialiser les filtres",
    requestSourcing: "Demander une recherche privée",
    photosSoon: "Photos à venir",
    inspectPiece: "Voir la pièce",
    ref: "Réf. {reference}",
    card: "Carte {date}",
    viewPiece: "Voir la pièce",
    sourcingEyebrow: "Recherche privée",
    sourcingTitle: "Vous cherchez une référence précise ?",
    sourcingBody:
      "Indiquez-nous le modèle, le cadran et l’état recherchés. Notre concierge en Floride trouve des pièces authentifiées, avec coffret complet, directement pour les collectionneurs aux États-Unis.",
  },
  process: {
    eyebrow: "Protocole d’accompagnement personnel",
    title: "Comment se déroule une acquisition privée",
    intro:
      "Conçu pour les transactions horlogères à cinq chiffres — la réservation immédiate en ligne alliée à une vérification personnelle, menée par une personne.",
    steps: [
      {
        title: "Réservation exclusive",
        body: "Dès la validation de la commande, votre référence, pièce unique, est réservée et Northcrest Trading LLC émet une Pro Forma numérotée.",
      },
      {
        title: "Vérification et règlement",
        body: "Chaque commande de grande valeur est examinée personnellement par le concierge — par virement bancaire ou carte avec autorisation 3D Secure — avant que le règlement ne soit finalisé.",
      },
      {
        title: "Expédition assurée aux États-Unis",
        body: "Une fois la vérification faite, votre montre est expédiée en express, entièrement assurée, partout aux États-Unis, avec remise contre signature et la documentation officielle de la LLC.",
      },
    ],
  },
  standard: {
    eyebrow: "L’exigence Northcrest",
    titleBefore: "La provenance, ",
    titleEm: "noir sur blanc",
    titleAfter: ".",
    body: "Chaque référence est examinée en main avant d’être proposée, et chaque acquisition est consignée par écrit par Northcrest Trading LLC — afin que la pièce arrive avec ses documents, et non avec une simple description.",
    pillars: [
      {
        title: "Facture officielle de la LLC",
        body: "Une facture de vente numérotée, au format PDF, émise par Northcrest Trading LLC, détaillant la référence, les accessoires, le calcul des taxes et le règlement.",
      },
      {
        title: "Notes d’état établies en main",
        body: "Chaque référence est photographiée et examinée en main, avec des notes d’état transparentes.",
      },
      {
        title: "Carte de garantie et accessoires",
        body: "Une carte de garantie datée et l’ensemble des accessoires accompagnent la pièce.",
      },
    ],
  },
  services: {
    eyebrow: "Services clients privés",
    title: "Acheter, vendre, rechercher, confier",
    buySell: {
      title: "Achat et vente",
      body: "Vous envisagez une prochaine acquisition ou la vente d'une pièce ? Commencez par un échange confidentiel.",
      link: "Faire une demande",
    },
    sourcing: {
      title: "Recherche de montres",
      body: "Indiquez-nous la référence recherchée. Nous étudierons la disponibilité et les pistes de recherche.",
      link: "Rechercher une montre",
    },
    consignment: {
      title: "Dépôt-vente",
      body: "Un accompagnement personnel pour les propriétaires souhaitant présenter une montre à notre réseau de collectionneurs.",
      link: "Parler du dépôt-vente",
    },
    care: {
      title: "Authenticité et soin",
      body: "L'état, la provenance et les documents sont examinés et consignés pour chaque montre.",
      link: "Poser une question",
    },
  },
  viewing: {
    eyebrow: "Sur rendez-vous",
    titleBefore: "Organisez une ",
    titleEm: "présentation privée",
    titleAfter: "",
    body: "Échangez avec notre concierge au sujet d’une pièce de la collection, d’une référence que vous recherchez ou des modalités d’une acquisition de grande valeur.",
    contact: "Contacter le concierge",
    explore: "Découvrir la collection",
  },
};
