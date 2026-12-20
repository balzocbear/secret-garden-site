# Secret Garden · Soi 6 Pattaya

Site vitrine du bar Secret Garden (Soi 6, Pattaya), servi par Cloudflare Workers (dossier `public/`).
Chaque push sur `main` met le site en ligne tout seul.

## Modifier le contenu
Tout est dans `public/js/content.js` : horaires, adresse, lien Google Maps, lien LIVE, réseaux, photos des filles, vidéos, textes (EN / KO / JA / ZH / TH).
- Lien vide = bouton ou réseau caché.
- `todo: true` = badge « à confirmer » à côté de l'adresse.

## Effets
- Enseigne néon : le logo grésille et s'allume (intro, accueil, footer). Son : `assets/audio/neon-buzz.mp3`, joué seulement si le son est allumé.
- Accueil en relief : le décor, le logo et les photos bougent à la souris, au doigt et quand on penche le téléphone (`hero.tilt: false` pour couper).
- Porte 20+ (`js/agegate.js`) une fois par appareil ; en l'acceptant, la musique démarre avec le film.
