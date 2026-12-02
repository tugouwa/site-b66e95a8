// All user-visible strings come from lib/ui-strings.ts; pages pass
// uiStringsFor(language) to the client tool. The site is French-first for
// native French speakers learning Chinese: nav, buttons, tool states, errors
// and privacy copy live here so the copy stays in one place. A client
// component never imports lib/site-config — it only receives these as props.
// Chinese appears only as learning content (the sentences to practise), never
// as interface wording.

export type UiStrings = typeof fr;

export const fr = {
  // Marque
  brand: "Parler Chinois",
  tagline: "Pratique orale du chinois, sans inscription",

  // En-tête
  navHome: "Accueil",
  navPricing: "Tarifs",
  navAccount: "Mon compte",
  navContact: "Contact",
  signIn: "Connexion",
  signOut: "Déconnexion",
  skipToContent: "Aller au contenu principal",
  mainNavLabel: "Navigation principale",

  // Fiche de pratique (l'outil)
  ticketTitle: "Fiche de pratique",
  ticketNo: "NO. 001",
  sceneLabel: "Choisir une situation",
  typedLabel: "Au clavier : tapez la phrase chinoise que vous venez de dire",
  typedPlaceholder: "你好，一杯咖啡，谢谢",
  typedHint: "À l'oral ou au clavier, la phrase s'imprime sur votre fiche de pratique.",
  micIdle: "Parler",
  micStop: "Arrêter",
  micAria: "Démarrer ou arrêter l'enregistrement",
  primaryIdle: "Enregistrer et transcrire",
  primaryTyped: "Imprimer la fiche",
  primaryWorking: "Traitement…",
  outputLabel: "Texte reconnu",
  outputEmpty: "Aucun dialogue pour l'instant. Choisissez une situation, appuyez sur « Enregistrer », ou tapez une phrase en chinois.",
  noSignupBadge: "Sans inscription",
  freeBadge: "Gratuit",

  // États d'enregistrement
  stageListen: "Écoute",
  stageTranscribe: "Transcription",
  stageDone: "Terminé",
  listeningHint: "Écoute en cours : dites votre phrase en chinois, puis appuyez sur « Arrêter »",
  listeningHeard: "Entendu :",
  transcribingHint: "Transcription de votre prononciation…",
  micUnsupported: "Ce navigateur ne prend pas en charge la reconnaissance vocale ; pratiquez au clavier.",
  micDenied: "Micro refusé. Autorisez le microphone dans les réglages du site dans votre navigateur, ou pratiquez au clavier.",
  micNoSpeech: "Rien n'a été entendu. Rapprochez-vous du micro et réessayez, ou tapez la phrase.",
  micError: "Erreur de reconnaissance. Réessayez, ou tapez la phrase.",
  privacyLocal: "La reconnaissance vocale se fait dans votre navigateur, ou passe par notre backend qui supprime l'audio aussitôt après transcription ; vos fiches de pratique restent sur votre seul appareil. La correction premium envoie le texte reconnu à notre serveur. Voir la",
  lastUpdatedLabel: "Dernière mise à jour",

  // Aide au dialogue : pinyin / traduction / réécoute / vitesse
  replyLabel: "Réponse possible de votre interlocuteur",
  pinyinLabel: "Pinyin",
  meaningLabel: "Traduction",
  speakPlay: "Réécouter la phrase",
  speakPause: "Pause",
  speakResume: "Reprendre",
  speakWords: "Écouter mot à mot",
  speakSlow: "Lentement",
  translateShow: "Voir la traduction",
  translateHide: "Revoir le chinois",
  speedLabel: "Vitesse",
  speedNormal: "Normale",
  speedSlow: "Lente",
  speedSlower: "Très lente",
  ttsUnsupported: "La lecture à voix haute n'est pas prise en charge par ce navigateur.",
  copyLine: "Copier la phrase",
  copied: "Copié",

  // Correction premium
  feedbackOneLine: "Premium : 180 corrections détaillées et notes de fluidité par mois, rédigées en français — 1 $ le premier mois.",
  feedbackRun: "Demander la correction",
  feedbackWorking: "Correction en cours…",
  feedbackEmpty: "Laissez d'abord une phrase chinoise sur la fiche, puis demandez la correction.",
  feedbackNeedsAuth: "La correction point par point est un avantage premium : connectez-vous et activez l'abonnement.",
  feedbackNeedsPlan: "La correction premium demande un abonnement actif.",
  feedbackQuota: "Les 180 corrections du mois sont utilisées ; elles reviennent le mois prochain, la pratique orale reste gratuite.",
  feedbackChannelPending: "Correction en attente de connexion : le service de correction n'est pas encore configuré, rien n'est généré et aucune séance n'est décomptée. Votre pratique orale n'est pas affectée.",
  feedbackFailed: "Échec de la demande de correction, aucune séance n'est décomptée ; réessayez plus tard.",
  feedbackPricingLink: "Voir les tarifs premium",
  correctionsLabel: "Corrections point par point",
  correctionIssue: "Erreur",
  correctionFix: "Correction",
  correctionWhy: "Pourquoi",
  fluencyLabel: "Score de fluidité",
  feedbackRefused: "Cette demande de correction n'a pas abouti :",

  // Phrase exemple (D14) + prononciation (D11) + relances (D10)
  exampleRun: "Essayer la phrase exemple",
  exampleCredit: "Exemple tiré de Tatoeba, phrase n° 1850476 (auteur egg0073), licence CC BY 2.0 FR,",
  exampleCreditSource: "tatoeba.org",
  pronunciationLabel: "Prononciation point par point",
  pronHeard: "Ce que vous avez dit",
  pronTip: "Comment progresser",
  followupLabel: "Relancer",
  followupPlaceholder: "Une question sur cette correction ? Par exemple : « pourquoi 说 plutôt que 讲 ? »",
  followupSend: "Envoyer la relance",
  followupTurns: "relance(s)",

  // Fiches de pratique locales
  recordListTitle: "Fiches de pratique locales",
  recordCount: "fiches",
  recordClear: "Tout effacer",
  recordClearConfirm: "Encore un appui pour confirmer",
  recordDelete: "Supprimer cette fiche",
  recordReplay: "Réécouter",

  // Formulaire de contact
  contactEmail: "Votre adresse e-mail",
  contactEmailPlaceholder: "vous@exemple.fr",
  contactMessage: "Votre message",
  contactMessagePlaceholder: "Résultat inattendu, situation manquante, question de facturation…",
  contactSend: "Envoyer le message",
  contactFormHeading: "Écrivez-nous",
  contactSending: "Envoi en cours…",
  contactOk: "Message bien reçu : nous répondons dès que possible.",
  contactFail: "Échec de l'envoi. Réessayez plus tard, ou attendez un instant avant de renvoyer.",
  contactStatusInitial: "",

  // Compte
  accountLocalTitle: "Fiches de pratique sur cet appareil",
  accountLocalEmpty: "Ce navigateur n'a aucune fiche de pratique.",
  accountLocalIntro: "Les fiches de pratique restent stockées sur votre seul appareil ; effacer les données du navigateur les supprime.",
  accountSignedOut: "Non connecté",
  accountNoSubscription: "Premium non activé",
  accountSignInPending: "La pratique gratuite ne demande pas de compte ; après l'achat du premium, votre compte et votre abonnement apparaîtront ici.",
  recordsUnit: "fiches",
  sceneWord: "situation",

  // Pages
  sceneSearchLabel: "Rechercher une situation",
  sceneSearchPlaceholder: "Rechercher : « restaurant », « hôtel », « marché »…",
  sceneNoMatch: "Aucune situation ne correspond — essayez « taxi » ou « hôtel ».",
  privacyPolicy: "Politique de confidentialité",
  faqHeading: "Questions fréquentes",
  salesPausedHeading: "Les achats ne sont pas encore ouverts",
  salesPausedBody: "Le paiement n'est pas encore connecté ; les tarifs restent affichés à titre indicatif. [Écrivez-nous](/contact/) au besoin.",
  accountSubLabel: "Statut de l'abonnement",
  goPractice: "Retour à la pratique",
  headerCta: "Pratiquer gratuitement",
  closingHeading: "Retournez pratiquer : dites une phrase",

  // Général
  loading: "Chargement…",
  errorGeneric: "Une erreur est survenue, réessayez.",
  retry: "Réessayer",
  backHome: "Retour à l'accueil",
  backToTool: "Retour à la fiche de pratique",
  tocLabel: "Sommaire de la page",
  footerNote:
    "Site indépendant, opéré à titre personnel, sans lien avec les autres applications d'apprentissage des langues mentionnées ; les corrections sont générées par un outil automatique et données à titre indicatif.",
} as const;

export const uiStringsFor = (_language: string): UiStrings => fr;

export default fr;
