# Secret Garden · le site 💗

Tout ce que tu changes se trouve dans **un seul fichier : `js/content.js`**.
Ouvre-le avec un éditeur de texte (Notepad++, VS Code, ou même le Bloc-notes), change ce qui est entre guillemets, enregistre, recharge la page.

## 1. Voir le site chez toi
Double-clique sur `index.html` : il s'ouvre dans Chrome avec les vidéos.

## 2. Le bouton LIVE
Dans `content.js`, ligne `live:` : pour l'instant il ouvre YouTube. Remplace par le lien de ta chaîne ou de ton live quand tu l'as.
Tant que c'est vide, le bouton affiche « Live link coming soon ».

## 3. Textes, adresse, horaires, réseaux
- `address`, `hours`, `line` : les infos pratiques.
- `social` : colle tes liens Facebook, Instagram, TikTok, YouTube, X. Laisse `""` pour ceux que tu n'as pas.
- `text` : tous les textes du site en anglais (`en`), français (`fr`) et thaï (`th`).

## 4. Les photos des filles (dossier `assets/girls/`)
- Chaque fille a 2 fichiers : la grande photo (`girl-01.webp`) et la petite (`girl-01-s.webp`).
- Pour en ajouter une : mets ta photo dans `assets/girls/`, puis copie une ligne de la liste `girls` dans `content.js` et change le nom du fichier. Si tu n'as qu'une seule taille, mets le même nom dans `src` et `thumb`.
- `name` : le prénom affiché sur la carte (laisse `""` pour ne rien afficher).
- `barPhotos` : les 3 photos de la section The Bar.

## 5. Les stories (dossier `assets/stories/`)
- Une story = une vidéo `.mp4` verticale + une image (`poster`) affichée avant la lecture.
- Pour en ajouter une : dépose les 2 fichiers, puis copie une ligne de la liste `stories`.
- Garde des vidéos courtes et légères (moins de 5 Mo chacune) pour que le site reste rapide.

## 6. L'intro et l'accueil (dossier `assets/video/`)
- **Intro** : un petit film d'ouverture (~10 s, monté au tempo de la musique : un plan toutes les 2 s) : « Soi 6 · Pattaya » sur fond noir, puis la fille aux paillettes, le bar, la langue, le clin d'œil, et son sourire avec le logo et le bouton Entrer. Le sourire tourne ensuite en boucle. `intro.video` = version téléphone (`intro-phone.mp4`), `intro.videoWide` = version ordinateur 16:9 (`intro-pc.mp4`) ; le site choisit tout seul. `poster` / `posterWide` = l'image affichée si la vidéo ne charge pas. `loopFrom: 10` = la seconde où le logo arrive : n'y touche que si tu refais le montage. Le bouton « Skip » saute direct au logo, le bouton « Son » met la musique pendant le film. Au clic sur **Enter**, on plonge dans le fond du bar.
- `hero.video` : la vidéo du visage dans le cadre de l'accueil.
- `hero.bg` / `hero.bgWide` : le fond de l'accueil (téléphone / ordinateur), dans `assets/img/`.
- `background` : le fond de toute la page. **Le site choisit tout seul** : écran en hauteur (téléphone) = `fond-phone.webp` (9:16), écran en largeur (ordi) = `fond-pc.webp` (16:9). Dépose tes deux images dans `assets/img/` avec ces noms exacts. Tant qu'elles n'y sont pas, le fond de secours (`fond-bar.webp` / `fond-bar-large.webp`) s'affiche.
- `barPhotos` (3 photos) = la bande photomaton de la section The Bar, `barPolaroid` = le polaroid posé à côté.

**Astuce titres :** dans `content.js`, un mot entre `*étoiles*` s'écrit en rose, en écriture néon. Exemple : `"Behind the neon *door*."`

**Ouvert / fermé :** en haut de l'accueil, le cadre « Soi 6 · Pattaya » affiche tout seul « Open now » (vert) ou « Closed » (rouge) selon l'heure de Pattaya. Les heures se règlent dans `content.js` : `openFrom: 16` et `openUntil: 2`. Le texte affiché se change avec `openNow` / `closedNow` dans les textes.

**Polaroid :** le petit mot sous la photo se change avec `barPolaroidText` (ex. `"tonight ♥"`).

## 7. Les soirées
Dans `events` : copie-colle un bloc `{ ... }` pour en ajouter une. `hot: true` met la soirée en avant.

## 8. Le son
La musique démarre quand on touche **Enter** (ou le bouton **Son** pendant l'intro ; les navigateurs interdisent le son avant un clic). Mets `soundOn: false` pour qu'elle démarre coupée.

Tes fichiers son vont dans `assets/audio/` avec ces noms exacts :
- `intro-music.mp3` : le morceau (calé sur le film, le gros son tombe sur le logo à 0:10, puis il tourne en boucle entre `loopStart` et `loopEnd`)
- `voix-secret-garden.mp3` : la voix qui chuchote « Secret Garden » quand le logo arrive
- `ambiance-bar.mp3` : le fond sonore du bar, tout doux

Ils sont déjà en place : la musique « Silken Shadows » (120 BPM) est calée sur le film, chaque plan change sur un temps fort et le gros son tombe pile avec le logo. La voix chuchote « Secret… » sur le dernier plan et « Garden » avec le logo, la musique baisse un peu pendant qu'elle parle. Après l'intro, le morceau tourne en boucle sur 8 mesures. Si le film rame sur un téléphone, la musique se recale toute seule en douceur (fondu, au plus une fois toutes les 3 s), et un limiteur l'empêche de saturer.

Si tu changes un fichier, garde le même nom. Tant qu'un fichier manque, le site joue sa musique de secours. Les volumes, le calage (`offset`, `voiceAt`) et la boucle se règlent dans `sound` de `content.js`.
Quand quelqu'un regarde une story, la musique se coupe et revient à la fermeture.

## 9. Mettre en ligne sur Cloudflare
1. Va sur dash.cloudflare.com → **Workers & Pages** → **Create** → onglet **Pages** → **Upload assets**.
2. Donne un nom au projet (ex. `secret-garden-soi6`).
3. Glisse **le dossier du site entier** et clique sur **Deploy**.
4. Pour une mise à jour : même projet → **Create deployment** → tu glisses à nouveau le dossier.
5. Ton nom de domaine : onglet **Custom domains** du projet.
