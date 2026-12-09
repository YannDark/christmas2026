/* =========================================================
   i18n.js — Dictionnaire centralisé FR / EN + moteur de traduction
   ---------------------------------------------------------
   Affichage BILINGUE SIMULTANÉ : le français est le texte principal,
   l'anglais est rendu juste en dessous (ou après « / » en ligne).

   Utilisation dans le HTML :
     data-i18n="clé"                → texte FR + EN
     data-i18n-html="clé"           → HTML FR + EN (textes du dictionnaire uniquement)
     data-i18n-params='{"n":3}'     → paramètres {n} interpolés
     data-i18n-mode="stack|inline|cols"
                                    → stack  : EN sous le FR (défaut)
                                      inline : « FR / EN » (petits boutons, étiquettes)
                                      cols   : FR à gauche, EN à droite
     data-i18n-attr="title:clé;aria-label:clé2"  → attribut « FR / EN »
   Une valeur tableau = variantes (choisies via le paramètre {i}) ;
   le même index est utilisé en FR et en EN.
   ========================================================= */

const DICT = {
  fr: {
    /* ---------- HUD ---------- */
    "doc.title": "Mission Sauvetage de Noël · Christmas Rescue Mission",
    "hud.title": "Mission Sauvetage de Noël",
    "hud.home": "Retour à l'accueil",
    "hud.progress": "Progression",
    "hud.step1": "Course",
    "hud.step2": "Cuisine",
    "hud.step3": "Porte",
    "hud.step4": "Pompage",
    "hud.step5": "Surprise",
    "hud.stepGo": "Aller à cette étape",
    "hud.stepLocked": "Étape verrouillée",
    "hud.restart": "↻ Recommencer l'épreuve",
    "hud.restartTitle":
      "Relancer l'épreuve en cours sans perdre la progression",
    "hud.mute": "Couper le son",
    "hud.unmute": "Activer le son",
    "hud.locked":
      "🔒 Les lutins ont verrouillé cette épreuve : termine d'abord la précédente !",
    "toast.restarted":
      "↻ Épreuve relancée — ta progression globale est conservée.",
    "toast.reset":
      "🧹 Tout est remis à zéro. Les lutins préparent déjà leurs farces… Bonne chance !",

    /* ---------- Accueil ---------- */
    "home.kicker": "★ Opération spéciale du Pôle Nord ★",
    "home.title1": "Mission",
    "home.title2": "Sauvetage de Noël",
    "home.story":
      "<span class='para'><strong>Alerte rouge au Pôle Nord !</strong> Juste avant le grand départ, des lutins farceurs ont saboté le traîneau du Père Noël en lui retirant une roue !</span><span class='para'>Aide le Père Noël à relever les <strong>4 épreuves</strong> pour réparer le traîneau, charger les cadeaux et sauver Noël.</span>",
    "home.play": "▶ Jouer",
    "home.continue": "▶ Continuer l'aventure",
    "home.reset": "↺ Recommencer à zéro",
    "home.meta":
      "4 épreuves · environ 10 minutes · 🖱️ souris + ⌨️ clavier · 🔊 son conseillé",
    "home.progress": "Progression sauvegardée : {n} / 4 épreuves réussies",
    "home.done": "🎉 Mission accomplie ! La surprise t'attend toujours.",
    "home.smallScreen":
      "💻 Ce jeu est conçu pour un ordinateur (clavier + souris) : agrandis la fenêtre pour un meilleur confort.",

    /* ---------- En-têtes d'épreuves ---------- */
    "g1.kicker": "Épreuve 1 / 4 · Course",
    "g1.title": "Course vers le Relais des Elfes",
    "g1.story":
      "Sans traîneau, le Père Noël doit courir à pied jusqu'à l'atelier-restaurant des elfes pour trouver de l'aide… et une roue de rechange !",
    "g1.help":
      "Saute avec <span class='kbd'>Espace</span>, <span class='kbd'>↑</span> ou le <span class='kbd'>clic gauche</span>. Maintiens pour sauter plus haut.",
    "g2.kicker": "Épreuve 2 / 4 · Cuisine",
    "g2.title": "La Cuisine des Carottes",
    "g2.story":
      "Les elfes cuisiniers veulent bien donner une roue de rechange… à condition que le Père Noël les aide à surveiller la cuisson des carottes des rennes !",
    "g2.help":
      "Clique sur une poêle (ou touches <span class='kbd'>1</span> à <span class='kbd'>4</span>) dès que la carotte est <strong>dorée</strong>. Sers-en 10 sans en brûler plus de 2.",
    "g3.kicker": "Épreuve 3 / 4 · Sécurité",
    "g3.title": "La Porte de l'Usine de Jouets",
    "g3.story":
      "Roue revissée, le traîneau file vers l'usine de jouets… mais la grande porte blindée est verrouillée par un digicode de sécurité !",
    "g3.help":
      "Saisis le code à 6 chiffres à la souris ou au clavier (<span class='kbd'>0-9</span>, <span class='kbd'>Retour arrière</span>, <span class='kbd'>Entrée</span>).",
    "g4.kicker": "Épreuve 4 / 4 · Logistique",
    "g4.title": "Curage & Pompage de la Logistique",
    "g4.story":
      "Dans l'usine, les lutins ont saboté le réseau pneumatique qui envoie les cadeaux vers la hotte du traîneau. C'est un travail pour les pros de l'assainissement !",
    "g4.help":
      "① Cure les bouchons · ② Aligne les conduits · ③ Démarre la pompe de relevage.",

    /* ---------- Épreuve 1 : course ---------- */
    "run.progress": "Distance parcourue",
    "run.canvas": "Course du Père Noël dans la neige",
    "run.readyTitle": "Prêt à courir ?",
    "run.readyText":
      "Rejoins le <strong>Relais des Elfes</strong> à <strong>250 m</strong> en sautant par-dessus les sapins, les cadeaux et les lutins en luge !",
    "run.go": "▶ Partir !",
    "run.or": "ou appuie sur <span class='kbd'>Espace</span> / clic gauche",
    "run.oopsTitle": "Oups ! 💥",
    "run.oops.tree": [
      "Le Père Noël a fait un câlin un peu trop appuyé à un sapin. 🎄",
      "Boum ! Des aiguilles de pin jusque dans la barbe !",
    ],
    "run.oops.gift": [
      "Patatras ! Un cadeau surprise… dans les tibias ! 🎁",
      "Le Père Noël a trébuché sur sa propre livraison. Classique.",
    ],
    "run.oops.elf": [
      "Le lutin en luge a gagné cette manche ! Wiiiii ! 🛷",
      "Strike ! Le lutin sur sa luge n'a pas freiné…",
    ],
    "run.oops.any": [
      "Ho ho ho… aïe ! Même le Père Noël a besoin d'un peu d'élan.",
      "La Mère Noël va encore devoir recoudre le pantalon ! 🧵",
    ],
    "run.oopsDist": "Distance parcourue : {m} m sur {total} m",
    "run.retry": "↻ Recommencer l'épreuve",
    "run.retryHint": "(ou <span class='kbd'>Espace</span> pour repartir)",
    "run.tip":
      "Astuce : maintiens le saut pour aller plus haut, relâche tôt pour un petit bond.",
    "run.milestone": "⛄ {m} m ! Encore {left} m, Père Noël !",
    "run.inSight": "🏁 Le Relais des Elfes est en vue !",
    "run.arrived": "🚪 Toc toc ! Le Père Noël arrive au Relais des Elfes !",
    "run.innSign": "RELAIS DES ELFES",

    /* ---------- Épreuve 2 : carottes ---------- */
    "kit.readyTitle": "En cuisine, Père Noël !",
    "kit.readyText":
      "Les carottes passent de <b>crues</b> à <b class='txt-gold'>dorées</b>, puis <b>fumantes</b>… et enfin <b>carbonisées</b> ! Clique sur la poêle (ou touche <span class='kbd'>1</span>–<span class='kbd'>4</span>) quand la carotte est dorée.",
    "kit.start": "🍳 Allumer les fourneaux",
    "kit.served": "Servies",
    "kit.burnt": "Brûlées",
    "kit.servedCount": "{n} / {total}",
    "kit.burntCount": "{n} / {max} max",
    "kit.dish": "Le plat des rennes",
    "kit.state.empty": "Vide",
    "kit.state.raw": "Crue",
    "kit.state.golden": "Prête !",
    "kit.state.smoking": "Danger !",
    "kit.state.burnt": "Carbonisée",
    "kit.legend.raw": "Crue",
    "kit.legend.golden": "Dorée : prête !",
    "kit.legend.smoking": "Fumante : danger !",
    "kit.legend.burnt": "Carbonisée",
    "kit.panLabel": "Poêle {n}",
    "kit.chefName": "Chef Pistache",
    "chef.intro":
      "Bienvenue en cuisine ! Mes rennes adorent les carottes bien dorées… pas trop cuites !",
    "chef.idle": [
      "Surveille bien la couleur, Père Noël !",
      "Une carotte dorée, c'est une carotte heureuse.",
      "Les rennes ont faim, on accélère !",
    ],
    "chef.serve": [
      "Parfait ! Dorée à point ! 👌",
      "Magnifique ! Les rennes vont adorer.",
      "Hop, dans le plat ! Bravo !",
      "Quelle cuisson ! Tu as fait l'école des chefs ?",
    ],
    "chef.raw": [
      "Elle est encore crue ! Patience…",
      "Pas si vite ! Les rennes n'aiment pas le croquant.",
    ],
    "chef.smoke": [
      "Ouf, sauvée de justesse… mais trop cuite pour les rennes : poubelle !",
      "Trop tard pour servir celle-là, mais au moins elle n'a pas brûlé !",
    ],
    "chef.empty": "Cette poêle est vide, voyons !",
    "chef.burnt": "Hmm, j'ai comme une impression de déjà-vu...",
    "chef.win": "Bravo, chef ! 10 carottes dorées : marché conclu !",
    "kit.failTitle": "Le chef s'arrache le bonnet ! 🔥",
    "kit.failText":
      "Trop de carottes carbonisées… Les rennes boudent dans leur coin. On recommence ?",
    "kit.retry": "↻ Recommencer l'épreuve",

    /* ---------- Épreuve 3 : porte ---------- */
    "door.sign": "USINE DE JOUETS",
    "door.warning": "ACCÈS RÉSERVÉ — CODE OBLIGATOIRE",
    "door.panel": "Accès sécurisé",
    "door.status.locked": "VERROUILLÉ",
    "door.status.denied": "REFUSÉ",
    "door.status.open": "OUVERT",
    "door.prompt": "Saisis le code de sécurité à 6 chiffres.",
    "door.clear": "⌫ Effacer",
    "door.ok": "✔ Valider",
    "door.short": "Code incomplet : il manque {n} chiffre(s).",
    "door.max": "6 chiffres maximum ! Valide ou efface.",
    "door.cleared": "Code effacé. On reprend calmement…",
    "door.denied":
      "Accès refusé ! Quelqu'un de haut placé pourrait accéder. Le mot de passe doit être dans un endroit restreint.",
    "door.granted": "✅ Accès autorisé ! Déverrouillage de la porte…",
    "door.keypad": "Digicode de la porte",
    "door.screen": "Code saisi",

    /* ---------- Épreuve 4 : pompage ---------- */
    "pump.station": "Station de relevage PR-01",
    "pump.step1": "Hydrocurage",
    "pump.step2": "Conduits",
    "pump.step3": "Pompe",
    "pump.p1Title": "Phase 1 · Hydrocurage haute pression",
    "pump.p1Text":
      "Deux sections du réseau sont bouchées par de la graisse et des lingettes de lutins ! Clique <strong>3 fois rapidement</strong> sur chaque bouchon pour l'hydrocurer.",
    "pump.section": "Section {n}",
    "pump.clog": "Bouchon : graisse + lingettes",
    "pump.hits": "💦 {n} / 3",
    "pump.clear": "Débouchée ✔",
    "pump.reform": "Trop lent ! Le bouchon se reforme…",
    "pump.sectionDone": "💦 Pschhhh ! Section {n} débouchée !",
    "pump.p1Done": "Conduits curés ! Place à l'alignement…",
    "pump.p2Title": "Phase 2 · Alignement des conduits",
    "pump.p2Text":
      "Clique sur les tuyaux pour les pivoter de 90° et relie la <strong>cuve d'aspiration</strong> à la <strong>hotte du traîneau</strong>. Les conduits raccordés s'illuminent.",
    "pump.tank": "Cuve d'aspiration",
    "pump.hopper": "Hotte du traîneau",
    "pump.connected": "Circuit complet ! La pompe de relevage est prête.",
    "pump.p3Title": "Phase 3 · Pompe de relevage",
    "pump.button": "ACTIVER LA POMPE DE RELEVAGE",
    "pump.waiting": "Circuit incomplet : pompe verrouillée.",
    "pump.locked": "Termine d'abord l'hydrocurage !",
    "pump.gauge": "Pression",
    "pump.unit": "bar",
    "pump.running": "Mise en pression… aspiration des cadeaux !",
    "pump.win":
      "Quel débit ! Même les pros du curage et du pompage n'auraient pas fait mieux !",
    "pump.tile": "Tuyau ligne {r}, colonne {c}",

    /* ---------- Fin d'épreuve (transitions narratives) ---------- */
    "clear.kicker": "Épreuve réussie !",
    "clear.1.title": "Arrivé au Relais des Elfes !",
    "clear.1.text":
      "Essoufflé mais ravi, le Père Noël pousse la porte de l'atelier-restaurant des elfes. Ça sent bon la soupe… et la carotte !",
    "clear.1.next": "Épreuve 2 : En cuisine →",
    "clear.2.title": "Marché conclu : voici la roue !",
    "clear.2.text":
      "Les elfes cuisiniers remettent la roue de rechange au Père Noël. Il la revisse, remonte dans son traîneau et file vers l'usine de jouets !",
    "clear.2.next": "Épreuve 3 : La porte de l'usine →",
    "clear.3.title": "Porte déverrouillée !",
    "clear.3.text":
      "La grande porte blindée s'ouvre dans un nuage de vapeur. À l'intérieur, catastrophe : le réseau d'évacuation des cadeaux est bouché !",
    "clear.3.next": "Épreuve 4 : Curage & pompage →",
    "clear.4.title": "Quel débit !",
    "clear.4.text":
      "Même les pros du curage et du pompage n'auraient pas fait mieux ! Tous les cadeaux filent dans la hotte du traîneau.",
    "clear.4.next": "Voir le décollage 🚀",

    /* ---------- Confirmation ---------- */
    "confirm.title": "Tout recommencer ?",
    "confirm.text":
      "Ta progression sera effacée et les lutins recommenceront leurs farces… Tu es sûr·e ?",
    "confirm.no": "Non, je garde",
    "confirm.yes": "Oui, on repart !",

    /* ---------- Victoire & vidéo ---------- */
    "victory.kicker": "★ Mission accomplie ★",
    "victory.title": "Noël est sauvé !",
    "victory.text":
      "Roue revissée, porte ouverte, cadeaux pompés jusqu'à la hotte : le traîneau chargé décolle dans le ciel étoilé ! Les lutins farceurs promettent d'être sages… jusqu'à l'année prochaine.",
    "victory.video": "🎬 Découvrir la récompense",
    "victory.replay": "↺ Rejouer l'aventure",
    "video.label": "Récompense du Père Noël",
    "video.close": "Fermer la vidéo",
    "video.congratsTitle": "🎉 Bravo, mission accomplie !",
    "video.congratsText":
      "Le Père Noël vous remercie du fond du cœur : grâce à vous, tous les cadeaux seront livrés à temps. Joyeux Noël à toute la famille !",
    "video.ok": "Joyeux Noël ! 🎄",

    /* ---------- Cinématique d'introduction ---------- */
    "intro.label": "Cinématique d'introduction",
    "intro.kicker": "Prologue · Le sabotage",
    "intro.skip": "Passer ⏭",
    "intro.go": "▶ C'est parti !",
    "intro.c1":
      "Nuit de Noël au Pôle Nord. Le traîneau est garé dans la neige, prêt pour la grande tournée…",
    "intro.c2":
      "Mais qui s'approche sur la pointe des pieds ? Des lutins farceurs !",
    "intro.c3":
      "Crac ! Ils dévissent une roue… et s'enfuient en gloussant avec !",
    "intro.c4": "« Ho ho ho ! C'est l'heure du grand départ ! »",
    "intro.c5": "« Mais… ? Mon traîneau penche ! Il manque une roue ! »",
    "intro.c6":
      "Une seule solution : courir jusqu'au Relais des Elfes pour trouver une roue de rechange !",
  },

  en: {
    /* ---------- HUD ---------- */
    "doc.title": "Mission Sauvetage de Noël · Christmas Rescue Mission",
    "hud.title": "Christmas Rescue Mission",
    "hud.home": "Back to home",
    "hud.progress": "Progress",
    "hud.step1": "Run",
    "hud.step2": "Kitchen",
    "hud.step3": "Door",
    "hud.step4": "Pumping",
    "hud.step5": "Surprise",
    "hud.stepGo": "Go to this step",
    "hud.stepLocked": "Locked step",
    "hud.restart": "↻ Restart challenge",
    "hud.restartTitle":
      "Restart the current challenge without losing your progress",
    "hud.mute": "Mute sound",
    "hud.unmute": "Unmute sound",
    "hud.locked":
      "🔒 The elves locked this challenge: finish the previous one first!",
    "toast.restarted": "↻ Challenge restarted — your overall progress is kept.",
    "toast.reset":
      "🧹 Everything has been reset. The elves are already plotting new pranks… Good luck!",

    /* ---------- Home ---------- */
    "home.kicker": "★ North Pole special operation ★",
    "home.title1": "Christmas",
    "home.title2": "Rescue Mission",
    "home.story":
      "<span class='para'><strong>Red alert at the North Pole!</strong> Right before the big departure, mischievous elves sabotaged Santa's sleigh by removing one of its wheels!</span><span class='para'>Help Santa beat the <strong>4 challenges</strong> to repair the sleigh, load the presents and save Christmas.</span>",
    "home.play": "▶ Play",
    "home.continue": "▶ Continue",
    "home.reset": "↺ Reset",
    "home.meta":
      "4 challenges · about 10 minutes · 🖱️ mouse + ⌨️ keyboard · 🔊 sound recommended",
    "home.progress": "Progress saved: {n} / 4 challenges completed",
    "home.done": "🎉 Mission complete! The surprise is still waiting for you.",
    "home.smallScreen":
      "💻 This game is designed for a computer (keyboard + mouse): enlarge the window for the best experience.",

    /* ---------- Challenge headers ---------- */
    "g1.kicker": "Challenge 1 / 4 · Run",
    "g1.title": "Race to the Elves' Inn",
    "g1.story":
      "Without his sleigh, Santa must run on foot to the elves' workshop-restaurant to find help… and a spare wheel!",
    "g1.help":
      "Jump with <span class='kbd'>Space</span>, <span class='kbd'>↑</span> or <span class='kbd'>left click</span>. Hold to jump higher.",
    "g2.kicker": "Challenge 2 / 4 · Kitchen",
    "g2.title": "The Carrot Kitchen",
    "g2.story":
      "The elf cooks will happily give Santa a spare wheel… as long as he helps them watch over the reindeer's carrots!",
    "g2.help":
      "Click a pan (or press <span class='kbd'>1</span> to <span class='kbd'>4</span>) as soon as the carrot is <strong>golden</strong>. Serve 10 without burning more than 2.",
    "g3.kicker": "Challenge 3 / 4 · Security",
    "g3.title": "The Toy Factory Door",
    "g3.story":
      "Wheel back on, the sleigh races to the toy factory… but the big armoured door is locked by a security keypad!",
    "g3.help":
      "Enter the 6-digit code with the mouse or keyboard (<span class='kbd'>0-9</span>, <span class='kbd'>Backspace</span>, <span class='kbd'>Enter</span>).",
    "g4.kicker": "Challenge 4 / 4 · Logistics",
    "g4.title": "Logistics Jetting & Pumping",
    "g4.story":
      "Inside the factory, the elves sabotaged the pneumatic network that sends presents to the sleigh's hopper. This is a job for the drainage pros!",
    "g4.help": "① Jet the clogs · ② Align the pipes · ③ Start the lift pump.",

    /* ---------- Challenge 1: run ---------- */
    "run.progress": "Distance covered",
    "run.canvas": "Santa running through the snow",
    "run.readyTitle": "Ready to run?",
    "run.readyText":
      "Reach the <strong>Elves' Inn</strong> at <strong>250 m</strong> by jumping over fir trees, presents and sledging elves!",
    "run.go": "▶ Go!",
    "run.or": "or press <span class='kbd'>Space</span> / left click",
    "run.oopsTitle": "Oops! 💥",
    "run.oops.tree": [
      "Santa gave a fir tree a slightly too enthusiastic hug. 🎄",
      "Bonk! Pine needles all the way into the beard!",
    ],
    "run.oops.gift": [
      "Whoops! A surprise present… right in the shins! 🎁",
      "Santa tripped over his own delivery. A classic.",
    ],
    "run.oops.elf": [
      "The sledging elf wins this round! Wheeee! 🛷",
      "Strike! The elf on the sledge forgot to brake…",
    ],
    "run.oops.any": [
      "Ho ho ho… ouch! Even Santa needs a run-up.",
      "Mrs. Claus will have to mend those trousers again! 🧵",
    ],
    "run.oopsDist": "Distance covered: {m} m of {total} m",
    "run.retry": "↻ Restart challenge",
    "run.retryHint": "(or <span class='kbd'>Space</span> to run again)",
    "run.tip": "Tip: hold jump to go higher, release early for a small hop.",
    "run.milestone": "⛄ {m} m! {left} m to go, Santa!",
    "run.inSight": "🏁 The Elves' Inn is in sight!",
    "run.arrived": "🚪 Knock knock! Santa reaches the Elves' Inn!",
    "run.innSign": "ELVES' INN",

    /* ---------- Challenge 2: carrots ---------- */
    "kit.readyTitle": "Into the kitchen, Santa!",
    "kit.readyText":
      "Carrots go from <b>raw</b> to <b class='txt-gold'>golden</b>, then <b>smoking</b>… and finally <b>charred</b>! Click the pan (or press <span class='kbd'>1</span>–<span class='kbd'>4</span>) when the carrot is golden.",
    "kit.start": "🍳 Light the stoves",
    "kit.served": "Served",
    "kit.burnt": "Burnt",
    "kit.servedCount": "{n} / {total}",
    "kit.burntCount": "{n} / {max} max",
    "kit.dish": "The reindeer's dish",
    "kit.state.empty": "Empty",
    "kit.state.raw": "Raw",
    "kit.state.golden": "Ready!",
    "kit.state.smoking": "Danger!",
    "kit.state.burnt": "Charred",
    "kit.legend.raw": "Raw",
    "kit.legend.golden": "Golden: ready!",
    "kit.legend.smoking": "Smoking: danger!",
    "kit.legend.burnt": "Charred",
    "kit.panLabel": "Pan {n}",
    "kit.chefName": "Chef Pistachio",
    "chef.intro":
      "Welcome to my kitchen! My reindeer love nicely golden carrots… not overcooked!",
    "chef.idle": [
      "Keep an eye on the colour, Santa!",
      "A golden carrot is a happy carrot.",
      "The reindeer are hungry, speed it up!",
    ],
    "chef.serve": [
      "Perfect! Golden to a tee! 👌",
      "Gorgeous! The reindeer will love it.",
      "Into the dish! Well done!",
      "What a cook! Did you go to chef school?",
    ],
    "chef.raw": [
      "It's still raw! Patience…",
      "Not so fast! Reindeer don't like it crunchy.",
    ],
    "chef.smoke": [
      "Phew, saved just in time… but too cooked for the reindeer: into the bin!",
      "Too late to serve that one, but at least it didn't burn!",
    ],
    "chef.empty": "That pan is empty, silly!",
    "chef.burnt": "Hmm, seems like I've seen this before...",
    "chef.win": "Bravo, chef! 10 golden carrots: it's a deal!",
    "kit.failTitle": "The chef is tearing his hat off! 🔥",
    "kit.failText":
      "Too many charred carrots… The reindeer are sulking in the corner. Try again?",
    "kit.retry": "↻ Restart challenge",

    /* ---------- Challenge 3: door ---------- */
    "door.sign": "TOY FACTORY",
    "door.warning": "RESTRICTED ACCESS — CODE REQUIRED",
    "door.panel": "Secure access",
    "door.status.locked": "LOCKED",
    "door.status.denied": "DENIED",
    "door.status.open": "OPEN",
    "door.prompt": "Enter the 6-digit security code.",
    "door.clear": "⌫ Clear",
    "door.ok": "✔ Enter",
    "door.short": "Incomplete code: {n} digit(s) missing.",
    "door.max": "6 digits maximum! Enter or clear.",
    "door.cleared": "Code cleared. Let's start again calmly…",
    "door.denied":
      "Access denied! Someone high up might have access. The password must be in a restricted place.",
    "door.granted": "✅ Access granted! Unlocking the door…",
    "door.keypad": "Door keypad",
    "door.screen": "Entered code",

    /* ---------- Challenge 4: pumping ---------- */
    "pump.station": "Lift station PR-01",
    "pump.step1": "Jetting",
    "pump.step2": "Pipes",
    "pump.step3": "Pump",
    "pump.p1Title": "Phase 1 · High-pressure jetting",
    "pump.p1Text":
      "Two pipe sections are clogged with grease and elf wipes! Click each clog <strong>3 times quickly</strong> to blast it with the water jetter.",
    "pump.section": "Section {n}",
    "pump.clog": "Clog: grease + wipes",
    "pump.hits": "💦 {n} / 3",
    "pump.clear": "Cleared ✔",
    "pump.reform": "Too slow! The clog is re-forming…",
    "pump.sectionDone": "💦 Pssshhh! Section {n} is clear!",
    "pump.p1Done": "Pipes jetted! Now let's align them…",
    "pump.p2Title": "Phase 2 · Pipe alignment",
    "pump.p2Text":
      "Click the pipes to rotate them 90° and connect the <strong>suction tank</strong> to the <strong>sleigh hopper</strong>. Connected pipes light up.",
    "pump.tank": "Suction tank",
    "pump.hopper": "Sleigh hopper",
    "pump.connected": "Circuit complete! The lift pump is ready.",
    "pump.p3Title": "Phase 3 · Lift pump",
    "pump.button": "START LIFT PUMP",
    "pump.waiting": "Circuit incomplete: pump locked.",
    "pump.locked": "Finish the jetting first!",
    "pump.gauge": "Pressure",
    "pump.unit": "bar",
    "pump.running": "Pressurising… sucking up the presents!",
    "pump.win":
      "What a flow rate! Even the jetting and pumping pros couldn't have done better!",
    "pump.tile": "Pipe row {r}, column {c}",

    /* ---------- Challenge complete (story transitions) ---------- */
    "clear.kicker": "Challenge complete!",
    "clear.1.title": "Made it to the Elves' Inn!",
    "clear.1.text":
      "Out of breath but delighted, Santa pushes open the door of the elves' workshop-restaurant. It smells of soup… and carrots!",
    "clear.1.next": "Challenge 2: Into the kitchen →",
    "clear.2.title": "Deal! Here's your wheel!",
    "clear.2.text":
      "The elf cooks hand the spare wheel to Santa. He bolts it on, climbs back into his sleigh and races off to the toy factory!",
    "clear.2.next": "Challenge 3: The factory door →",
    "clear.3.title": "Door unlocked!",
    "clear.3.text":
      "The big armoured door slides open in a cloud of steam. Inside, disaster: the present delivery network is clogged!",
    "clear.3.next": "Challenge 4: Jetting & pumping →",
    "clear.4.title": "What a flow rate!",
    "clear.4.text":
      "Even the jetting and pumping pros couldn't have done better! Every present is rushing into the sleigh's hopper.",
    "clear.4.next": "Watch the take-off 🚀",

    /* ---------- Confirmation ---------- */
    "confirm.title": "Start over?",
    "confirm.text":
      "Your progress will be erased and the elves will start their pranks all over again… Are you sure?",
    "confirm.no": "No, keep it",
    "confirm.yes": "Yes, let's go!",

    /* ---------- Victory & video ---------- */
    "victory.kicker": "★ Mission accomplished ★",
    "victory.title": "Christmas is saved!",
    "victory.text":
      "Wheel back on, door open, presents pumped all the way to the hopper: the loaded sleigh takes off into the starry sky! The mischievous elves promise to behave… until next year.",
    "victory.video": "🎬 Watch Reward",
    "victory.replay": "↺ Play again",
    "video.label": "Santa's reward",
    "video.close": "Close video",
    "video.congratsTitle": "🎉 Well done, mission accomplished!",
    "video.congratsText":
      "Santa thanks you from the bottom of his heart: thanks to you, every present will be delivered on time. Merry Christmas to the whole family!",
    "video.ok": "Merry Christmas! 🎄",

    /* ---------- Intro cutscene ---------- */
    "intro.label": "Intro cutscene",
    "intro.kicker": "Prologue · The sabotage",
    "intro.skip": "Skip ⏭",
    "intro.go": "▶ Let's go!",
    "intro.c1":
      "Christmas Eve at the North Pole. The sleigh is parked in the snow, ready for the big round…",
    "intro.c2": "But who's tiptoeing over there? Mischievous elves!",
    "intro.c3": "Crack! They unscrew a wheel… and run off giggling with it!",
    "intro.c4": "“Ho ho ho! Time for the big departure!”",
    "intro.c5": "“Wait…? My sleigh is tilting! A wheel is missing!”",
    "intro.c6":
      "Only one way out: run to the Elves' Inn to find a spare wheel!",
  },
};

/* =========================================================
   Moteur bilingue
   ========================================================= */

const LANGS = ["fr", "en"];

function parseParams(raw) {
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function escapeHtml(str) {
  return String(str).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
}

/** Traduit une clé dans une langue donnée (FR par défaut). Les tableaux sont des variantes indexées par params.i */
export function t(key, params = {}, lang = "fr") {
  let v = DICT[lang]?.[key];
  if (v === undefined) v = DICT.fr[key];
  if (v === undefined) return key;
  if (Array.isArray(v)) {
    const i = Number(params?.i) || 0;
    v = v[((i % v.length) + v.length) % v.length];
  }
  return String(v).replace(/\{(\w+)\}/g, (m, k) =>
    params && params[k] !== undefined ? String(params[k]) : m,
  );
}

/**
 * Retire de l'anglais le préfixe décoratif commun aux deux langues
 * (ex. « ▶ Jouer » / « ▶ Play » → « Play ») pour ne pas le répéter.
 */
function stripPrefix(fr, en) {
  let i = 0;
  const a = [...fr];
  const b = [...en];
  while (
    i < a.length &&
    i < b.length &&
    a[i] === b[i] &&
    /[^\p{L}\p{N}<&{]/u.test(a[i])
  )
    i += 1;
  return i ? b.slice(i).join("").trimStart() : en;
}

/** Les deux traductions d'une clé : { fr, en } (en vaut '' si identique au français). */
export function pair(key, params = {}) {
  const fr = t(key, params, "fr");
  let en = t(key, params, "en");
  en = stripPrefix(fr, en);
  if (!en || en === fr) en = "";
  return { fr, en };
}

/** Texte brut bilingue « FR / EN » (attributs title, aria-label, canvas…). */
export function bi(key, params = {}, sep = " / ") {
  const { fr, en } = pair(key, params);
  return en ? `${fr}${sep}${en}` : fr;
}

/** Nombre de variantes d'une clé (1 si ce n'est pas un tableau). */
export function variants(key) {
  const v = DICT.fr[key];
  return Array.isArray(v) ? v.length : 1;
}

/** Index aléatoire de variante pour une clé. */
export function randomVariant(key) {
  return Math.floor(Math.random() * variants(key));
}

/** Construit le HTML bilingue d'une clé. */
function markup(key, params, html, mode) {
  const { fr, en } = pair(key, params);
  const f = html ? fr : escapeHtml(fr);
  if (!en) return `<span class="bi-fr">${f}</span>`;
  const e = html ? en : escapeHtml(en);
  const sep =
    mode === "inline"
      ? '<span class="bi-sep" aria-hidden="true"> / </span>'
      : "";
  return `<span class="bi-fr" lang="fr">${f}</span>${sep}<span class="bi-en" lang="en">${e}</span>`;
}

function render(el) {
  const html = el.dataset.i18nHtml !== undefined;
  const key = html ? el.dataset.i18nHtml : el.dataset.i18n;
  if (!key) return;
  const mode = el.dataset.i18nMode || "stack";
  el.classList.remove("bi-stack", "bi-inline", "bi-cols");
  el.classList.add(`bi-${mode}`);
  el.innerHTML = markup(key, parseParams(el.dataset.i18nParams), html, mode);
}

function bind(el, key, params, mode, html) {
  if (!el) return;
  if (html) {
    delete el.dataset.i18n;
    el.dataset.i18nHtml = key;
  } else {
    delete el.dataset.i18nHtml;
    el.dataset.i18n = key;
  }
  if (params && Object.keys(params).length)
    el.dataset.i18nParams = JSON.stringify(params);
  else delete el.dataset.i18nParams;
  if (mode) el.dataset.i18nMode = mode;
  render(el);
}

/** Lie un élément à une clé (texte) et l'affiche en FR + EN. */
export function setText(el, key, params, mode) {
  bind(el, key, params, mode, false);
}

/** Lie un élément à une clé (HTML issu du dictionnaire uniquement) et l'affiche en FR + EN. */
export function setHtml(el, key, params, mode) {
  bind(el, key, params, mode, true);
}

/** Affiche tous les éléments liés sous root, dans les deux langues. */
export function apply(root = document) {
  root.querySelectorAll("[data-i18n], [data-i18n-html]").forEach(render);
  root.querySelectorAll("[data-i18n-attr]").forEach((el) => {
    const params = parseParams(el.dataset.i18nParams);
    el.dataset.i18nAttr.split(";").forEach((p) => {
      const [attr, key] = p.split(":").map((x) => x && x.trim());
      if (attr && key) el.setAttribute(attr, bi(key, params));
    });
  });
  if (root === document) document.title = t("doc.title");
}

export { LANGS };
