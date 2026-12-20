# La Marilyn : finitions créatives du film de Noël

Compte rendu des modifications apportées à « Noël se prépare à l'atelier ».

- Nouveau film : `exports/lutins/la-marilyn-noel-atelier-finitions-vertical.mp4` (1080 × 1920, 30 i/s, **48 s**, son intégré). Fichier non versionné (trop lourd), livré à part.
- Vignette : `exports/lutins/la-marilyn-noel-atelier-finitions-couverture.jpg`. Storyboard : `storyboard-lutins-2026-finitions.jpg`.
- **Version précédente conservée** : le film de 45 s (`exports/lutins/la-marilyn-noel-atelier-vertical.mp4`, sa vignette et `storyboard-lutins-2026.jpg`) reste en place. Ses sources sont sur la branche `claude/noel-2026-lutins` (commit `5a8d60e`). Les finitions sont sur la branche `claude/noel-2026-finitions`.
- Ce qui n'a pas bougé : l'atelier, les lutins, les mécanismes, le découpage en 25 plans, les quatre bûches (couleurs et décors), les étiquettes de prix, la musique jusqu'au logo.

## 1. Packaging : le coffret La Marilyn

Référence : les photos de l'Écrin gourmand du site (`public/images/ecrin/`). Ce sont des références visuelles uniquement : aucune photo n'apparaît dans le film.

| Avant | Maintenant |
| --- | --- |
| Caisses bordeaux laquées, filet doré, rubans dorés croisés, étiquette | **Coffret entièrement blanc**, sans aucune inscription |
| Couvercle qui tombe d'en haut | **Couvercle aimanté qui se rabat depuis l'arrière**, avec rabat avant débordant, comme sur le vrai coffret ; petit rebond à la fermeture |
| Nœud doré sur le dessus | **Ruban de satin violet profond** qui descend du couvercle et remonte de la base, **noué en nœud sur la face avant** : deux boucles, nœud central, deux pans coupés en V |
| Cadeaux rouges, verts et dorés au pied du sapin | **Coffrets blancs à nœud violet** au pied du sapin ; le dernier paquet posé par Pip est aussi un coffret La Marilyn |

Le mécanisme ne change pas : les parois se déplient du plateau, le couvercle se rabat, le ruban se tend et le nœud se forme. Les proportions suivent celles du coffret (rectangulaire, couvercle légèrement plus grand que la base), allongées pour contenir une bûche.

## 2. Typographie cinétique : trois mots, une phrase

Trois interventions seulement. Elles forment une phrase qui suit l'histoire : **LA MAGIE… EN PRÉPARATION… À PARTAGER.**

Style : DM Sans (la police du site), capitales, graisse 900, blanc avec ombre portée nette pour un contraste élevé. Chaque mot reste à l'écran environ 1,3 s, et sa sortie est provoquée par l'action suivante.

| Moment | Mot | Animation liée à la scène |
| --- | --- | --- |
| 2B, 6,6 – 8,0 s : les engrenages s'emboîtent | **LA MAGIE** | Chaque lettre pivote d'un cran et se verrouille au rythme du cliquetis de l'engrenage, avec un éclat doré et un tintement. La rotation continue de la roue les emporte. |
| 2C, 8,1 – 9,5 s : le tapis démarre | **EN PRÉPARATION** | Le mot entre avec le tapis, sur un rail doré dont les crans défilent exactement à la vitesse du convoyeur. Il s'incline à l'accélération puis repart vers la droite et sort du cadre. |
| 5B, 31,3 – 32,5 s : les coffrets se ferment | **À PARTAGER** | Un ruban de satin violet traverse l'écran et dévoile le mot sur son passage. Un nœud se forme au bout, en même temps que celui du coffret à l'image. La poussée du paquet vers le toboggan chasse le tout. |

Les anciens titres en italique (« La magie se prépare », « Une touche de douceur », « Quatre créations à partager ») sont supprimés pour ne pas accumuler les textes. Les scènes de fabrication (perles, coco, nappage, velours) et la révélation des quatre créations sont désormais **sans titre** : on regarde. Les mots sont placés dans le tiers supérieur, sous la zone réservée aux interfaces des réseaux (> 260 px du haut). Ils ne couvrent ni bûche, ni visage, ni geste.

## 3. Clap de fin : un vrai écran publicitaire

Fond bordeaux profond, or champagne, blanc, cadre fin et quelques scintillements dorés fixes, uniquement dans les marges.

1. **Logo officiel** : fichier `public/brand/logo-la-marilyn.png`, inchangé (simple mise à l'échelle proportionnelle, sans recoloration), sur un médaillon ivoire qui le rend parfaitement lisible.
2. « *Pour les fêtes, partagez la gourmandise.* » en italique champagne.
3. **COMMANDEZ / VOS BÛCHES** : le plus gros texte de l'écran, en blanc et or, qui arrive avec un impact sonore.
4. **WhatsApp +237 694 76 89 72** : pastille blanche, chiffres de 54 px en bordeaux très foncé. Le pictogramme est une bulle générique, pas le logo de la marque WhatsApp.
5. **QR code** vers `https://la-marilyn-patisserie.vercel.app/`, puis « Scannez pour commander » et l'adresse en clair.

Le clap commence à 40,4 s. Le QR code est entièrement affiché à 42,7 s et reste **strictement immobile jusqu'à 48 s** (5,3 s). Rien ne passe dessus.

Mise en page pensée pour Instagram et TikTok : tout le contenu utile tient entre 222 px et 1 600 px de hauteur, et le QR code est centré, à l'écart des boutons à droite.

### QR code

- Généré techniquement par la bibliothèque **segno** (`scripts/lutins/make_qr.py`) à partir de l'URL officielle : version 4, correction d'erreur Q (25 %).
- Modules noirs sur fond blanc, marge blanche de 4 modules, 360 px de côté (environ 8,8 px par module).
- **Décodage vérifié sur les images du MP4 final** (`scripts/lutins/test_qr.py`, décodeurs OpenCV et zxing-cpp) à 42,8 s, 45,3 s et 47,9 s :
  - image pleine : OK ;
  - réduite à la taille d'un écran de téléphone (390 px de large) : OK ;
  - photo simulée d'un téléphone qui vise le QR (angle, flou, bruit, compression JPEG) : OK ;
  - même photo en conditions dégradées : OK avec zxing (OpenCV, plus strict, échoue) ;
  - photo de tout l'écran sans viser le QR : OK.
- Limite honnête : le test est une **simulation logicielle**. Je n'ai pas de téléphone physique ; un essai avec un vrai téléphone devant l'écran reste à faire de votre côté avant publication.

## 4. Son

- Ajouts calés sur chaque mot : un tintement par lettre de « LA MAGIE » (sur les crans), un souffle à l'entrée et à la sortie d'« EN PRÉPARATION », un froissement de satin et un tintement au nœud pour « À PARTAGER ».
- Clap :
  - impact grave et accent de cuivres sur « COMMANDEZ VOS BÛCHES » ;
  - petit « pop » pour le WhatsApp ;
  - cliquetis puis cloche à l'apparition du QR code.
- **Vraie résolution** : après l'accord sur le logo, la nappe tient, puis une cadence plagale (si bémol → fa, nappe et chœur) arrive à 44,8 s. Un dernier arpège de célesta s'éteint, avec une disparition progressive sur les 2,6 dernières secondes. Pas de coupure brutale.
- Toujours 100 % synthétisé par le projet (`scripts/lutins/build_audio.py`) : aucune musique protégée.

## 5. Contrôle qualité

Voir la section « Contrôle qualité des finitions » de `FILM-LUTINS-2026.md`.
