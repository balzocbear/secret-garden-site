/* =====================================================================
   SECRET GARDEN — TOUT CE QUE TU MODIFIES EST ICI
   ---------------------------------------------------------------------
   - Textes : change ce qui est entre guillemets "..." (garde les guillemets)
   - en = anglais (par défaut), fr = français, th = thaï
     Si tu laisses fr ou th vide, le site affiche l'anglais.
   - Photos des filles : dans assets/girls/ (voir la liste "girls" plus bas)
   - Vidéos stories : dans assets/stories/ (voir la liste "stories" plus bas)
   - Soirées : copie-colle un bloc { ... }, pour en ajouter une
   Après chaque modif : enregistre, recharge la page. C'est tout.
   ===================================================================== */

const SITE = {

  /* ---------- LOGO ---------- (fond transparent) */
  logo: "assets/logo/logo-text.webp",

  /* ---------- BOUTON LIVE ----------
     Colle ici le lien de ta chaîne ou de ton live YouTube.
     Laisse "" tant que tu ne l'as pas : le bouton affiche « bientôt ». */
  live: "https://www.youtube.com/",

  /* ---------- INFOS PRATIQUES ---------- */
  address: "Soi 6, Pattaya",
  hours: "Every day · 4 PM – 2 AM",
  /* heures d'ouverture (heure de Pattaya) : le cadre en haut de l'accueil
     passe tout seul en « Open now » (vert) ou « Closed » (rouge) */
  openFrom: 16,   // ouvre à 16h
  openUntil: 2,   // ferme à 2h du matin
  line: "",                                     // ex : "@secretgarden" (laisse vide pour cacher)
  mapQuery: "Secret Garden Bar Soi 6 Pattaya",  // ce que Google Maps doit chercher

  /* ---------- RÉSEAUX (colle tes liens, laisse "" si pas encore) ---------- */
  social: {
    facebook:  "",
    instagram: "",
    tiktok:    "",
    youtube:   "",
    x:         ""
  },

  /* SON : la musique démarre quand on touche « Enter » (ou le bouton Son de l'intro).
     Mets false pour qu'elle démarre coupée. */
  soundOn: true,

  /* ---------- LA MUSIQUE ----------
     Mets tes fichiers mp3 dans assets/audio/ avec ces noms-là.
     Tant qu'un fichier manque, le site joue sa musique de secours (faite par le navigateur).
     music     : le morceau (120 BPM). Il est calé sur le film : chaque plan change sur un temps fort,
                 et le gros son tombe pile quand le logo arrive.
     voice     : la voix qui chuchote « Secret… Garden » (« Garden » tombe avec le logo)
     ambience  : le bruit de fond du bar, tout doux, en boucle
     loopStart / loopEnd : après l'intro, le morceau tourne en boucle entre ces 2 secondes (8 mesures)
     offset    : la seconde du morceau qui joue quand le film démarre.
                 Si la musique te semble en avance ou en retard, change un peu (ex : 8.1 ou 8.0)
     voiceAt   : la seconde du film où la voix commence
     duck      : de combien la musique baisse pendant la voix (0.4 = elle descend à 40 %)
     les volumes vont de 0 (muet) à 1 (fort) */
  sound: {
    music:    "assets/audio/intro-music.mp3?v=2",
    voice:    "assets/audio/voix-secret-garden.mp3",
    ambience: "assets/audio/ambiance-bar.mp3",
    loopStart: 18.045,
    loopEnd:   34.045,
    offset:    8.045,
    voiceAt:   8.06,
    duck:      0.4,
    musicVolume:    0.85,
    voiceVolume:    1,
    ambienceVolume: 0.45
  },

  /* ---------- INTRO (le film d'ouverture en plein écran) ----------
     video     : le montage vertical (téléphone)
     videoWide : le même montage en 16:9 (ordinateur)
     poster / posterWide : l'image affichée si la vidéo ne charge pas
     loopFrom  : la seconde où le logo apparaît ; ensuite la fin du film
                 tourne en boucle. Ne change ce chiffre que si tu refais le montage. */
  intro: {
    video:      "assets/video/intro-phone.mp4",
    videoWide:  "assets/video/intro-pc.mp4",
    poster:     "assets/video/intro-phone.webp",
    posterWide: "assets/video/intro-pc.webp",
    loopFrom:   10,
    cuts:       [4, 6, 8, 10]   // les secondes où le film change de plan (un « boum » tombe dessus)
  },

  /* ---------- ACCUEIL ----------
     video : la vidéo dans le cadre de l'accueil
     bg / bgWide : l'image de fond (téléphone / ordinateur) */
  hero: {
    video:  "assets/video/visage.mp4",
    poster: "assets/video/palmiers.webp",
    bg:     "assets/img/jardin-9x16.webp",
    bgWide: "assets/img/jardin-16x9.webp"
  },

  /* ---------- FOND DE TOUTE LA PAGE ----------
     Pour l'instant : les lumières du bar, floutées.
     Le site choisit tout seul : écran en hauteur (téléphone) = phone,
     écran en largeur (ordinateur, tablette couchée) = pc.
     Dépose tes fonds dans assets/img/ avec ces noms, c'est tout. */
  background: {
    phone: "assets/img/fond-phone.webp",      /* ton fond vertical 9:16 */
    pc:    "assets/img/fond-pc.webp",         /* ton fond horizontal 16:9 */
    /* en attendant tes fonds (ou si un fichier manque) : les lumières du bar */
    phoneFallback: "assets/img/fond-bar.webp",
    pcFallback:    "assets/img/fond-bar-large.webp"
  },

  /* ---------- FEUILLAGE DU BAS DU SITE (enlevé à la demande d Alex) ---------- */
  footerLeaves: "",   /* feuillage du footer : vide = pas de feuillage (remets "assets/img/feuillage-cadre.webp" pour le revoir) */

  /* ---------- PHOTOS DE LA SECTION « THE BAR » (3 photos) ---------- */
  barPhotos: [
    "assets/girls/girl-04.webp",
    "assets/girls/girl-05.webp",
    "assets/girls/girl-02.webp"
  ],
  /* la photo façon polaroid à côté de la bande */
  barPolaroid: "assets/girls/girl-07.webp",
  barPolaroidText: "tonight ♥",   /* le petit mot écrit sous le polaroid */

  /* ---------- LES FILLES ----------
     Une ligne par photo. Ordre = ordre d'affichage.
     src = la grande photo, thumb = la petite (chargée en premier)
     name = prénom ou surnom affiché sur la carte (laisse "" pour ne rien afficher) */
  girls: [
    { src: "assets/girls/girl-01.webp", thumb: "assets/girls/girl-01-s.webp", name: "" },
    { src: "assets/girls/girl-02.webp", thumb: "assets/girls/girl-02-s.webp", name: "" },
    { src: "assets/girls/girl-03.webp", thumb: "assets/girls/girl-03-s.webp", name: "" },
    { src: "assets/girls/girl-04.webp", thumb: "assets/girls/girl-04-s.webp", name: "" },
    { src: "assets/girls/girl-05.webp", thumb: "assets/girls/girl-05-s.webp", name: "" },
    { src: "assets/girls/girl-06.webp", thumb: "assets/girls/girl-06-s.webp", name: "" },
    { src: "assets/girls/girl-07.webp", thumb: "assets/girls/girl-07-s.webp", name: "" },
    { src: "assets/girls/girl-08.webp", thumb: "assets/girls/girl-08-s.webp", name: "" },
    { src: "assets/girls/girl-09.webp", thumb: "assets/girls/girl-09-s.webp", name: "" },
    { src: "assets/girls/girl-10.webp", thumb: "assets/girls/girl-10-s.webp", name: "" },
    { src: "assets/girls/girl-11.webp", thumb: "assets/girls/girl-11-s.webp", name: "" }
  ],

  /* ---------- STORIES (vidéos verticales 9:16) ----------
     video = le fichier .mp4   |   poster = l'image affichée avant lecture */
  stories: [
    { video: "assets/stories/story-01.mp4", poster: "assets/stories/story-01.webp" },
    { video: "assets/stories/story-02.mp4", poster: "assets/stories/story-02.webp" },
    { video: "assets/stories/story-03.mp4", poster: "assets/stories/story-03.webp" },
    { video: "assets/stories/story-04.mp4", poster: "assets/stories/story-04.webp" },
    { video: "assets/stories/story-05.mp4", poster: "assets/stories/story-05.webp" },
    { video: "assets/stories/story-06.mp4", poster: "assets/stories/story-06.webp" },
    { video: "assets/stories/story-07.mp4", poster: "assets/stories/story-07.webp" }
  ],

  /* ---------- SOIRÉES / NIGHTS ----------
     EXEMPLES À REMPLACER par tes vraies soirées.
     day = le jour (texte libre), time = l'heure, hot: true = bloc mis en avant */
  events: [
    {
      day:   { en: "Every night", fr: "Tous les soirs", th: "ทุกคืน" },
      time:  "[heure à compléter]",
      title: { en: "Happy Hour", fr: "Happy Hour", th: "แฮปปี้อาวร์" },
      text:  { en: "Start sweet, finish late.", fr: "Commence en douceur, finis tard.", th: "เริ่มหวานๆ แล้วอยู่ยาวๆ" }
    },
    {
      day:   { en: "Friday", fr: "Vendredi", th: "วันศุกร์" },
      time:  "[heure à compléter]",
      title: { en: "Party Night", fr: "Party Night", th: "ปาร์ตี้ไนท์" },
      text:  { en: "Loud music, neon lights and the whole team on the floor.", fr: "Musique à fond, néons et toute l'équipe sur la piste.", th: "เพลงมันส์ แสงนีออน และสาวๆ ครบทีม" },
      hot: true
    },
    {
      day:   { en: "Saturday", fr: "Samedi", th: "วันเสาร์" },
      time:  "[heure à compléter]",
      title: { en: "Secret Saturday", fr: "Secret Saturday", th: "ซีเคร็ทแซทเทอร์เดย์" },
      text:  { en: "A new dress code every week. Come and see.", fr: "Un nouveau dress code chaque semaine. Viens voir.", th: "ธีมชุดใหม่ทุกสัปดาห์ มาดูกัน" }
    },
    {
      day:   { en: "Dec 24 – 25", fr: "24 – 25 déc.", th: "24 – 25 ธ.ค." },
      time:  "[heure à compléter]",
      title: { en: "Christmas Night", fr: "Soirée de Noël", th: "คืนคริสต์มาส" },
      text:  { en: "Santa hats, sweet treats and a few surprises.", fr: "Bonnets de Noël, douceurs et quelques surprises.", th: "หมวกซานต้า ขนมหวาน และเซอร์ไพรส์" }
    }
  ],

  /* ---------- TEXTES DU SITE ----------
     Astuce : un mot entre *étoiles* s'écrit en rose, en écriture néon (dans les titres). */
  text: {
    en: {
      navBar: "The Bar", navGirls: "Girls", navStories: "Stories", navNights: "Nights", navFind: "Find Us",
      live: "Live", liveSoon: "Live link coming soon", sound: "Sound",
      enter: "Enter", introLine: "Soi 6 · Pattaya · 20+", introOpen: "Soi 6 · Pattaya", skip: "Skip",
      eyebrow: "Soi 6 · Pattaya", openNow: "Open now · until 2 AM", closedNow: "Closed · opens 4 PM",
      tagline: "Soi 6's best-kept *secret*.",
      heroSub: "Neon, music and the sweetest girls on Soi 6. Step inside, we only bite a little.",
      ctaGirls: "Meet the girls", ctaFind: "Find us",
      barKicker: "The Bar",
      barTitle: "Behind the neon *door*.",
      barLines: [
        "Ice-cold drinks, warm smiles.",
        "Music loud enough to dance, soft enough to flirt.",
        "Cute when you walk in. Dangerous by the third drink.",
        "Come for one. Stay for the company."
      ],
      girlsKicker: "Girls", girlsTitle: "Tonight's *line-up*", girlsSub: "A new face every night. Come say hi.",
      storiesKicker: "Stories", storiesTitle: "Inside the *bar*", storiesSub: "Tap a bubble to watch, sound on.", watch: "Watch",
      nightsKicker: "Nights", nightsTitle: "Pick your *night*", nightsSub: "Something happening every night of the week.",
      findKicker: "Find Us", findTitle: "Come *find* us",
      address: "Address", hours: "Hours", follow: "Follow us",
      showMap: "Show the map", openMaps: "Open in Google Maps",
      footer: "20+ only · Drink responsibly"
    },
    fr: {
      navBar: "Le bar", navGirls: "Filles", navStories: "Stories", navNights: "Soirées", navFind: "Accès",
      live: "Live", liveSoon: "Lien du live bientôt", sound: "Son",
      enter: "Entrer", introLine: "Soi 6 · Pattaya · 20+", introOpen: "Soi 6 · Pattaya", skip: "Passer",
      eyebrow: "Soi 6 · Pattaya", openNow: "Ouvert · jusqu'à 2h", closedNow: "Fermé · ouvre à 16h",
      tagline: "Le *secret* le mieux gardé de Soi 6.",
      heroSub: "Des néons, de la musique et les filles les plus douces de Soi 6. Entre, on ne mord qu'un tout petit peu.",
      ctaGirls: "Voir les filles", ctaFind: "Nous trouver",
      barKicker: "Le bar",
      barTitle: "Derrière la porte *néon*.",
      barLines: [
        "Des verres glacés, des sourires brûlants.",
        "La musique assez fort pour danser, assez douce pour flirter.",
        "Mignonnes quand tu entres. Dangereuses au troisième verre.",
        "Viens pour un verre. Reste pour la compagnie."
      ],
      girlsKicker: "Filles", girlsTitle: "Ce soir au *bar*", girlsSub: "Un nouveau visage chaque soir. Viens dire bonjour.",
      storiesKicker: "Stories", storiesTitle: "Dans le *bar*", storiesSub: "Touche une bulle pour regarder, avec le son.", watch: "Regarder",
      nightsKicker: "Soirées", nightsTitle: "Choisis ta *soirée*", nightsSub: "Il se passe quelque chose chaque soir.",
      findKicker: "Accès", findTitle: "Viens nous *voir*",
      address: "Adresse", hours: "Horaires", follow: "Suis-nous",
      showMap: "Afficher la carte", openMaps: "Ouvrir dans Google Maps",
      footer: "Réservé aux 20 ans et plus · À consommer avec modération"
    },
    th: {
      navBar: "บาร์", navGirls: "สาวๆ", navStories: "สตอรี่", navNights: "ปาร์ตี้", navFind: "แผนที่",
      live: "Live", liveSoon: "ลิงก์ไลฟ์เร็วๆ นี้", sound: "เสียง",
      enter: "เข้าสู่บาร์", introLine: "ซอย 6 · พัทยา · 20+", introOpen: "ซอย 6 · พัทยา", skip: "ข้าม",
      eyebrow: "ซอย 6 · พัทยา", openNow: "เปิดอยู่ · ถึงตี 2", closedNow: "ปิด · เปิด 4 โมงเย็น",
      tagline: "ความลับที่ดีที่สุดของซอย 6",
      heroSub: "แสงนีออน เสียงเพลง และสาวๆ ที่น่ารักที่สุดในซอย 6 เข้ามาเลย เรากัดแค่นิดเดียว",
      ctaGirls: "พบสาวๆ", ctaFind: "หาทางมา",
      barKicker: "บาร์",
      barTitle: "หลังประตูนีออน",
      barLines: [
        "เครื่องดื่มเย็นเจี๊ยบ รอยยิ้มอบอุ่น",
        "เพลงดังพอให้เต้น เบาพอให้จีบกัน",
        "น่ารักตอนคุณเดินเข้ามา อันตรายตอนแก้วที่สาม",
        "มาแค่แก้วเดียว แล้วคุณจะอยากอยู่ต่อ"
      ],
      girlsKicker: "สาวๆ", girlsTitle: "คืนนี้ที่บาร์", girlsSub: "หน้าใหม่ทุกคืน แวะมาทักทายกันนะ",
      storiesKicker: "สตอรี่", storiesTitle: "ในบาร์", storiesSub: "แตะเพื่อดู เปิดเสียงด้วยนะ", watch: "ดู",
      nightsKicker: "ปาร์ตี้", nightsTitle: "เลือกคืนที่ชอบ", nightsSub: "มีอะไรสนุกๆ ทุกคืน",
      findKicker: "แผนที่", findTitle: "มาหาเราได้ที่นี่",
      address: "ที่อยู่", hours: "เวลาเปิด", follow: "ติดตามเรา",
      showMap: "ดูแผนที่", openMaps: "เปิดใน Google Maps",
      footer: "อายุ 20 ปีขึ้นไปเท่านั้น · ดื่มอย่างรับผิดชอบ"
    }
  }
};
