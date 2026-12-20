/* =====================================================================
   SECRET GARDEN · Soi 6 Pattaya — TOUT LE CONTENU DU SITE EST ICI
   Tu changes un texte, un horaire, une photo, un lien : c'est dans ce fichier.
   Les infos marquées  todo: true  s'affichent avec un badge « à confirmer »
   tant que tu n'as pas mis la vraie info (puis mets todo: false).
   ===================================================================== */
window.SG = {

  /* ---------- INFOS DU BAR ---------- */
  info: {
    todo: false,                       // adresse confirmée (fiche Google)
    hoursTodo: false,                  // horaires 16:00 – 02:00 (repris de l'ancien site)
    open: "16:00",                     // heure d'ouverture (Bangkok)
    close: "02:00",                    // heure de fermeture (après minuit = ok)
    address: "WVVP+26F, Soi 6, Pattaya City, Chon Buri 20150",
    mapQuery: "Secret Garden Bar Soi 6 Pattaya",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=WVVP%2B26F%20Pattaya",                        // colle ici le lien Google Maps du bar (vide = recherche Google Maps)
    handle: "Secret Garden",           // le nom affiché dans les vidéos
    live: "",                          // lien du LIVE YouTube : rempli = bouton LIVE rouge en haut
    socials: [                         // url "" = lien caché tant qu'il n'est pas mis
      { name: "Facebook",  icon: "fb", url: "https://www.facebook.com/p/Secret-Garden-BAR-Soi6-61562011254211/" },
      { name: "Instagram", icon: "ig", url: "" },
      { name: "TikTok",    icon: "tt", url: "" },
      { name: "YouTube",   icon: "yt", url: "" }
    ]
  },

  logo: "assets/logo/logo-text.webp",

  /* ---------- INTRO (film plein écran) ---------- */
  intro: {
    video: "assets/intro/intro-phone.mp4",     // vertical 9:16 (téléphone)
    videoWide: "assets/intro/intro-pc.mp4",    // horizontal 16:9 (ordi)
    poster: "assets/intro/intro-phone.webp",
    posterWide: "assets/intro/intro-pc.webp"
  },

  /* ---------- ACCUEIL EN RELIEF ----------
     Le fond bouge doucement au doigt, à la souris et quand on penche le téléphone.
     bg / bgWide : le décor (téléphone / ordi). photos : les 3 cartes au premier plan. */
  hero: {
    bg: "assets/img/fond-phone.webp",
    bgWide: "assets/img/fond-pc.webp",
    photos: ["assets/girls/girl-04.webp", "assets/girls/girl-07.webp", "assets/girls/girl-02.webp"],
    tilt: true                                 // false = pas de relief
  },

  /* ---------- SON ---------- */
  sound: {
    music: "assets/audio/intro-music.mp3",     // la musique du site (en boucle)
    musicVolume: .7,
    buzz: "assets/audio/neon-buzz.mp3",        // le grésillement de l'enseigne néon quand le logo s'allume
    buzzVolume: .55,
    voice: "assets/audio/voix-secret-garden.mp3", // la voix « Secret… Garden » quand on entre
    voiceVolume: .9,
    sfx: true, sfxVolume: .6
  },

  /* ---------- FOND DE TOUTE LA PAGE ---------- */
  background: { phone: "assets/img/fond-phone.webp", pc: "assets/img/fond-pc.webp" },

  /* ---------- FEUILLAGE DU FOOTER (sous le logo néon) ---------- */
  footerLeaves: "assets/img/feuillage-cadre.webp",

  /* ---------- PHOTOS ---------- */
  barPhotos: ["assets/girls/girl-05.webp", "assets/girls/girl-09.webp", "assets/girls/girl-01.webp"],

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

  /* ---------- VIDÉOS (verticales 9:16, tournées dans le bar) ---------- */
  stories: [
    { video: "assets/stories/story-01.mp4", poster: "assets/stories/story-01.webp", label: "Tonight" },
    { video: "assets/stories/story-02.mp4", poster: "assets/stories/story-02.webp", label: "Hello" },
    { video: "assets/stories/story-03.mp4", poster: "assets/stories/story-03.webp", label: "Bar" },
    { video: "assets/stories/story-04.mp4", poster: "assets/stories/story-04.webp", label: "Neon" },
    { video: "assets/stories/story-05.mp4", poster: "assets/stories/story-05.webp", label: "Girls" },
    { video: "assets/stories/story-06.mp4", poster: "assets/stories/story-06.webp", label: "Party" },
    { video: "assets/stories/story-07.mp4", poster: "assets/stories/story-07.webp", label: "Soi 6" }
  ],

  /* ---------- TEXTES (EN / KO / JA / ZH / TH) ----------
     *mot*  = mot en rose néon */
  text: {
    en: {
      introLine: "Soi 6 · Pattaya · 20+", enter: "Enter", skip: "Skip", sound: "Sound",
      navHome: "Home", navBar: "The Bar", navGirls: "Girls", navStories: "Videos", navFind: "Find us", live: "LIVE",
      topBtn: "GIRLS", openNow: "Open now", closedNow: "Closed", opensAt: "opens", closesAt: "till", thaiTime: "Thai time",
      tagline: "Soi 6's best-kept *secret*.",
      heroSub: "Neon lights, loud music and the sweetest girls on Soi 6. Step inside, we only bite a little.",
      ctaGirls: "Meet the girls", ctaFind: "Find us", tiltHint: "Move your phone",
      barKicker: "The Bar", barTitle: "Behind the neon *door*.",
      barLines: ["Right in the middle of Soi 6, behind a pink neon sign. Ice cold drinks, loud music and the friendliest girls on the soi.",
                 "Grab a seat, buy a girl a drink and the night starts. Cute when you walk in, dangerous by the third drink.",
                 "Want to take her out? Ask the bar about the bar fine."],
      hours: "Hours", age: "20+ only", idTxt: "Bring your ID",
      girlsKicker: "The Girls", girlsTitle: "Tonight's *line-up*.", girlsSub: "Real girls, real photos, taken in the bar. Tap a photo to see it big.",
      storiesKicker: "Videos", storiesTitle: "Inside the *garden*.", storiesSub: "Short clips straight from the bar. Tap to watch.", watch: "Watch",
      findKicker: "Find us", findTitle: "See you on *Soi 6*.", address: "Address", openMaps: "Open in Google Maps",
      follow: "Follow us", tbc: "to confirm", footer: "Drink responsibly · 20+ only · Soi 6, Pattaya"
    },
    ko: {
      introLine: "소이 6 · 파타야 · 20+", enter: "입장", skip: "건너뛰기", sound: "사운드",
      navHome: "홈", navBar: "바", navGirls: "걸즈", navStories: "영상", navFind: "오시는 길", live: "LIVE",
      topBtn: "걸즈", openNow: "영업 중", closedNow: "영업 종료", opensAt: "오픈", closesAt: "까지", thaiTime: "태국 시간",
      tagline: "소이 6의 *비밀* 장소.",
      heroSub: "네온, 큰 음악, 그리고 소이 6에서 제일 상냥한 걸즈. 들어오세요, 살짝만 깨물어요.",
      ctaGirls: "걸즈 보기", ctaFind: "오시는 길", tiltHint: "휴대폰을 움직여 보세요",
      barKicker: "바", barTitle: "네온 *문* 뒤에서.",
      barLines: ["소이 6 한가운데, 핑크 네온 간판 뒤. 시원한 술, 큰 음악, 그리고 가장 친절한 걸즈.",
                 "자리에 앉아 걸에게 한 잔 사면 밤이 시작돼요. 들어올 땐 귀엽고, 세 번째 잔엔 위험해요.",
                 "그녀와 함께 나가고 싶다면? 바에 바파인을 물어보세요."],
      hours: "영업시간", age: "20세 이상", idTxt: "신분증 지참",
      girlsKicker: "걸즈", girlsTitle: "오늘 밤의 *라인업*.", girlsSub: "진짜 걸즈, 진짜 사진, 바에서 찍었어요. 사진을 누르면 크게 보여요.",
      storiesKicker: "영상", storiesTitle: "*가든* 안으로.", storiesSub: "바에서 바로 찍은 짧은 영상. 눌러서 보세요.", watch: "보기",
      findKicker: "오시는 길", findTitle: "*소이 6*에서 만나요.", address: "주소", openMaps: "Google 지도에서 열기",
      follow: "팔로우", tbc: "확인 중", footer: "적당히 마셔요 · 20세 이상 · 파타야 소이 6"
    },
    ja: {
      introLine: "ソイ6 · パタヤ · 20+", enter: "入る", skip: "スキップ", sound: "サウンド",
      navHome: "ホーム", navBar: "バー", navGirls: "ガールズ", navStories: "動画", navFind: "アクセス", live: "LIVE",
      topBtn: "ガールズ", openNow: "営業中", closedNow: "営業時間外", opensAt: "開店", closesAt: "まで", thaiTime: "タイ時間",
      tagline: "ソイ6のとっておきの*秘密*。",
      heroSub: "ネオン、大音量の音楽、そしてソイ6でいちばんやさしいガールズ。どうぞ中へ、ちょっとだけ噛みます。",
      ctaGirls: "ガールズを見る", ctaFind: "アクセス", tiltHint: "スマホを傾けてみて",
      barKicker: "バー", barTitle: "ネオンの*扉*の向こう。",
      barLines: ["ソイ6のど真ん中、ピンクのネオンサインの奥。キンキンのドリンク、大音量の音楽、そしていちばんフレンドリーなガールズ。",
                 "席に座って女の子に一杯おごれば、夜のはじまり。入るときはかわいく、三杯目からは危険。",
                 "彼女と外に出たい？バーでバーファインを聞いてね。"],
      hours: "営業時間", age: "20歳以上", idTxt: "身分証をお持ちください",
      girlsKicker: "ガールズ", girlsTitle: "今夜の*ラインナップ*。", girlsSub: "本物の女の子、本物の写真、バーで撮影。写真をタップで拡大。",
      storiesKicker: "動画", storiesTitle: "*ガーデン*の中へ。", storiesSub: "バーから届く短い動画。タップして見てね。", watch: "見る",
      findKicker: "アクセス", findTitle: "*ソイ6*で会おう。", address: "住所", openMaps: "Google マップで開く",
      follow: "フォロー", tbc: "確認中", footer: "お酒はほどほどに · 20歳以上 · パタヤ ソイ6"
    },
    zh: {
      introLine: "Soi 6 · 芭提雅 · 20+", enter: "进入", skip: "跳过", sound: "声音",
      navHome: "首页", navBar: "酒吧", navGirls: "美女", navStories: "视频", navFind: "位置", live: "LIVE",
      topBtn: "美女", openNow: "营业中", closedNow: "已打烊", opensAt: "开门", closesAt: "至", thaiTime: "泰国时间",
      tagline: "Soi 6 最好的*秘密*。",
      heroSub: "霓虹灯、劲爆音乐，还有 Soi 6 最温柔的美女们。进来吧，我们只咬一点点。",
      ctaGirls: "看看美女", ctaFind: "怎么来", tiltHint: "晃动你的手机",
      barKicker: "酒吧", barTitle: "霓虹*门*的后面。",
      barLines: ["就在 Soi 6 正中间，粉色霓虹招牌后面。冰爽饮品、劲爆音乐，还有整条街最友善的美女。",
                 "坐下来，请美女喝一杯，夜晚就开始了。进门时可爱，第三杯时危险。",
                 "想带她出去？问问吧台的 bar fine。"],
      hours: "营业时间", age: "仅限20岁以上", idTxt: "请携带身份证件",
      girlsKicker: "美女", girlsTitle: "今晚的*阵容*。", girlsSub: "真实的美女，真实的照片，都在酒吧拍摄。点击照片查看大图。",
      storiesKicker: "视频", storiesTitle: "走进*花园*。", storiesSub: "酒吧现场短视频，点击观看。", watch: "观看",
      findKicker: "位置", findTitle: "*Soi 6* 见。", address: "地址", openMaps: "在 Google 地图中打开",
      follow: "关注我们", tbc: "待确认", footer: "理性饮酒 · 仅限20岁以上 · 芭提雅 Soi 6"
    },
    th: {
      introLine: "ซอย 6 · พัทยา · 20+", enter: "เข้าสู่บาร์", skip: "ข้าม", sound: "เสียง",
      navHome: "หน้าแรก", navBar: "บาร์", navGirls: "สาวๆ", navStories: "วิดีโอ", navFind: "แผนที่", live: "LIVE",
      topBtn: "สาวๆ", openNow: "เปิดอยู่", closedNow: "ปิด", opensAt: "เปิด", closesAt: "ถึง", thaiTime: "เวลาไทย",
      tagline: "ความ *ลับ* ที่ดีที่สุดของซอย 6",
      heroSub: "แสงนีออน เพลงดัง และสาวๆ ที่น่ารักที่สุดในซอย 6 เข้ามาเลย เรากัดแค่นิดเดียว",
      ctaGirls: "ดูสาวๆ", ctaFind: "แผนที่", tiltHint: "ลองขยับมือถือดู",
      barKicker: "บาร์", barTitle: "หลัง *ประตู* นีออน",
      barLines: ["อยู่กลางซอย 6 หลังป้ายไฟนีออนสีชมพู เครื่องดื่มเย็นเจี๊ยบ เพลงดัง และสาวๆ ที่เป็นกันเองที่สุดในซอย",
                 "นั่งลง เลี้ยงดริงก์สาวๆ แล้วค่ำคืนก็เริ่มต้น น่ารักตอนเดินเข้ามา อันตรายตอนแก้วที่สาม",
                 "อยากพาเธอออกไป? ถามบาร์เรื่องบาร์ไฟน์"],
      hours: "เวลาเปิด", age: "20 ปีขึ้นไป", idTxt: "พกบัตรประชาชน",
      girlsKicker: "สาวๆ", girlsTitle: "สาวๆ *คืนนี้*", girlsSub: "สาวจริง รูปจริง ถ่ายในบาร์ แตะรูปเพื่อดูใหญ่",
      storiesKicker: "วิดีโอ", storiesTitle: "ข้างใน *การ์เดน*", storiesSub: "คลิปสั้นจากในบาร์ แตะเพื่อดู", watch: "ดู",
      findKicker: "แผนที่", findTitle: "เจอกันที่ *ซอย 6*", address: "ที่อยู่", openMaps: "เปิดใน Google Maps",
      follow: "ติดตามเรา", tbc: "รอยืนยัน", footer: "ดื่มอย่างรับผิดชอบ · 20 ปีขึ้นไป · ซอย 6 พัทยา"
    }
  }
};
