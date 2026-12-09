# 🎅 Mission Sauvetage de Noël / Christmas Rescue Mission

Jeu web d'escape game familial, **conçu pour PC (clavier + souris)**.
Tous les textes sont affichés **en même temps en français et en anglais** : le français en principal, l'anglais juste en dessous, en italique doré.
HTML5 / CSS3 / JavaScript (ES Modules) pur, aucune dépendance, tous les chemins sont relatifs (`./…`) : prêt pour GitHub Pages.

## Lancer le jeu

Les ES Modules ne se chargent pas en `file://` : il faut un petit serveur local (le lecteur YouTube a lui aussi besoin d'une vraie adresse `http(s)://`).

- **VS Code** : extension *Live Server* → clic droit sur `index.html` → *Open with Live Server*
- **Python** : `python -m http.server 8000` puis http://localhost:8000
- **Node** : `npx serve .`
- **GitHub Pages** : pousser le dossier tel quel, puis *Settings → Pages → Deploy from a branch*.

## Déroulé

| # | Étape | Fichier | Objectif |
|---|---|---|---|
| 🎬 | Cinématique d'introduction | `js/intro.js` | Les lutins volent une roue du traîneau (bouton « Passer / Skip » ou touche `Échap`) |
| 1 | Course vers le Relais des Elfes | `js/game1-santarun.js` | Courir 250 m (≈ 27 s) en sautant (`Espace`, `↑`, clic) |
| 2 | La Cuisine des Carottes | `js/game2-carrots.js` | Servir 10 carottes dorées (clic ou `1`-`4`), max 2 brûlées |
| 3 | La Porte de l'Usine de Jouets | `js/game3-doorcode.js` | Saisir le code à 6 chiffres (aucun indice à l'écran) |
| 4 | Curage & Pompage de la Logistique | `js/game4-pumping.js` | Hydrocurer 2 bouchons, aligner la grille 5×5, lancer la pompe |
| 🎁 | Récompense | `js/main.js` | Décollage du traîneau + bouton « 🎬 Découvrir la récompense / Watch Reward » (vidéo YouTube) |

La cinématique se joue à chaque **nouvelle partie** : bouton « Jouer » sans sauvegarde, ou « Recommencer à zéro ».

## Configurer la vidéo YouTube de fin

La vidéo de récompense est une vidéo **YouTube**. Elle s'ouvre dans un lecteur intégré `youtube-nocookie.com`, avec lecture automatique et sans suggestions en fin de vidéo.

1. Ouvrez `js/main.js` et modifiez **la toute première ligne** :

   ```js
   const YOUTUBE_VIDEO_ID = "dQw4w9WgXcQ";
   ```

2. Remplacez `dQw4w9WgXcQ` par l'**identifiant** de votre vidéo. C'est le code de 11 caractères qui figure dans son adresse :

   | Adresse YouTube | Identifiant à copier |
   |---|---|
   | `https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42s` | ce qui suit `v=`, jusqu'au `&` éventuel → `dQw4w9WgXcQ` |
   | `https://youtu.be/dQw4w9WgXcQ?si=abc123` | ce qui suit `youtu.be/`, avant le `?` → `dQw4w9WgXcQ` |
   | `https://www.youtube.com/shorts/dQw4w9WgXcQ` | ce qui suit `shorts/` → `dQw4w9WgXcQ` |

3. Pour **ne pas afficher de vidéo**, laissez l'identifiant vide : `const YOUTUBE_VIDEO_ID = "";`. Le bouton affiche alors un message final de félicitations, sans lecteur.

Conseils :
- La vidéo doit être **publique** ou **non répertoriée** (une vidéo privée ne se lit pas), et son auteur ne doit pas avoir désactivé l'intégration.
- La musique du jeu est coupée pendant la vidéo. Elle reprend à la fermeture du lecteur (✕ ou `Échap`).
- Testez via un serveur local ou GitHub Pages : ouvert en `file://`, le lecteur YouTube peut refuser de se charger.

## Préparation de l'escape game

- Écrivez le code de la porte sur un **post-it physique** caché dans la pièce (voir le spoiler ci-dessous). À chaque erreur, le digicode affiche le même message : « Accès refusé ! Quelqu'un de haut placé pourrait accéder. Le mot de passe doit être dans un endroit restreint. »
- Choisissez la vidéo de récompense (section ci-dessus).

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | Écrans, HUD (étapes, son, relance d'épreuve), modales |
| `css/style.css` | Direction artistique, affichage bilingue, animations |
| `js/i18n.js` | Dictionnaire FR / EN centralisé + rendu bilingue simultané |
| `js/intro.js` | Cinématique d'introduction (SVG animé en CSS + bruitages) |
| `js/audio.js` | Synthé Web Audio (bruitages + Jingle Bells), mute persistant |
| `js/main.js` | ID YouTube, machine à états, sauvegarde `localStorage`, transitions narratives, confettis, récompense |

## Réglages rapides

- Vidéo de fin : `YOUTUBE_VIDEO_ID`, ligne 1 de `js/main.js`
- Distance de la course : `TARGET_M` dans `js/game1-santarun.js`
- Objectifs cuisine : `TOTAL` et `MAX_BURNT` dans `js/game2-carrots.js`
- Code de la porte : `SECRET` dans `js/game3-doorcode.js`
- Ajouter ou modifier un texte : `js/i18n.js`, avec la même clé dans `fr` et `en`. L'attribut HTML `data-i18n-mode` choisit la mise en page : `stack` (anglais dessous, par défaut), `inline` (« FR / EN », pour les petits boutons) ou `cols` (deux colonnes).
- Remise à zéro manuelle : supprimer les clés `mission-sauvetage-noel:*` du `localStorage`

<details>
<summary>🔐 Code de la porte (spoiler, pour l'organisateur)</summary>

`241226`
</details>
