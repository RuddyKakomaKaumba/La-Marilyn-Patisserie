# La Marilyn : Noël se prépare à l'atelier (V2)

Film d'animation 3D vertical : dans un atelier miniature, quatre lutins préparent les quatre bûches de Noël de La Marilyn.

> **Finitions (décembre 2026)** : coffret blanc à ruban violet, trois interventions typographiques et nouveau clap avec WhatsApp et QR code ; le film passe à 48 s. Le détail est dans `FINITIONS-LUTINS-2026.md`. Les sections 1 à 7 ci-dessous décrivent la version de 45 s (branche `claude/noel-2026-lutins`, commit `5a8d60e`), conservée.

- Format : 1080 × 1920 (9:16), 30 i/s, **45 s**, MP4 H.264 + AAC.
- Sources : `src/lutins/` (scène, personnages, découpage, typographie), `scripts/lutins/` (son).
- Fabrication : `npm run lutins:son`, puis `npm run lutins:render` (ou le rendu par tranches décrit plus bas).
- La V1 (« Le secret des fêtes », `src/buches/`) reste intacte, avec ses compositions `BuchesVertical` et `BuchesMuet`.

## 1. Ce qui change par rapport à la V1

| V1 « Le secret des fêtes » | V2 « Noël se prépare à l'atelier » |
| --- | --- |
| Un seul plan-séquence de 50 s, lent, sans personnage | **26 plans** de 1 à 4 s, montés cut, chacun avec une intention |
| Une démonstration de machines | Une **histoire** : une commande arrive, l'atelier se réveille, on fabrique, on contrôle, on emballe, on valide |
| Aucun personnage | **Quatre lutins** avec un rôle, une personnalité, des réactions et des gags |
| Logo affiché en fusion « écran » avec un masque circulaire : il était déformé | **Logo officiel affiché tel quel** (fichier d'origine, proportions, couleurs et lettres inchangées) sur fond crème |
| Textes posés sur l'image | **Typographie animée motivée par l'action** : lettres au rythme des crans, texte dévoilé par la buse, mots en trajectoire courbe |
| Prix absents | **Prix réels** affichés sur une étiquette suspendue pour chaque création |
| Musique continue | Musique qui **suit l'histoire** (berceuse coupée par le sursaut, groove lancé par le levier, respiration au contrôle, arrêt avant le tampon, résolution sur le logo) et **bruitages calés à l'image** |

## 2. Les personnages

Quatre lutins seulement, chacun avec un rôle clair. Style assumé de « figurines animées haut de gamme ».

- **Pip** (tunique verte, bonnet bordeaux) : la réception. Il somnole, sursaute, lit la commande, sonne la cloche. Plus tard il se fait avaler par le nuage de coco et éternue, pose le dernier paquet au pied du sapin et donne le coup de tampon final. Il ouvre et ferme l'histoire.
- **Bolt** (tunique bordeaux, bonnet vert) : les machines. Il accourt, saute et se suspend au levier pour le ramener de tout son poids, tourne la manivelle du nappage, pousse le paquet dans le toboggan.
- **Lili** (tunique crème) : les finitions. Un jet de vapeur lui arrache son bonnet ; elle le rattrape et le remet. Elle pose à la pince la perle centrale de l'Écrin.
- **Mira** (bonnet doré, lunettes) : le contrôle qualité. Elle inspecte la ligne à la loupe (gag de l'œil grossi), repère un flocon de sucre de travers et le redresse avec minutie.

Animation (squelette articulé écrit pour le film, `src/lutins/Elf.tsx`) :

- marche et course calées sur la distance parcourue (pas de glissade), balancier des bras, rebond du bassin ;
- **mains guidées vers les objets** (cinématique inverse à deux os) : la corde, le pommeau du levier, la manivelle, le tampon, le paquet, la pince ;
- regard qui suit l'objet d'intérêt, clignements, sourcils, bouche, plissement des yeux ;
- bonnet souple dont la pointe réagit à l'inertie (sursaut, saut, course) ;
- poussière de coco qui blanchit le lutin, œil agrandi derrière la loupe, bonnet arraché puis rattrapé.

## 3. Découpage (storyboard final : `storyboard-lutins-2026.jpg`)

Chaque plan répond à trois questions : que veut le personnage, quelle action fait avancer la préparation, qu'apprend ou ressent le spectateur.

| Plan | Temps | Ce qui se passe |
| --- | --- | --- |
| 1A | 0,0 – 1,0 s | Une capsule tombe dans le tube : la machine à commandes sonne, le voyant clignote |
| 1B | 1,0 – 2,1 s | Pip somnolait : il sursaute, attrape le bon et découvre la commande |
| 1C | 2,1 – 3,2 s | Il court, saute, tire la corde : la cloche réveille l'atelier |
| 1D | 3,2 – 5,0 s | Les lampes s'allument en cascade jusqu'au sapin ; Bolt accourt |
| 2A | 5,0 – 6,5 s | Bolt saute, se suspend au levier et le ramène |
| 2B | 6,5 – 7,9 s | Les engrenages s'emboîtent cran par cran : « La magie se prépare » |
| 2C | 7,9 – 9,5 s | Le tapis démarre : les plateaux franchissent le rideau |
| 2D | 9,5 – 11,0 s | La vapeur emporte le bonnet de Lili ; elle le rattrape |
| 3A | 11,0 – 12,7 s | La buse dépose les perles d'or de l'Écrin ; « Une touche de douceur » se dévoile au rythme de la buse |
| 3B | 12,7 – 14,3 s | Lili pose la perle centrale à la pince ; étiquette **Écrin Vanillé & Coco — 15 000 FCFA** |
| 3C | 14,3 – 15,5 s | Le tamis s'emballe : un nuage de coco avale Pip |
| 3D | 15,5 – 17,1 s | Pip ressort tout blanc et éternue ; **Flocon de Coco — 15 000 FCFA** |
| 3E | 17,1 – 18,5 s | Bolt tourne la manivelle : le bac de chocolat avance |
| 3F | 18,5 – 20,1 s | Le glaçage miroir recouvre la bûche ; **Praliné Chocolat — 18 000 FCFA** |
| 3G | 20,1 – 21,3 s | Une brume de velours rouge envahit le poste (transition motivée par la fabrication) |
| 3H | 21,3 – 23,3 s | La Fraise Velours apparaît : rosaces, fraises ; **Fraise Velours — 15 000 FCFA** |
| 4A | 23,3 – 25,3 s | Mira passe la ligne en revue, loupe à la main |
| 4B | 25,3 – 26,5 s | Gag de la loupe : l'œil grossi… puis le froncement |
| 4C | 26,5 – 28,3 s | Elle redresse le flocon de sucre ; étincelle |
| 4D | 28,3 – 29,3 s | Satisfaite, elle remonte ses lunettes |
| 5A | 29,3 – 30,9 s | Le tapis emmène les créations : les boîtes se déplient autour d'elles |
| 5B | 30,9 – 32,4 s | Couvercle, ruban, nœud, étiquette |
| 5C | 32,4 – 35,3 s | Bolt pousse le paquet dans le toboggan ; Pip pose le dernier cadeau ; la caméra s'élève sur le sapin |
| 6A | 35,3 – 36,7 s | Pip abat le tampon sur le bon : « VALIDÉ » ; tintement |
| 6B | 36,7 – 40,7 s | La lumière révèle les quatre créations, les lutins exultent ; « Quatre créations à partager » ; un ruban doré balaie l'écran |
| Clap | 40,7 – 45,0 s | Logo officiel, « Pour les fêtes, partagez la gourmandise. », « Découvrez nos bûches de Noël », « la-marilyn-patisserie.vercel.app » |

## 4. Ce que le film est, et ce qu'il n'est pas

- **Aucune photographie.** Tout est modélisé, texturé et éclairé en 3D dans le code (géométries, matériaux physiques, textures procédurales). Le seul fichier graphique importé est le logo officiel.
- **Logo** : `public/brand/logo-la-marilyn.png`, affiché à sa taille d'origine (508 × 492), sans recoloration, sans masque, sans mode de fusion, sur un fond crème qui le met en valeur. Aucun faux logo n'est dessiné ailleurs dans le film.
- **L'atelier est imaginaire.** Les machines, la vapeur, le nuage et la brume sont des métaphores de fabrication, pas un documentaire. Les décors des bûches (perles et filets d'or, voile de coco et flocons de sucre, glaçage et éclats, velours, rosaces et fraises) sont ceux déjà utilisés en V1 pour rendre les créations reconnaissables ; ils ne sont pas présentés comme une composition confirmée. On ne montre jamais l'intérieur des bûches. Mention « Images de synthèse stylisées — visuels non contractuels » sur le plan final.
- **Prix** : uniquement les quatre prix fournis. Aucune promotion, aucun délai, aucune disponibilité inventés.
- **Pas de voix** : le film se comprend sans narration (choix recommandé par le brief plutôt qu'une voix de synthèse médiocre).
- **Ce n'est pas une simulation physique.** Le nuage, la vapeur, la brume et les nappages sont des animations dessinées image par image (particules et formes animées), pas des simulations de fluides.

## 5. Son

Tout est synthétisé par `scripts/lutins/build_audio.py` (aucun échantillon, aucune musique existante, donc libre pour un usage commercial). Sorties : `public/lutins/audio/musique.wav`, `bruitages.wav`, `mix.wav`.

- **Musique** : berceuse de boîte à musique pendant que Pip somnole, coupée net par le sursaut ; pizzicati qui courent avec lui ; glissando quand l'atelier s'allume ; groove à 118 bpm lancé exactement par le coup de levier (bois, pizzicati, grelots, célesta) ; respiration pendant le contrôle qualité ; cordes, cuivres et chœur pour l'emballage ; arrêt sec avant le tampon ; montée sur les quatre créations ; accord de résolution (piano, chœur, timbale) **exactement sur l'apparition du logo**.
- **Bruitages** (calés sur `src/lutins/data/cues.json`) : capsule et sonnerie, voyant, ronflement, sursaut, imprimante du bon, course et grelots des bottes, corde et cloche, lampes, levier et chute, crans d'engrenage synchronisés avec les lettres du titre, vapeur, tapis, bonnet rattrapé, perles une à une, tamis, nuage, éternuement stylisé, manivelle, nappage, brume, rosaces, étiquettes, loupe, étincelle, plis des boîtes, couvercles, rubans, nœuds, toboggan, tampon, projecteurs, ruban final, tintement du logo.
- Mastering mesuré sur le MP4 final : −14,2 LUFS intégrés, crête vraie −0,6 dBTP.

## 6. Fabrication

```bash
npm run lutins:son
```

Rendu par tranches (machine sans GPU, ~20 min par tranche de 450 images) :

```bash
npx remotion render src/index.ts LutinsMuet out/lutins/part-0-449.mp4 --frames=0-449 --gl=swangle --concurrency=4
```

(idem pour 450-899 et 900-1349), puis assemblage et mixage :

```bash
ffmpeg -f concat -safe 0 -i out/lutins/list.txt -c copy out/lutins/muet.mp4
ffmpeg -i out/lutins/muet.mp4 -i public/lutins/audio/mix.wav -map 0:v -map 1:a -c:v copy -af "volume=1.5dB,alimiter=limit=0.89:level=disabled" -c:a aac -b:a 256k -movflags +faststart -shortest exports/lutins/la-marilyn-noel-atelier-vertical.mp4
```

Compositions Remotion : `LutinsVertical` (avec son), `LutinsMuet`, `CouvertureLutins` (vignette). `ElfLab` sert à tester les personnages.

## 7. Contrôle qualité (sur le MP4 final)

Fichier contrôlé : `exports/lutins/la-marilyn-noel-atelier-vertical.mp4` (non versionné, trop lourd).

**Mesures techniques** : 1080 × 1920, 30 i/s, 1350 images, 45,0 s, H.264 + AAC 256 kb/s, 66 Mo. −14,2 LUFS, crête −0,6 dBTP. Aucune image noire (détection automatique), raccords entre les trois tranches de rendu vérifiés image par image (449/450, 899/900) : invisibles.

| # | Point du brief | Résultat |
| --- | --- | --- |
| 1 | Film complet | Vu en entier par extraction d'images toutes les 0,5 à 1,5 s et sur le storyboard final. |
| 2 | Chaque plan | 25 plans + clap vérifiés (voir `storyboard-lutins-2026.jpg`, image extraite du rendu final). |
| 3 | Temps morts | Aucun plan fixe de plus de 3 s sans action ; le plus long plan (6B, 3,9 s) contient révélation lumineuse, joie des lutins, titre et ruban. |
| 4 | Chaque scène fait avancer l'histoire | Alerte → mise en route → 4 créations → contrôle → emballage → validation → logo. |
| 5 | Logo | Fichier officiel `public/brand/logo-la-marilyn.png` inchangé (vérifié : aucune modification Git), affiché tel quel sur fond crème. |
| 6 | Mouvements des lutins | Marche avec pas, rebond et balancier ; plus de glissement. Les bras atteignent réellement les objets (cinématique inverse). |
| 7 | Interactions avec les objets | Bon saisi, corde tirée, levier, manivelle, pince, loupe, flocon redressé, paquet poussé, dernier cadeau posé, tampon. |
| 8 | Transitions | Toutes motivées : cascade de lumière, vapeur, nuage de coco, brume rouge, toboggan, ruban doré vers le clap. |
| 9 | Orthographe | Titres, étiquettes, bon de commande et clap relus : « Écrin Vanillé & Coco », « Flocon de Coco », « Praliné Chocolat », « Fraise Velours », prix conformes. |
| 10 | 5 premières secondes et clap | Capsule et sonnerie à 0,5 s, sursaut à 1,2 s, cloche à 2,9 s, atelier entièrement allumé à 4,3 s. Clap : accord de résolution sur l'apparition du logo, textes en cascade, URL en pastille. |

**Correction faite pendant le contrôle** : dans le plan 5C, Pip qui pose le dernier cadeau était caché par le gros paquet. La caméra passe maintenant de l'autre côté du sapin : on le voit apporter et poser le paquet. Le dernier tiers a été re-rendu.

**Limites connues, assumées** :
- Les boîtes (5A/5B) restent des volumes simples ; la pince de Lili et la loupe sont stylisées.
- La brume rouge (3G) est une nappe colorée plus qu'un nuage détaillé.
- Le flocon de sucre est une étoile simplifiée.
- En 6B, Pip et Bolt masquent une partie des bûches du rang avant.
- Le plan 1A est volontairement serré sur la machine ; c'est le son qui porte l'accroche.
- Animations dessinées image par image : ce ne sont pas des simulations physiques.

## 8. Contrôle qualité des finitions (MP4 final de 48 s)

Fichier contrôlé : `exports/lutins/la-marilyn-noel-atelier-finitions-vertical.mp4`.

**Mesures** :
- 1080 × 1920, 30 i/s, 1440 images, 48,0 s, 65 Mo ;
- −14,8 LUFS, crête −0,4 dBTP ;
- aucune image noire ;
- raccords des trois tranches de rendu (479/480, 959/960) invisibles.

| # | Point demandé | Résultat |
| --- | --- | --- |
| 1 | Boîtes fidèles au coffret La Marilyn | Coffret rectangulaire entièrement blanc, couvercle aimanté débordant, aucune inscription ; mêmes coffrets au pied du sapin et pour le dernier paquet. |
| 2 | Rubans violets | Satin violet profond (`#4a1a9e`) sur les quatre coffrets, les cadeaux du sapin, le dernier paquet et le ruban typographique ; plus aucun ruban doré sur les paquets. |
| 3 | Logo officiel | Fichier d'origine inchangé (aucune modification Git), mis à l'échelle sans déformation sur un médaillon ivoire. |
| 4 | Fluidité des animations typographiques | Vérifiée image par image. Le pivot des lettres de « LA MAGIE » a été réduit après un premier rendu, où les lettres se chevauchaient en vol. |
| 5 | Durée des mots à l'écran | 1,3 à 1,5 s chacun ; trois mots au total ; aucun sur les plans de fabrication et de révélation. |
| 6 | Lisibilité du numéro WhatsApp | 54 px, gras, bordeaux très foncé sur blanc ; lisible à la taille d'un écran de téléphone (image réduite à 390 px de large). |
| 7 | QR code réellement décodé | OK avec OpenCV et zxing-cpp sur trois images du MP4 final, y compris en photo d'écran simulée (voir `FINITIONS-LUTINS-2026.md`). |
| 8 | Lisibilité sur téléphone | Toutes les images clés vérifiées réduites à 390 px de large ; contenu utile entre 222 et 1 600 px de hauteur. |
| 9 | Synchronisation sonore | Tintements sur les verrouillages de lettres, satin sur le ruban, nœud, impact du CTA, apparition du QR ; cadence finale sans coupure. |
| 10 | Film complet | Storyboard `storyboard-lutins-2026-finitions.jpg` (une image du MP4 final par plan). Les trois mots se lisent comme une phrase qui suit l'histoire, et le clap transforme la fin en invitation à commander. |

**Limites** :
- le test du QR code est une simulation logicielle, pas un essai avec un vrai téléphone ;
- le nœud est stylisé (boucles pleines), et le coffret est plus allongé que l'Écrin réel pour contenir une bûche ;
- au début du plan 5C, la fin du ruban « À PARTAGER » sort encore de l'image pendant 4 images, en même temps que la poussée du paquet.
