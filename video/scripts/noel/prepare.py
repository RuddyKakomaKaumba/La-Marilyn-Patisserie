"""Film de Noël : copie des photographies retenues (vraies créations).

  python3 scripts/noel/prepare.py

Seules des créations réelles de La Marilyn sont utilisées (catalogue,
réalisations Cake Design, Écrin gourmand). Les visuels d'illustration du
site (ambiances, mains, entremets de l'accueil) sont volontairement écartés.
Pour chaque photo : copie à l'identique et version floutée (profondeur).
"""
import json, os, shutil
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..", "..")
SITE = os.path.join(ROOT, "..", "public", "images")
OUT = os.path.join(ROOT, "public", "noel", "photos")

SELECTION = {
    # Cake Design
    "noir-or": "creations/gateau-noir-or-fleurs-roses.webp",
    "blanc-or": "creations/gateau-blanc-or-31.webp",
    "turquoise": "creations/gateau-trois-etages-turquoise-argent.webp",
    "floral": "creations/gateau-floral-roses-macarons.webp",
    "piece-montee": "galerie/piece-montee-bleu-argent.jpg",
    "emmenagement": "creations/gateau-bon-emmenagement-maman.webp",
    # Gâteaux gourmands
    "velvet": "patisseries/velvet-cake-la-marilyn.webp",
    "moelleux": "patisseries/moelleux-au-chocolat-la-marilyn.webp",
    "praline": "patisseries/cake-praline-chocolat-la-marilyn.webp",
    "marbre": "patisseries/cake-marbre-chocolat-la-marilyn.webp",
    "renverse": "patisseries/renverse-ananas-la-marilyn.webp",
    # Mignardises, crêpes
    "mini-cupcakes": "mignardises/mini-cupcakes-la-marilyn.webp",
    "mini-burgers": "mignardises/mini-burgers-la-marilyn.webp",
    "mini-moelleux": "mignardises/mini-moelleux-au-chocolat-la-marilyn.webp",
    "pilis": "mignardises/pilis-pilis-la-marilyn.webp",
    "suzette": "crepes/crepes-suzette-la-marilyn.webp",
    "cupcakes-four": "galerie/fournee-cupcakes.webp",
    # L'Écrin gourmand et buffet
    "ecrin-ferme": "ecrin/ecrin-gourmand-ferme.webp",
    "ecrin-ouvert": "ecrin/ecrin-gourmand-ouvert.webp",
    "ecrin-garni": "ecrin/ecrin-gourmand-garni.webp",
    "ecrin-gateau": "ecrin/ecrin-gourmand-gateau-emmenagement.webp",
    "buffet": "buffet/buffet-gourmand-la-marilyn.webp",
}

os.makedirs(OUT, exist_ok=True)
info = {}
for key, rel in SELECTION.items():
    src = os.path.join(SITE, rel)
    ext = os.path.splitext(rel)[1]
    shutil.copyfile(src, os.path.join(OUT, key + ext))
    im = Image.open(src).convert("RGB")
    info[key] = {"file": key + ext, "width": im.width, "height": im.height, "source": rel}
    im.resize((max(1, im.width // 6), max(1, im.height // 6)), Image.LANCZOS).filter(ImageFilter.GaussianBlur(6)).save(
        os.path.join(OUT, key + "-flou.jpg"), quality=80)
shutil.copyfile(os.path.join(SITE, "logo-la-marilyn.png"), os.path.join(ROOT, "public", "noel", "logo-la-marilyn.png"))
json.dump(info, open(os.path.join(ROOT, "src", "noel", "data", "photos.json"), "w"), indent=2)
print(len(info), "photos")
