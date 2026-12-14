import type { home as En } from "../en/home";

export const home: typeof En = {
  status: {
    available: "Disponibile",
    reserved: "Riservato",
    sold: "Venduto",
  },
  hero: {
    eyebrow: "Pezzo in primo piano",
    payment: "Bonifico bancario · Consegna assicurata negli Stati Uniti inclusa",
    acquire: "Acquista questo pezzo",
    inquire: "Chiedi la disponibilità",
    viewDossier: "Vedi il dossier completo",
    scrollCue: "Scorri per vedere il corredo e le specifiche",
    emptyTitle: "Orologi di lusso selezionati",
    emptyBody:
      "Nuovi pezzi sono in preparazione. Contatta il nostro concierge per una ricerca privata.",
  },
  showcase: {
    prev: "Vista precedente del pezzo in primo piano",
    next: "Vista successiva del pezzo in primo piano",
    play: "Avvia la sequenza di foto",
    pause: "Metti in pausa la sequenza di foto",
    ref: "Ref. {reference}",
    cardDated: "Garanzia datata {date}",
    slidesLabel: "Foto del pezzo in primo piano",
    viewAngle: "Vedi la vista {n}: {caption}",
  },
  ticker: {
    label: "Orologi della collezione",
    pause: "Metti in pausa il nastro degli orologi",
    resume: "Riprendi il nastro degli orologi",
  },
  marquee: {
    label: "Le manifatture che ricerchiamo",
    sourcing: "Ricerca privata · Florida",
    pause: "Metti in pausa lo scorrimento delle manifatture",
    resume: "Riprendi lo scorrimento delle manifatture",
  },
  manifesto: {
    eyebrow: "La Maison Northcrest",
    text: "Alcuni oggetti segnano il tempo. Pochi custodiscono ricordi. Noi cerchiamo questi ultimi — una referenza autenticata alla volta, esaminata dal vivo e affidata a collezionisti che ne comprendono la differenza.",
    figures: [
      { value: "1 di 1", label: "Pezzo unico, riserva unica", body: "Una referenza non viene mai assegnata due volte." },
      { value: "48 h", label: "Durata della riserva", body: "Il pezzo resta riservato fino all’accredito del bonifico." },
      { value: "50 + DC", label: "Consegna assicurata", body: "Spedizione con firma alla consegna in tutti gli Stati Uniti." },
      { value: "100%", label: "Esame dal vivo", body: "Fotografato e verificato prima di essere proposto." },
    ],
  },
  editorial: {
    eyebrow: "Fotografato dal vivo",
    title: "Dentro il corredo completo da collezione",
    prev: "Immagine precedente del lookbook",
    next: "Immagine successiva del lookbook",
    carouselLabel: "Lookbook del corredo da collezione",
    inspect: "Vedi da vicino",
    detail: "Dettaglio {n}",
    subtitles: [
      "Cassa da 40 mm in Oystersteel, lunetta bidirezionale Cerachrom nera e blu e bracciale Jubilee a cinque maglie.",
      "Garanzia autenticata, con la data verificata dal vivo prima dell’assegnazione.",
      "Scatola di presentazione completa, sovrascatola, libretti e sigillo verde da cronometro.",
      "Ogni fotografia ritrae esattamente l’orologio e il corredo completo in possesso di Northcrest Trading LLC.",
    ],
    subtitleFallback: "Verificato singolarmente dal vivo da Northcrest Trading LLC.",
  },
  spotlight: {
    eyebrow: "Dossier dell’orologio",
    pills: {
      box: "Scatola originale",
      card: "Garanzia ({date})",
      hangTag: "Sigillo",
      verified: "Verificato dal vivo",
    },
    specs: {
      reference: "Referenza",
      case: "Cassa",
      bezel: "Lunetta",
      bracelet: "Bracciale",
      condition: "Condizioni",
      cardDate: "Data della garanzia",
      boxPapers: "Scatola e documenti",
    },
    buyNow: "Acquista ora",
    fullListing: "Scheda completa e concierge",
  },
  collection: {
    eyebrow: "Selezione disponibile",
    title: "La Collezione",
    countOne: "{n} orologio",
    countOther: "{n} orologi",
    filterLabel: "Filtra per disponibilità",
    filterAll: "Tutti",
    searchPlaceholder: "Marca, modello o ref...",
    searchLabel: "Cerca orologi per marca, modello o referenza",
    clearSearch: "Cancella la ricerca",
    emptyTitle: "Nessuna referenza corrispondente in collezione",
    emptyBody:
      "Il nostro concierge in Florida può reperire modelli specifici direttamente per i collezionisti negli Stati Uniti.",
    resetFilters: "Azzera i filtri",
    requestSourcing: "Richiedi una ricerca privata",
    photosSoon: "Foto in arrivo",
    inspectPiece: "Vedi il pezzo",
    ref: "Ref. {reference}",
    card: "Garanzia {date}",
    viewPiece: "Vedi il pezzo",
    sourcingEyebrow: "Ricerca privata",
    sourcingTitle: "Cerchi una referenza precisa?",
    sourcingBody:
      "Indicaci il modello, il quadrante e le condizioni che desideri. Il nostro concierge in Florida reperisce pezzi autenticati, con corredo completo, direttamente per i collezionisti negli Stati Uniti.",
  },
  process: {
    eyebrow: "Protocollo di assistenza personale",
    title: "Come funziona l’acquisizione privata",
    intro:
      "Pensato per transazioni di alta orologeria a cinque cifre — la riserva immediata online unita a una verifica personale, svolta da una persona.",
    steps: [
      {
        title: "Riserva esclusiva",
        body: "Alla conferma dell’ordine la tua referenza, pezzo unico, viene riservata all’istante e Northcrest Trading LLC emette una Pro Forma numerata.",
      },
      {
        title: "Verifica e pagamento",
        body: "Ogni ordine di alto valore è esaminato personalmente dal concierge — con bonifico bancario o carta con autorizzazione 3D Secure — prima che il pagamento sia concluso.",
      },
      {
        title: "Spedizione assicurata negli Stati Uniti",
        body: "A verifica conclusa, l’orologio parte con assicurazione integrale e consegna espressa in tutti gli Stati Uniti, con firma alla consegna e la documentazione ufficiale della LLC.",
      },
    ],
  },
  standard: {
    eyebrow: "Lo standard Northcrest",
    titleBefore: "La provenienza, ",
    titleEm: "nero su bianco",
    titleAfter: ".",
    body: "Ogni referenza è esaminata dal vivo prima di essere proposta, e ogni acquisizione è registrata per iscritto da Northcrest Trading LLC — perché il pezzo arrivi con la sua documentazione, non con una semplice descrizione.",
    pillars: [
      {
        title: "Fattura ufficiale della LLC",
        body: "Una fattura di vendita numerata, in PDF, emessa da Northcrest Trading LLC, con la referenza, gli accessori, il calcolo delle imposte e la registrazione del pagamento.",
      },
      {
        title: "Note sulle condizioni redatte dal vivo",
        body: "Ogni referenza è fotografata ed esaminata dal vivo, con note sulle condizioni trasparenti.",
      },
      {
        title: "Garanzia e accessori",
        body: "Una garanzia datata e gli accessori completi accompagnano il pezzo.",
      },
    ],
  },
  services: {
    eyebrow: "Servizi per clienti privati",
    title: "Acquistare, vendere, cercare, affidare",
    buySell: {
      title: "Acquisto e vendita",
      body: "Sta pensando alla prossima acquisizione o alla vendita di un suo pezzo? Inizi con una conversazione riservata.",
      link: "Invia una richiesta",
    },
    sourcing: {
      title: "Ricerca di orologi",
      body: "Ci indichi la referenza che cerca. Valuteremo disponibilità e possibilità di ricerca.",
      link: "Cercare un orologio",
    },
    consignment: {
      title: "Conto vendita",
      body: "Un percorso personale per i proprietari che desiderano presentare un orologio alla nostra rete di collezionisti.",
      link: "Parlare del conto vendita",
    },
    care: {
      title: "Autenticità e cura",
      body: "Condizioni, provenienza e documentazione sono verificate e registrate per ogni orologio.",
      link: "Fare una domanda",
    },
  },
  viewing: {
    eyebrow: "Su appuntamento",
    titleBefore: "Organizza una ",
    titleEm: "presentazione privata",
    titleAfter: "",
    body: "Parla con il nostro concierge di un pezzo della collezione, di una referenza che stai cercando o dei dettagli di un’acquisizione di alto valore.",
    contact: "Contatta il concierge",
    explore: "Scopri la collezione",
  },
};
