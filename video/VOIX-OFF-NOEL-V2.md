# Film de Noël 2026 — V2 « L'atelier des petites attentions »

Format : 1080 × 1920, 30 i/s, 45 s. Un seul plan-séquence vu de dessus : un atelier
miniature, élégant et chaleureux, où l'on prépare les douceurs de La Marilyn. La caméra
suit le plateau de cupcakes du début à la fin. Il n'y a pas de coupe : chaque changement
de lieu a une cause physique (un tapis, une porte, un rideau de rubans).

Le film se comprend sans le son : l'enveloppe « Pour vous » met l'atelier en marche,
puis on fabrique, on emballe et on offre.

## Storyboard

| Temps | Séquence | Image | Son |
| --- | --- | --- | --- |
| 0–6 s | **L'atelier s'éveille** | Nuit. Un grelot. La lampe d'atelier s'allume en grésillant. Une enveloppe crème scellée « Pour vous » glisse dans la goulotte de laiton jusqu'à la fente de *La boîte à souhaits*. La machine s'éclaire, ses engrenages démarrent avec inertie, la guirlande s'allume ampoule par ampoule, et la trappe du four s'ouvre sur une lueur orangée. | Grelot, glissement de papier, déclic, lampe, cliquets qui accélèrent. Boîte à musique en ré mineur, mystérieuse. |
| 6–17 s | **La fabrication** | Le tapis démarre. Le plateau de la fournée (photo réelle) sort du four et freine sous le portique. Le chariot de décoration balaie le plateau dans une traînée de paillettes d'or : derrière lui apparaissent les mini-cupcakes garnis (photo réelle, révélée par masque). Le plateau repart, fait un tour complet sur le plateau tournant, puis passe sous l'arche lumineuse, qui s'allume du centre vers les bords. | Roulement, servomoteur, scintillement, plateau tournant. La musique passe en fa majeur : pizzicati, claquements de bois, grelots. |
| 17–27 s | **La galerie des gourmandises** | Plan large : trois tapis. Sur les côtés passent les mini-burgers, les pilis, l'écrin garni et le velvet. Un bras articulé saisit l'assiette de mini moelleux et la pose derrière le plateau de cupcakes. Les plateaux franchissent un rideau de rubans violets et dorés. | Moteurs du bras, déclics, froissement des rubans. Pleine énergie : claps, grelots, cuivres. |
| 27–36 s | **Le cadeau prend forme** | Le plateau descend dans le coffret blanc (inspiré du vrai coffret La Marilyn). Le couvercle se referme en 3D et rebondit légèrement. Le ruban violet se déroule à la verticale puis à l'horizontale, le nœud se gonfle, et l'étiquette « Joyeuses fêtes » vient se balancer contre le coffret. Des mâchoires saisissent le coffret, la plateforme le monte à hauteur de table, puis les portes coulissent. | Choc sourd du coffret et du couvercle, rubans, « pop » du nœud, tic de l'étiquette, vérins, portes. La musique devient chaleureuse (nappes, chœur, piano). |
| 36–45 s | **Clap de fin** | Le coffret glisse sur la table de fête dressée avec les gourmandises de l'atelier. Il s'arrête, un carillon valide, et les bougies s'allument une à une. Le logo apparaît sur le tintement final, puis l'accroche et l'invitation. Retour au calme et fondu doux. | Atterrissage, carillon de validation, bougies, tintement final. Accord de résolution, puis coda. |

Texte à l'écran pour finir :

> *Pour les fêtes, partagez la gourmandise.*
> LA MARILYN — L'ART DU GÂTEAU
> **Préparez vos commandes**
> la-marilyn-patisserie.vercel.app

## Voix off

Le ton est naturel et souriant, comme une confidence. La voix se tait pendant les gestes
clés : l'éveil, la décoration, le nœud et l'atterrissage.

| # | Départ | Texte |
| --- | --- | --- |
| 1 | 6,4 s | Vous savez ce qu'on préfère, en décembre ? |
| 2 | ≈ 10,5 s | Préparer ces petites attentions… qui font tellement plaisir. |
| 3 | 18 s | Un peu de douceur, beaucoup de gourmandise… et surtout, de belles choses à partager. |
| 4 | 28,2 s | Alors, pour Noël et le Nouvel An, faites plaisir à ceux que vous aimez. |
| 5 | 38,6 s | Préparez vos commandes : La Marilyn s'occupe de la touche gourmande. |

- La signature « L'art du gâteau » est seulement écrite à l'écran. La voix ne la lit jamais.
- « La Marilyn » se prononce « La Mariline ». Le moteur reçoit cette graphie.
- Les départs exacts sont dans `src/noel2/data/voix.json` (`at`, en images).

### Comparaison des prises

On a produit 30 prises (5 phrases × 3 réglages de jeu × 2 graines), puis on les a mesurées
avec `scripts/noel2/voice_lab.py` :
- fidélité au texte, par transcription automatique ;
- débit ;
- variété mélodique ;
- silences aux virgules ;
- blancs parasites.

Le tableau complet est dans [`scripts/noel2/rapport-voix.md`](./scripts/noel2/rapport-voix.md).

- Le réglage **expressif** (exagération 0,75) l'emporte sur 4 phrases sur 5 : sa mélodie
  est plus vivante, entre 2,8 et 3,3 demi-tons d'écart-type, contre 1,7 à 2,3 pour le
  réglage *posé*.
- La phrase 4 garde le réglage **posé** : il donne le meilleur équilibre entre débit et
  pauses.
- Les points de suspension étaient dits trop vite, avec 0,1 à 0,2 s de silence. Le
  laboratoire allonge ces silences à 0,42 s. Il coupe au creux d'énergie entre deux mots
  et ajoute seulement du silence, sans modifier la voix.

Limite : c'est une voix de synthèse. La prosodie est correcte et souriante, mais elle
n'égale pas une comédienne. Pour une diffusion payante, mieux vaut enregistrer ce même
texte en studio : les départs et les silences sont déjà fixés, il suffit de remplacer
les fichiers `public/noel2/audio/n1…n5.wav`.

## Ce qui change par rapport à la V1

| V1 | V2 |
| --- | --- |
| Diaporama de photos dans des cadres dorés, enchaînés par des volets | Un seul lieu continu, l'atelier, que la caméra traverse sans coupe |
| Ouverture sur un grand gâteau et « Décembre est là » | Ouverture dans la nuit : grelot, enveloppe « Pour vous », la machine s'éveille |
| Apparitions en fondu et en zoom | Chaque objet arrive par un mécanisme : tapis, portique, bras, couvercle, plateforme, portes |
| Mouvements interpolés | Inertie (accélération et freinage), ressorts, oscillations amorties, caméra qui suit avec retard |
| Effets sonores génériques | Un bruitage par geste, calé à l'image près sur `cues.json` |
| Musique festive du début à la fin | Mystère, puis joie, puis chaleur et résolution douce, sans fin abrupte |
| Voix presque continue | Voix plus rare, qui respire et laisse parler les gestes ; 30 prises mesurées |
| Fin sur une carte | Fin sur un vrai moment : le cadeau arrive sur la table, les bougies s'allument, puis le logo |

## Limites connues

- **Voix de synthèse** : elle est naturelle et souriante, mais reste en dessous d'une
  comédienne. Il reste par endroits une légère régularité de rythme. Pour une campagne
  sponsorisée, il est recommandé d'enregistrer ce texte en studio.
- **Pas de glaçage réel animé** : les cupcakes sont garnis par une révélation (masque).
  On ne modifie pas la photo, conformément à la consigne de fidélité.
- **Vue de dessus stylisée** : les photos sont des prises de vue réelles en légère
  plongée, posées sur des plateaux vus du dessus. On assume ce parti pris de miniature.
- **Coffret** : il est dessiné d'après le vrai coffret La Marilyn (blanc, logo, ruban
  violet). Ce n'est pas une photo.
- **Format** : seul le 9:16 est produit, comme demandé. Le monde est conçu pour une
  largeur de 1080 px ; un 16:9 demanderait de recadrer la caméra.
