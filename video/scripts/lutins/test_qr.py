"""Décode le QR code du clap de fin sur une image du film (OpenCV et zxing-cpp),
dans plusieurs conditions : image pleine, écran de téléphone, photo d'écran simulée.

    pip install opencv-python-headless zxing-cpp
    python3 scripts/lutins/test_qr.py image.png
"""
import sys

import cv2
import numpy as np
import zxingcpp

URL = "https://la-marilyn-patisserie.vercel.app/"
im = cv2.imread(sys.argv[1])
det = cv2.QRCodeDetector()
rng = np.random.default_rng(1)
ok = True


def check(img, name):
    global ok
    cv = det.detectAndDecode(img)[0]
    zx = [r.text for r in zxingcpp.read_barcodes(cv2.cvtColor(img, cv2.COLOR_BGR2RGB))]
    good = URL in zx or cv == URL
    ok &= good
    print(f"{'OK ' if good else 'ÉCHEC'} {name:48s} opencv={cv or '-'}  zxing={zx[0] if zx else '-'}")


def photo(img, blur, noise, q, warp, out):
    h, w = img.shape[:2]
    src = np.float32([[0, 0], [w, 0], [w, h], [0, h]])
    d = warp
    dst = np.float32([[d * w, d * 0.6 * h], [w - d * 0.4 * w, d * h], [w - d * w, h - d * 0.5 * h], [d * 0.3 * w, h - d * h]])
    p = cv2.warpPerspective(img, cv2.getPerspectiveTransform(src, dst), (w, h), borderValue=(30, 30, 30))
    p = cv2.GaussianBlur(p, (0, 0), blur)
    p = np.clip(p * 0.85 + 20 + rng.normal(0, noise, p.shape), 0, 255).astype(np.uint8)
    p = cv2.imdecode(cv2.imencode(".jpg", p, [cv2.IMWRITE_JPEG_QUALITY, q])[1], 1)
    return cv2.resize(p, out)


check(im, "image 1080×1920")
check(cv2.resize(im, (390, 693), interpolation=cv2.INTER_AREA), "écran de téléphone (390 px de large)")
crop = im[1000:1700, 190:890]
check(photo(crop, 1.8, 8, 60, 0.08, (720, 720)), "photo visant le QR (angle, flou, bruit, JPEG)")
check(photo(crop, 2.5, 12, 45, 0.12, (480, 480)), "photo visant le QR (conditions dégradées)")
check(photo(im, 1.4, 8, 60, 0.05, (1080, 1920)), "photo de tout l'écran")
sys.exit(0 if ok else 1)
