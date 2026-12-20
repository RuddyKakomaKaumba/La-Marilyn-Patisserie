# La Marilyn : le secret des fêtes

Film d'animation 3D vertical présentant les quatre bûches de Noël 2026 de La Marilyn.

- Format : 1080 × 1920 (9:16), 30 i/s, 50 s, MP4 H.264 + AAC.
- Sources : `src/buches/` (scène 3D), `scripts/buches/` (son).
- Rendu : `npm run buches:son`, puis `npm run buches:render`.

## 1. Ce que le film est, et ce qu'il n'est pas

**Aucune photographie.** Il n'y a ni photo de gâteau, ni capture du site, ni découpe, ni image fixe zoomée.

Tout ce qui apparaît est modélisé, texturé et éclairé en 3D dans le code :

- **Géométries** : bûches, engrenages, machines, rubans, table, sapin, bougies.
- **Matériaux physiques (PBR)** :
  - laiton et cuivre patinés ;
  - or ;
  - bois ciré ;
  - velours ;
  - satin ;
  - verre ;
  - céramique ;
  - chocolat glacé ;
  - crèmes.
- **Textures procédurales**, dessinées par programme : bruit, veinage, grain de vanille, copeaux de coco, plaques gravées.

Le seul élément graphique importé est le **logo officiel** de La Marilyn (`public/brand/logo-la-marilyn.png`). Il apparaît sur le plan final.

**Les bûches sont des interprétations stylisées.** Les décors posés par les postes ne sont pas une liste d'ingrédients : perles et filets d'or, voile de coco et flocons de sucre, nappage miroir et éclats, velours rouge, rosaces et fraises. Ils servent seulement à rendre les quatre créations immédiatement reconnaissables.

- Le film ne montre jamais l'intérieur des bûches.
- Une mention discrète figure sur le plan final : « visuels non contractuels ».
- Les prix ne sont pas affichés, car le texte final demandé n'en contenait pas. On peut les ajouter si vous le souhaitez.

**Outils, tous gratuits et libres, sans abonnement :**

- Three.js et React Three Fiber pour la 3D temps réel ;
- Remotion pour le montage image par image et l'export ;
- Python avec NumPy et SciPy pour la musique et les bruitages ;
- FFmpeg pour le mastering.

**Limite honnête.** L'environnement de travail n'a ni carte graphique ni Blender. Le rendu est donc une **rastérisation temps réel**, comme dans un moteur de jeu, et non un rendu par lancer de rayons (path tracing).

Pour compenser, le film utilise :

- des ombres douces ;
- une carte d'environnement pour les reflets ;
- le tone mapping ACES ;
- la profondeur de champ (bokeh) ;
- le halo lumineux (bloom) ;
- des cônes de lumière et de la poussière en suspension ;
- du grain et du vignettage.

Il n'y a **pas de simulation physique** de fluides, de tissus ou de particules. Le nappage, les rubans, les rideaux, la poudre et les étincelles sont des **animations procédurales** : des déformations et des trajectoires calculées. Elles sont crédibles, mais ce ne sont pas des simulations.

## 2. Direction artistique

| | |
|---|---|
| Palette | Bordeaux `#5e0f1c`, vert sapin `#1f4a33`, or champagne `#d9b35f` / `#f3c76a`, crème `#f3eadb`, chocolat `#3a170c`, blanc neige `#fbfaf7`, ambre `#ffc070` |
| Lumière | Sources chaudes motivées : ampoule, lampes suspendues en cuivre, lanterne de la grande machine, bougies. S'y ajoutent la nuit bleutée derrière la fenêtre et un projecteur à ombres douces qui accompagne l'action. |
| Typographie | Newsreader italique pour les phrases et les noms ; DM Sans pour les petites capitales et l'adresse du site. Ce sont les polices du site. |
| Matières | Laiton patiné, cuivre, bois sombre, velours bordeaux, satin, verre, céramique, chocolat brillant |

**Signature visuelle des bûches :**

- **Écrin Vanillé & Coco** : ivoire moucheté de vanille, perles d'or posées une à une, deux filets d'or.
- **Flocon de Coco** : blanc neige, voile de copeaux de coco en relief, flocons de sucre.
- **Praliné Chocolat** : nappage chocolat miroir qui recouvre la bûche, éclats pralinés, paillettes d'or.
- **Fraise Velours** : velours rouge profond et mat, rosaces de crème, fraises.

## 3. Storyboard final

Le film est un **plan-séquence** : une seule caméra continue et aucun cut. Les transitions sont des passages physiques : un levier, un rideau, une porte, des rubans qui traversent le cadre.

| Temps | Images | Action | Caméra | Son |
|---|---|---|---|---|
| 0–1 s | 0–30 | Noir. Un déclic métallique. Une lueur naît dans l'ampoule de verre. | Macro sur la roue dentée en or, très faible profondeur de champ | Déclic, tintement de verre, nappe grave |
| 1–5 s | 30–150 | La roue d'or démarre et entraîne le train d'engrenages. La lumière court dans le conduit de verre jusqu'au pupitre. | La caméra suit la tête lumineuse ; le point se décale avec elle | Cliquets qui accélèrent, grésillement, boîte à musique |
| 5 s | 150 | Le levier bascule avec anticipation et rebond ; quelques étincelles jaillissent. | Gros plan sur l'interrupteur | Coup sec, étincelles |
| 5–8 s | 158–240 | Les lampes s'allument en cascade : l'atelier apparaît (étagères, cuivres, piliers, poussière dans les cônes de lumière). Le tapis avance d'un poste. | Recul et grue jusqu'au plan large en diagonale | Six allumages, roulement du tapis, tic-tac |
| 8–11 s | 262–334 | **N° 1 · Écrin Vanillé & Coco** : la buse vient au-dessus de chaque perle d'or, qui tombe, rebondit et se pose ; les filets d'or s'enroulent. | Légère contre-plongée en travelling | Treize tintements, moteur, scintillement |
| 12–15 s | 376–448 | **N° 2 · Flocon de Coco** : le tamis tourne, la coco tombe en pluie, un nuage de poudre gonfle, les flocons de sucre se posent. | Plongée | Tamis, souffle, petits éclats |
| 16–19 s | 490–562 | **N° 3 · Praliné Chocolat** : le chariot verse un rideau de nappage miroir d'un bout à l'autre ; les éclats pralinés tombent, la poudre d'or scintille. | Travelling latéral qui traverse devant la bûche (parallaxe) | Coulée, crépitement, scintillement |
| 20–23 s | 604–676 | **N° 4 · Fraise Velours** : les buses pulvérisent le velours rouge de droite à gauche ; la douille poche les rosaces ; les fraises tombent et se posent. | Trois-quarts arrière | Pulvérisation, petits « pops », chutes feutrées |
| 23–27 s | 694–826 | Le convoi rejoint la grande machine. Chaque bûche vient se caler contre la précédente, puis contre la porte (tapis d'accumulation). | Plan large en mouvement | Roulement, quatre butées |
| 27–32 s | 826–966 | **La grande machine** : les anneaux armillaires tournent et basculent, quatre rubans de satin (bordeaux, or, sapin, crème) s'enroulent en hélice autour des bûches. La lanterne s'embrase ; la gerbe d'étincelles part (31 s) et un éclat doré balaie les bûches. | Contre-plongée sous les anneaux, puis glissement vers la porte | Moteur qui monte, rubans, gerbe, cuivres |
| 32–35 s | 966–1060 | La porte s'ouvre avec anticipation et rebond. Le rideau de velours se retire. Les rubans s'envolent et traversent le cadre. L'atelier devient une **salle de fête** : le tapis se prolonge en chemin de table bordeaux. | On passe sous l'arche, derrière les rubans | Porte, grincement, froissé de tissu |
| 35–43 s | 1060–1290 | Les quatre bûches glissent puis viennent se poser à leur place, à tour de rôle. Les bougies s'allument une à une. Sapin, fenêtre sur la neige, boules, paquets. | Révélation lente à hauteur de table, profondeur de champ | Cordes, chœur, thème au piano (sommet émotionnel) |
| 43–45 s | 1296–1334 | Une étincelle naît entre les bûches et monte en spirale. | On lève les yeux avec elle | Grésillement, souffle qui monte |
| 44–50 s | 1328–1500 | L'étincelle révèle le logo. Les textes apparaissent l'un après l'autre (voir ci-dessous). | Plan quasi fixe, décor flou en fond | Accord de résolution, timbale, coda à la boîte à musique |

**Textes intégrés** (pas de voix off, voir section 5) :

- 1–5 s : « Il paraît que les plus belles attentions se préparent avec un peu de magie… »
- 7–9 s : « … et beaucoup de gourmandise. »
- Pendant chaque poste : numéro, filet doré et nom de la bûche. Le nom est aussi gravé sur la plaque de laiton du poste, dans la scène 3D.
- 38–43 s : « Pour Noël, La Marilyn a imaginé quatre douceurs à partager. »
- Fin, de 45 s à 50 s :
  - « Pour les fêtes, partagez la gourmandise. »
  - « LA MARILYN »
  - « Découvrez nos bûches de Noël »
  - la-marilyn-patisserie.vercel.app

  Ces textes restent ensemble à l'écran pendant 2,8 à 5 s.

Tous les textes restent dans la zone sûre des Reels : au-dessus de 1 600 px et loin des bords.

## 4. Choix de mise en scène

1. **Une logique mécanique plutôt qu'un défilé.** Chaque bûche est révélée par un geste d'atelier, pas par un fondu :
   - la buse à perles ;
   - le tamis ;
   - le rideau de nappage ;
   - les buses de velours.

   Le décor apparaît là où l'outil passe. Le nappage et le velours sont « coupés » par un plan qui suit la buse.

2. **La lumière raconte.** Le film part du noir. L'étincelle donne l'élan. Le levier allume l'atelier, et la caméra recule avec la cascade de lampes. La lanterne de la grande machine marque l'apogée. Les bougies font passer la lumière d'un atelier de travail à une lumière de fête.

3. **Une transformation physique, pas un fondu.** Le tapis de l'atelier se prolonge exactement à la même hauteur en chemin de table. La porte, le rideau et les rubans qui traversent le cadre masquent le passage d'un monde à l'autre.

4. **Animation.** Les principes de l'animation classique sont appliqués :
   - courbes et accélérations douces ;
   - anticipation : le levier et la porte reculent avant de partir ;
   - inertie : les bûches glissent un peu à l'arrêt ;
   - rebonds amortis : perles, fraises, porte ;
   - chevauchements : rubans décalés, perles successives, bûches qui partent une à une.

   Les engrenages respectent les rapports de dents. La caméra suit une spline continue avec un très léger flottement, comme une caméra portée.

5. **La caméra varie sans jamais couper** :
   - macro ;
   - travelling ;
   - grue ;
   - contre-plongée ;
   - plongée ;
   - traversée latérale ;
   - plan large ;
   - révélation lente.

   La mise au point accompagne l'action : focale et ouverture sont animées.

6. **Musique en trois temps**, entièrement originale et synthétisée :
   - **Mystère** : ré mineur, boîte à musique et nappe sombre.
   - **Énergie mécanique joyeuse** : fa majeur, avec pizzicati, bois, grelots et un thème au célesta. Elle s'étoffe sous la grande machine : batterie, cuivres, frappes de mains.
   - **Résolution chaleureuse** : cordes, chœur, piano. L'accord final tombe exactement sur le logo, grâce à un tempo calculé à partir de l'image 1328.

## 5. Voix off

**Choix retenu : pas de voix.**

Les moteurs de synthèse vocale de mes travaux précédents ne sont plus disponibles dans cet environnement. Les synthèses accessibles sans abonnement seraient restées audiblement artificielles. Comme le demande le brief, j'ai donc préféré un film musical, avec sound design et textes intégrés. Les phrases du texte proposé sont reprises à l'écran.

**Script pour un enregistrement studio facultatif** (voix féminine, naturelle et chaleureuse, prononcer « La Mariline ») :

| Temps | Texte |
|---|---|
| 1,2 → 4,8 s | « Il paraît que les plus belles attentions se préparent avec un peu de magie. » |
| 6,8 → 8,6 s | « Et beaucoup de gourmandise. » |
| 38,0 → 42,5 s | « Pour Noël, La Marilyn a imaginé quatre douceurs à partager. » |
| 45,0 → 49,0 s | « Cette année, mettez un peu plus de gourmandise dans vos fêtes. » |

Pour l'intégrer, déposez le fichier dans `public/buches/audio/voix.wav` et ajoutez un `<Audio>` dans `Film.tsx`. Je peux le faire.

## 6. Ressources audio

Tous les sons sont générés par `scripts/buches/build_audio.py`. Il n'y a aucun échantillon ni aucune musique existante : les droits sont entièrement libres pour La Marilyn.

| Fichier | Contenu |
|---|---|
| `public/buches/audio/musique.wav` | Musique seule |
| `public/buches/audio/bruitages.wav` | Bruitages seuls, synchronisés sur `src/buches/data/cues.json` |
| `public/buches/audio/mix.wav` | Mixage utilisé par le film |

**Mastering de l'export :** −14 LUFS intégrés, crête vraie inférieure à −1 dBFS, AAC 256 kb/s.

## 7. Sources éditables

| Fichier | Rôle |
|---|---|
| `src/buches/timeline.ts` | Tous les instants du film et la trajectoire des bûches ; ils pilotent à la fois l'image et le son |
| `src/buches/Film.tsx` | Composition, trajectoire caméra (images clés), lumières, post-production, textes et plan final |
| `src/buches/Buche.tsx` | Les quatre bûches et leurs décors animés |
| `src/buches/World.tsx` | Atelier, tapis, lampes, poussière, cœur de la machine, étincelles |
| `src/buches/Stations.tsx` | Les quatre postes |
| `src/buches/Grand.tsx` | Grande machine, rubans, porte, cloison et rideaux |
| `src/buches/Room.tsx` | Salle de fête |
| `src/buches/Ribbon.tsx` | Ruban de satin déformable |
| `src/buches/mats.ts` | Matériaux |
| `src/buches/tex.ts` | Textures procédurales |
| `src/buches/Post.tsx` | Rendu cinéma (bokeh, bloom, grain, vignettage) |
| `src/buches/Lookdev.tsx` | Banc d'essai des quatre bûches |

**Commandes :**

| Commande | Effet |
|---|---|
| `npm run buches:son` | Régénère la bande-son |
| `npm run buches:render` | Rend le film |
| `npm run buches:couverture` | Rend la miniature |
| `npm run buches:image -- --frame=300` | Rend une image isolée |

Le rendu exige l'option `--gl=swangle` (rendu WebGL logiciel), déjà incluse dans les scripts.

## 8. Contrôle qualité et points connus

**Mesures sur l'export final :**

- 1 500 images, 1080 × 1920, 30 i/s, 50,0 s.
- Son : −14,0 LUFS, crête −0,9 dBFS.
- Aucune image noire (détection `blackdetect`).
- Les trois segments de rendu se raccordent sans saut.

La planche du storyboard final se trouve dans `storyboard-buches-2026.jpg`.

**Méthode de contrôle.** La première image d'une session de rendu sous-estime le halo lumineux (bloom). Les images de contrôle sont donc tirées de séquences d'au moins deux images, ou directement de la vidéo.

**Points connus, que je peux reprendre si vous le souhaitez :**

- Un reflet chaud un peu insistant devant l'Écrin, sur la table (38–43 s).
- Un court plan de transition où le tapis est vide (vers 23,5 s), pendant que la caméra rejoint la grande machine.
- Les bûches restent volontairement stylisées : rendu temps réel, pas de path tracing.

**Temps de rendu :** environ 57 minutes sur 4 cœurs, sans carte graphique.
