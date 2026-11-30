# Film de Noël 2026 « La magie des fêtes se partage » : script final

Publicité de fin d'année, 40 secondes (1080 × 1920, 30 i/s). Voix féminine,
française, chaleureuse et souriante. « Marilyn » se prononce « Mariline ».

## Voix off

| Séquence | Début | Voix off |
| --- | --- | --- |
| 1. Décembre est là | 0,8 s | Décembre est là, et avec lui, le plaisir de se retrouver. |
| 2. Le plaisir de partager | 6,4 s | Les fêtes, ce sont ces moments que l’on partage, les sourires autour de la table et les petites attentions qui font plaisir. |
| 3. Les créations La Marilyn | 14,5 s | Pour Noël et le Nouvel An, La Marilyn accompagne vos plus beaux moments. |
| | 19,2 s | Des gâteaux, des douceurs à partager, et de jolies idées pour faire plaisir. |
| 4. La signature de Noël | 24,9 s | Cette année, partagez la joie des fêtes avec La Marilyn. |
| 5. Appel final | 33,3 s | La Marilyn, l’art du gâteau. |

Retouches par rapport au brief : « autour de la table » (au lieu de « d'une
table ») et une respiration ajoutée par la virgule dans « Décembre est là, et
avec lui, … » ; la phrase de la séquence 3 est dite en deux temps.

## Textes à l’écran

- DÉCEMBRE est là
- ✦ NOËL & NOUVEL AN ✦ · Les créations · LA MARILYN
- Cake Design (SUR MESURE) · Gâteaux gourmands (À PARTAGER) · Mignardises
  (BOUCHÉES DE FÊTE) · L’Écrin gourmand (UN CADEAU GOURMAND)
- PARTAGEZ la joie des fêtes
- ✦ NOËL & NOUVEL AN ✦ · LA MARILYN · L’ART DU GÂTEAU ·
  Préparez vos commandes pour les fêtes · la-marilyn-patisserie.vercel.app

Aucune promotion, réduction, prix spécial, collection de Noël, délai ni
disponibilité n'est annoncé.

## Créations montrées (photos réelles, non retouchées)

Velvet cake, mini-cupcakes, moelleux au chocolat, buffet gourmand, Écrin
gourmand (fermé, ouvert, garni), gâteaux Cake Design (noir et or, blanc et
or « 31 », trois étages turquoise et argent), cake praliné chocolat, cake
marbré, mini burgers, mini moelleux, pilis-pilis.

Les visuels d'illustration du site (entremets de l'accueil, tarte aux
framboises, mains à la poche à douille, ambiances de buffet) ne sont pas
utilisés : le film ne montre que de vraies créations.

## Le site dans le film

Au moment de l'appel final, un téléphone montre l'accueil de la **version
festive** (branche `preview/edition-fetes-2026`, compilée en local pour la
capture). Le site public affiche aujourd'hui la version classique : tant que
la version festive n'est pas en ligne, passer `SHOW_FESTIVE_SITE` à `false`
dans `src/noel/scenes.tsx` pour retirer le téléphone, puis relancer le rendu.

## Remplacer la voix

Texte et réglages : `scripts/noel/voiceover.json`. Fichiers :
`public/noel/audio/vo-1.wav` à `vo-6.wav`. Départs : `src/noel/timeline.ts`.
