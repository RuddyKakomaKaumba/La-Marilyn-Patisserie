"""QR code du clap de fin, généré techniquement (bibliothèque segno) à partir
de l'URL officielle du site. Écrit src/lutins/data/qr.json (matrice de modules).

    pip install segno && python3 scripts/lutins/make_qr.py
"""
import json
import os

import segno

URL = "https://la-marilyn-patisserie.vercel.app/"
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

qr = segno.make(URL, error="q", micro=False, boost_error=False)
rows = ["".join("1" if m else "0" for m in row) for row in qr.matrix]
out = os.path.join(ROOT, "src", "lutins", "data", "qr.json")
with open(out, "w") as fh:
    json.dump({"url": URL, "version": qr.version, "error": qr.error, "size": len(rows), "rows": rows}, fh, indent=1)
print(out, "version", qr.version, "correction", qr.error, "modules", len(rows))
