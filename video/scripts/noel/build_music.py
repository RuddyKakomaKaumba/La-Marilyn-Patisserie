"""Film de Noël 2026 : musique originale et effets sonores.

  python scripts/noel/build_music.py

Composition originale (mélodie, harmonie et arrangement écrits ici, sans
reprise d'un chant existant), entièrement synthétisée : aucun échantillon
tiers, exploitation commerciale libre.

120 BPM : 15 images par temps, 60 par mesure à 30 i/s ; 20 mesures = 40 s.
  1-3   Décembre est là : célesta, cordes, cascade de clochettes (sans batterie)
  4-7   Le plaisir de partager : pizzicato, grelots discrets, battement léger
  8-12  Les créations : le rythme s'anime (claps, grelots, cuivres)
  13-16 La signature : sommet, impact, chœurs, mélodie à l'octave
  17-20 Final : retour au calme, accord final sur la mesure 19
"""
import os, sys
import numpy as np
import soundfile as sf
from scipy import signal

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "audio"))
sys.path.insert(0, os.path.join(HERE, "..", "tutoriel"))
import build_audio as A  # noqa: E402  célesta, piano, cordes, réverbération
import build_music as T  # noqa: E402  batterie et percussions

SR = 48000
BEAT = 0.5
BAR = 2.0
STEP = BEAT / 4
BARS = 20
TOTAL = BARS * BAR
FINAL_BAR = 19
OUT = os.path.join(HERE, "..", "..", "public", "noel", "audio")
rng = np.random.default_rng(1225)

SECTIONS = {"ouverture": (1, 3), "partage": (4, 7), "creations": (8, 12), "signature": (13, 16), "final": (17, 20)}


def section(b):
    for k, (a, z) in SECTIONS.items():
        if a <= b <= z:
            return k
    return "final"


def at(b, step=0.0):
    return (b - 1) * BAR + step * STEP


def buf(seconds=TOTAL + 4):
    return np.zeros((int(seconds * SR), 2))


add = T.add
hz = A.hz


# --------------------------------------------------------------- timbres
def jingle(vel=1.0):
    """Grelots : grappe de partiels métalliques, secoués."""
    n = int(0.22 * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for k in range(7):
        f = rng.uniform(4800, 11500)
        d = rng.uniform(0, 0.012)
        i = int(d * SR)
        y[i:] += np.sin(2 * np.pi * f * t[: n - i]) * np.exp(-t[: n - i] * rng.uniform(22, 40)) * rng.uniform(0.4, 1)
    y += A.hp(rng.standard_normal(n), 6000) * np.exp(-t * 60) * 0.35
    return y * vel * 0.05


def bell_tree(up=False, vel=1.0, dur=0.9):
    """Cascade de clochettes (glissando cristallin)."""
    out = np.zeros((int((dur + 2.2) * SR), 2))
    scale = [79, 81, 83, 86, 88, 91, 93, 95, 98, 100]
    notes = scale if up else scale[::-1]
    for i, m in enumerate(notes):
        tt = (i / len(notes)) ** 1.1 * dur
        add(out, A.bell(m, 0.15, 0.35 + 0.25 * (i / len(notes))), tt, 1.0, -0.8 + 1.6 * i / len(notes))
    return out * vel


def pizz(m, vel=1.0):
    """Pizzicato de cordes : pincé court et rond."""
    n = int(0.5 * SR)
    t = np.arange(n) / SR
    f = hz(m)
    y = (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) * np.exp(-t * 18)) * np.exp(-t * 9)
    y[: int(0.003 * SR)] *= np.linspace(0, 1, int(0.003 * SR))
    return y * vel * 0.22


def brass(notes, vel=1.0, dur=0.22):
    """Accord de cuivres (synthèse), attaque vive et filtre qui s'ouvre."""
    n = int((dur + 0.3) * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for m in notes:
        for det in (-0.05, 0.05):
            f = hz(m + det)
            out += 2 * ((f * t + rng.random()) % 1) - 1
    e = np.clip(t / 0.015, 0, 1) * np.exp(-np.clip(t - dur, 0, None) * 18)
    # Filtre dynamique : brillant à l'attaque, plus feutré ensuite
    bright = A.lp(out, 3200)
    dark = A.lp(out, 1100)
    mixk = np.exp(-t * 9)
    y = (bright * mixk + dark * (1 - mixk)) * e
    return y * vel * 0.045


def choir(notes, dur, vel=1.0):
    """Chœur « aah » : dents de scie filtrées par des formants."""
    n = int((dur + 1.0) * SR)
    t = np.arange(n) / SR
    src = np.zeros(n)
    for m in notes:
        for det in (-0.1, 0.0, 0.1):
            f = hz(m + det) * (1 + 0.004 * np.sin(2 * np.pi * 5 * t + m))
            src += 2 * ((np.cumsum(f) / SR + rng.random()) % 1) - 1
    y = A.bp(src, 650, 800) * 1.0 + A.bp(src, 1100, 1300) * 0.6 + A.bp(src, 2500, 2800) * 0.25
    e = np.clip(t / 0.5, 0, 1) * np.clip((dur + 1.0 - t) / 1.0, 0, 1)
    return np.stack([y * e, np.roll(y * e, 240)], axis=1) * vel * 0.05


def timpani(m=43, vel=1.0):
    n = int(1.6 * SR)
    t = np.arange(n) / SR
    f = hz(m) * (1 + 0.08 * np.exp(-t * 8))
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.4) + A.lp(rng.standard_normal(n), 400) * np.exp(-t * 25) * 0.4
    return y * vel * 0.5


# --------------------------------------------------------------- harmonie
# Sol majeur : I – vi – IV – V, voicings chaleureux
G = (43, [59, 62, 67, 71])
Em = (40, [59, 64, 67, 71])
C = (48, [60, 64, 67, 72])
D = (50, [57, 62, 66, 69])
LOOP = [G, Em, C, D]
CHORD = {b: LOOP[(b - 1) % 4] for b in range(1, BARS + 1)}
CHORD.update({16: (50, [57, 62, 66, 72]), 18: (50, [57, 62, 66, 69]), 19: (43, [55, 59, 62, 67, 69, 71, 74]), 20: (43, [55, 59, 62, 67, 71, 74])})

# Mélodie A (douce) et B (rythmée), sur quatre mesures : (double croche, note)
MEL_A = [
    [(0, 74), (4, 71), (6, 74), (8, 79), (12, 78)],
    [(0, 76), (6, 71), (8, 74), (12, 71)],
    [(0, 72), (4, 76), (6, 79), (8, 81), (12, 79)],
    [(0, 78), (4, 76), (8, 74), (10, 76), (12, 78)],
]
MEL_B = [
    [(0, 79), (3, 79), (6, 81), (8, 79), (10, 76), (12, 74)],
    [(0, 76), (3, 74), (6, 71), (10, 74), (12, 76)],
    [(0, 72), (3, 76), (6, 79), (8, 84), (10, 83), (12, 81)],
    [(0, 78), (3, 81), (6, 78), (8, 76), (12, 74)],
]


def build():
    soft = buf()   # célesta, piano, cordes, chœurs : réverbération longue
    rhythm = buf()  # batterie, grelots, basse : réverbération courte
    fx = buf()
    kicks = []
    for b in range(1, BARS + 1):
        sec = section(b)
        root, notes = CHORD[b]
        t0 = at(b)
        k = (b - 1) % 4
        final = b >= FINAL_BAR
        # Cordes : présentes partout, plus amples au sommet
        lvl = {"ouverture": 0.7, "partage": 0.6, "creations": 0.85, "signature": 1.15, "final": 0.95}[sec]
        if b < FINAL_BAR:
            add(soft, A.pad(notes, BAR + 0.2, lvl, attack=1.2 if b == 1 else 0.4, release=1.0, bright=1300 + 40 * b), t0)
        if sec == "signature":
            add(soft, choir([n + 12 for n in notes[1:]], BAR, 1.0), t0)
        # Mélodie : célesta (ouverture), piano (partage), célesta et cuivres (créations), octaves (signature)
        if not final:
            mel = MEL_B[k] if sec in ("creations",) else MEL_A[k]
            for s, m in mel:
                tt = t0 + s * STEP
                if sec == "ouverture":
                    add(soft, A.bell(m + 12, 0.35, 0.55), tt, 1.0, 0.2)
                elif sec == "partage":
                    add(soft, A.piano(m, 0.4, 0.6), tt, 1.0, 0.15)
                    if s in (0, 8):
                        add(soft, A.bell(m + 12, 0.3, 0.25), tt, 1.0, -0.3)
                elif sec == "creations":
                    add(soft, A.bell(m + 12, 0.25, 0.5), tt, 1.0, 0.25)
                    add(soft, A.piano(m, 0.3, 0.55), tt, 1.0, -0.1)
                elif sec == "signature":
                    add(soft, A.piano(m, 0.45, 0.85), tt, 1.0, 0.1)
                    add(soft, A.bell(m + 12, 0.35, 0.6), tt, 1.0, 0.3)
                    add(soft, A.piano(m - 12, 0.45, 0.5), tt, 1.0, -0.2)
                elif sec == "final" and b < FINAL_BAR:
                    add(soft, A.bell(m + 12, 0.4, 0.5), tt, 1.0, 0.2)
        # Piano : accords en blanches (ouverture), arpèges (partage)
        if sec == "ouverture" and b > 1:
            add(soft, A.piano(notes[0] - 12, 1.8, 0.4), t0)
        if sec in ("partage", "final") and b < FINAL_BAR:
            for i, s in enumerate((0, 4, 8, 12)):
                add(soft, A.piano(notes[i % len(notes)], 0.5, 0.32), t0 + s * STEP, 1.0, (i - 1.5) * 0.25)
        # Pizzicato et basse
        if sec in ("partage", "creations", "signature"):
            for s, iv in ((0, 0), (4, 7), (8, 12), (12, 7)):
                add(rhythm, pizz(root + 12 + iv, 0.55 if sec == "partage" else 0.8), t0 + s * STEP, 1.0, -0.3)
            add(rhythm, A.bass(root, BAR * 0.45, 0.6 if sec == "partage" else 0.9), t0)
            add(rhythm, A.bass(root + (7 if sec != "partage" else 0), BAR * 0.4, 0.6), t0 + 8 * STEP)
        # Batterie
        if sec == "partage":
            for s in (0, 8):
                add(rhythm, T.lp(T.kick(0.55), 1200), t0 + s * STEP)
                kicks.append(t0 + s * STEP)
            for s in range(0, 16, 2):
                add(rhythm, jingle(0.55 if s % 4 else 0.8), t0 + s * STEP, 1.0, 0.4)
        if sec in ("creations", "signature"):
            for bb in range(4):
                add(rhythm, T.kick(0.75 if sec == "creations" else 0.9), t0 + bb * BEAT)
                kicks.append(t0 + bb * BEAT)
            for bb in (1, 3):
                add(rhythm, T.clap(0.8), t0 + bb * BEAT, 1.0, 0.05)
            for s in range(16):
                add(rhythm, jingle(0.9 if s % 4 == 2 else 0.5), t0 + s * STEP + (0.012 if s % 2 else 0), 1.0, 0.45)
            for s in (2, 7, 10):
                add(soft, brass(notes, 0.9 if s == 2 else 0.7), t0 + s * STEP)
        # Roulements avant chaque partie
        if b + 1 in (8, 13):
            for i, s in enumerate((12, 13, 14, 15)):
                add(rhythm, T.snare(0.45 + 0.15 * i), t0 + s * STEP, 1.0, 0.1)
        if b == 7 or b == 12:
            add(fx, T.noise_sweep(BAR, 400, 8000, 0.5), t0)
        if b == 16:
            add(fx, T.noise_sweep(BAR, 300, 6000, 0.35, reverse=True), t0)

    # Moments forts
    add(fx, bell_tree(False, 0.9), at(1) + 0.1)
    add(fx, bell_tree(True, 0.6), at(4) - 0.6)
    add(fx, T.impact(0.6), at(8))
    add(rhythm, timpani(43, 1.0), at(13))
    add(fx, T.impact(0.9), at(13))
    add(fx, bell_tree(False, 0.9), at(13) + 0.05)
    # Accord final : piano, cordes, chœurs, célesta, timbale et clochettes
    t_end = at(FINAL_BAR)
    root, notes = CHORD[FINAL_BAR]
    for i, m in enumerate([root - 12, root] + notes):
        add(soft, A.piano(m, 4.5, 0.8), t_end + i * 0.012, 1.0, (i - 4) * 0.12)
    add(soft, A.pad(notes, 3.5, 1.2, attack=0.05, release=2.0, bright=2200), t_end)
    add(soft, choir([n + 12 for n in notes[2:]], 3.0, 1.2), t_end)
    add(rhythm, timpani(31, 1.1), t_end)
    add(fx, bell_tree(True, 1.0, dur=1.2), t_end)
    add(fx, T.impact(0.8), t_end)

    # Compression latérale légère sur les parties rythmées
    n = len(soft)
    duck = np.ones(n)
    for kt in kicks:
        i = int(kt * SR)
        m = min(n - i, int(0.25 * SR))
        if m > 0:
            duck[i:i + m] = np.minimum(duck[i:i + m], 1 - 0.3 * np.exp(-np.arange(m) / SR / 0.09))
    soft = A.reverb(soft * duck[:, None], 2.8, 0.32)
    rhythm = A.reverb(rhythm, 0.8, 0.08, seed=5)
    fx = A.reverb(fx, 2.2, 0.25, seed=9)
    mix = soft + rhythm + fx * 0.8
    mix = A.hp(mix, 35)
    t = np.arange(len(mix)) / SR
    mix *= np.clip(t / 0.4, 0, 1)[:, None]
    mix *= np.clip((TOTAL - t) / 2.5, 0, 1)[:, None] ** 1.2
    mix = mix[: int(TOTAL * SR)]
    mix = np.tanh(mix * 1.3) / np.tanh(1.3)
    return mix / np.abs(mix).max() * 0.9


# ----------------------------------------------------------------- effets
def stereo(x):
    return x if x.ndim == 2 else np.stack([x, x], axis=1)


def sfx_sparkle():
    """Scintillement : quelques notes cristallines très aiguës."""
    out = np.zeros((int(1.6 * SR), 2))
    for i in range(7):
        add(out, A.bell(rng.choice([91, 95, 98, 100, 103]), 0.1, 0.4), i * 0.045 + rng.uniform(0, 0.02), 1.0, rng.uniform(-0.8, 0.8))
    return A.reverb(out, 1.4, 0.3)


def sfx_whoosh():
    s = T.noise_sweep(0.55, 400, 6500, 1.0)
    e = np.sin(np.linspace(0, np.pi, len(s))) ** 1.3
    s = s * e[:, None]
    return A.reverb(s / np.abs(s).max() * 0.8, 0.6, 0.15)


def sfx_ribbon():
    """Ruban qui traverse l'écran : souffle soyeux et léger frottement."""
    s = T.noise_sweep(0.7, 900, 4200, 1.0)
    e = np.sin(np.linspace(0, np.pi, len(s))) ** 1.6
    silk = A.bp(rng.standard_normal((len(s), 2)), 2500, 6000) * e[:, None] * 0.15
    s = s * e[:, None] + silk
    return A.reverb(s / np.abs(s).max() * 0.7, 0.8, 0.2)


def sfx_bulb():
    """Ampoule de guirlande qui s'allume : petit « tink »."""
    out = np.zeros((int(0.8 * SR), 2))
    add(out, A.bell(rng.choice([93, 96, 98]), 0.05, 0.6), 0.0, 1.0, rng.uniform(-0.5, 0.5))
    return A.reverb(out, 0.8, 0.2)


def sfx_reveal():
    """Révélation : souffle qui monte et scintillement."""
    out = np.zeros((int(2.2 * SR), 2))
    add(out, T.noise_sweep(0.8, 300, 5000, 0.8), 0.0)
    add(out, sfx_sparkle(), 0.7)
    return out


def sfx_impact():
    out = np.zeros((int(2.4 * SR), 2))
    add(out, T.impact(1.0), 0.0)
    add(out, sfx_sparkle(), 0.02)
    return A.reverb(out, 1.4, 0.2)


def norm(x, peak):
    x = stereo(x)
    return x / np.abs(x).max() * peak


def main():
    os.makedirs(OUT, exist_ok=True)
    files = {
        "musique.wav": build(),
        "sfx-sparkle.wav": norm(sfx_sparkle(), 0.55),
        "sfx-whoosh.wav": norm(sfx_whoosh(), 0.6),
        "sfx-ribbon.wav": norm(sfx_ribbon(), 0.6),
        "sfx-bulb.wav": norm(sfx_bulb(), 0.4),
        "sfx-reveal.wav": norm(sfx_reveal(), 0.65),
        "sfx-impact.wav": norm(sfx_impact(), 0.8),
    }
    for name, data in files.items():
        sf.write(os.path.join(OUT, name), data, SR, subtype="PCM_16")
        print(name, round(len(data) / SR, 2), "s")


if __name__ == "__main__":
    main()
