"""Film de Noël V2 « L'atelier des petites attentions » : musique et sons.

  python scripts/noel2/build_audio.py

Produit public/noel2/audio/musique.wav et public/noel2/audio/atelier.wav
(tout le sound design de l'atelier, placé sur les repères de
src/noel2/data/cues.json : l'image et le son partagent les mêmes instants).

Composition originale, entièrement synthétisée (aucun échantillon tiers).
120 BPM : 15 images par temps, 60 par mesure.
  mesures 1-3   l'atelier s'éveille : mystère, boîte à musique, tic-tac
  mesures 4-8   la fabrication : pizzicato, mécanique joyeuse (fa majeur)
  mesures 9-13  les gourmandises : pleine énergie, grelots, cuivres
  mesures 14-18 le cadeau : plus chaleureux, cordes et piano
  mesures 19-23 le clap de fin : atterrissage, accord de résolution, coda douce
"""
import importlib.util, json, os
import numpy as np
import soundfile as sf
from scipy import signal

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..", "..")


def load(name, rel):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, rel))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


A = load("ml_audio", "../audio/build_audio.py")        # célesta, piano, cordes, réverbération
T = load("ml_tuto", "../tutoriel/build_music.py")      # batterie, bruits filtrés
N = load("ml_noel1", "../noel/build_music.py")         # grelots, pizzicato, cuivres, chœurs

CUES = json.load(open(os.path.join(ROOT, "src", "noel2", "data", "cues.json")))
FPS = CUES["fps"]
SR = 48000
BEAT, BAR, STEP = 0.5, 2.0, 0.125
TOTAL = CUES["duration"] / FPS  # 45 s
OUT = os.path.join(ROOT, "public", "noel2", "audio")
rng = np.random.default_rng(2412)
add = T.add
hz = A.hz


def sec(frame):
    return frame / FPS


def at(bar, step=0.0):
    return (bar - 1) * BAR + step * STEP


def buf():
    return np.zeros((int((TOTAL + 4) * SR), 2))


# ---------------------------------------------------------------- musique
Dm = (38, [57, 62, 65, 69, 76])
Bbm7 = (46, [58, 62, 65, 69])
F = (41, [57, 60, 65, 69, 72])
Dm7 = (38, [57, 60, 62, 65, 69])
Bb = (46, [58, 62, 65, 70])
C = (48, [55, 60, 64, 67, 70])
Am = (45, [57, 60, 64, 69])
Fadd9 = (41, [53, 57, 60, 65, 67, 69, 72])

JOY = [F, Dm7, Bb, C]
WARM = [Bb, C, Am, Dm7, Bb]
CHORDS = {1: Dm, 2: Dm, 3: Bbm7}
for b in range(4, 14):
    CHORDS[b] = JOY[(b - 4) % 4]
for i, b in enumerate(range(14, 19)):
    CHORDS[b] = WARM[i]
CHORDS.update({18: C, 19: Bb, 20: Fadd9, 21: Fadd9, 22: Fadd9, 23: Fadd9})

MYSTERY = [(0, 74), (3, 77), (6, 81), (9, 76), (12, 74)]  # boîte à musique (ré mineur)
HOOK = [  # thème de l'atelier (fa majeur), sur deux mesures
    [(0, 72), (2, 74), (4, 77), (8, 76), (10, 74), (12, 72)],
    [(0, 74), (2, 72), (4, 69), (8, 70), (10, 72), (14, 77)],
]


def section(b):
    return "eveil" if b <= 3 else "fabrication" if b <= 8 else "gourmandises" if b <= 13 else "cadeau" if b <= 18 else "clap"


def woodblock(m=84, vel=1.0):
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    y = np.sin(2 * np.pi * hz(m) * t) * np.exp(-t * 60) + 0.4 * np.sin(2 * np.pi * hz(m) * 2.7 * t) * np.exp(-t * 90)
    return y * vel * 0.22


def tick(vel=1.0, bright=1.0):
    n = int(0.03 * SR)
    t = np.arange(n) / SR
    y = A.bp(rng.standard_normal(n), 2500 * bright, 7000 * bright) * np.exp(-t * 400)
    return y * vel * 0.35


def build_music():
    soft = buf()
    rhythm = buf()
    kicks = []
    for b in range(1, 24):
        sct = section(b)
        root, notes = CHORDS[b]
        t0 = at(b)
        if sct == "eveil":
            add(soft, A.pad(notes[:4], BAR + 0.4, 0.5 + 0.15 * b, attack=1.4 if b == 1 else 0.6, release=1.2, bright=900 + 150 * b), t0)
            add(soft, A.bass(root - 12, BAR, 0.35), t0)
            if b >= 2:
                for s, m in MYSTERY:
                    add(soft, A.bell(m + 12, 0.4, 0.42), t0 + s * STEP, 1.0, 0.25)
            if b == 3:  # le mécanisme se met en marche : tic-tac
                for s in range(0, 16, 2 if b == 3 else 4):
                    add(rhythm, woodblock(91 if s % 4 else 86, 0.5 + 0.03 * s), t0 + s * STEP, 1.0, 0.3)
        elif sct in ("fabrication", "gourmandises"):
            full = sct == "gourmandises"
            add(soft, A.pad(notes[:4], BAR + 0.2, 0.55 if not full else 0.7, attack=0.3, release=0.8, bright=1500), t0)
            for s, iv in ((0, 0), (4, 7), (8, 12), (12, 7)):
                add(rhythm, N.pizz(root + 12 + iv, 0.75), t0 + s * STEP, 1.0, -0.3)
            add(rhythm, A.bass(root, BAR * 0.45, 0.8), t0)
            add(rhythm, A.bass(root + 7, BAR * 0.3, 0.55), t0 + 8 * STEP)
            # Mécanique joyeuse : bois et clics en croches
            for s in range(0, 16, 2):
                add(rhythm, woodblock(88 if s % 4 else 84, 0.55), t0 + s * STEP + (0.01 if s % 4 else 0), 1.0, 0.35)
            if b >= 6 or full:
                for bb in range(4):
                    if full or bb % 2 == 0:
                        add(rhythm, T.kick(0.6 if not full else 0.75), t0 + bb * BEAT)
                        kicks.append(t0 + bb * BEAT)
                for s in range(0, 16, 1 if full else 2):
                    add(rhythm, N.jingle(0.8 if s % 4 == 2 else 0.45), t0 + s * STEP + (0.012 if s % 2 else 0), 1.0, 0.45)
            if full:
                for bb in (1, 3):
                    add(rhythm, T.clap(0.7), t0 + bb * BEAT, 1.0, 0.05)
                for s in (2, 7, 10):
                    add(soft, N.brass(notes[:4], 0.75 if s == 2 else 0.55), t0 + s * STEP)
            half = (b - 4) % 2
            for s, m in HOOK[half]:
                v = 0.6 if full else 0.5
                add(soft, A.bell(m + 12, 0.3, v), t0 + s * STEP, 1.0, 0.2)
                if full:
                    add(soft, A.piano(m, 0.3, 0.45), t0 + s * STEP, 1.0, -0.15)
        elif sct == "cadeau":
            # Plus chaleureux : cordes, piano en arpèges lents, battement doux
            add(soft, A.pad(notes, BAR + 0.3, 0.95, attack=0.5, release=1.2, bright=1700), t0)
            add(soft, N.choir([n + 12 for n in notes[1:4]], BAR, 0.6), t0)
            for i, s in enumerate((0, 3, 6, 8, 11, 14)):
                add(soft, A.piano(notes[i % len(notes)] + (12 if i > 2 else 0), 0.6, 0.5), t0 + s * STEP, 1.0, (i - 2.5) * 0.2)
            add(rhythm, A.bass(root, BAR * 0.9, 0.75), t0)
            add(rhythm, T.lp(T.kick(0.5), 900), t0)
            add(rhythm, T.lp(T.kick(0.4), 900), t0 + 2 * BEAT)
            kicks += [t0, t0 + 2 * BEAT]
            for s in range(0, 16, 4):
                add(rhythm, N.jingle(0.4), t0 + s * STEP + 2 * STEP, 1.0, 0.45)
            if b in (15, 17):
                for s, m in HOOK[0]:
                    add(soft, A.piano(m + 12, 0.45, 0.5), t0 + s * STEP, 1.0, 0.1)
        else:  # clap de fin
            if b == 19:
                add(soft, A.pad(notes, BAR, 0.9, attack=0.3, release=0.6, bright=1600), t0)
                add(rhythm, A.bass(root, BAR * 0.8, 0.7), t0)
            if b == 20:
                # Accord de résolution (le logo apparaît)
                for i, m in enumerate([root - 12, root] + notes):
                    add(soft, A.piano(m, 5.0, 0.75), t0 + i * 0.014, 1.0, (i - 4) * 0.12)
                add(soft, A.pad(notes, 6.5, 1.1, attack=0.08, release=2.5, bright=2100), t0)
                add(soft, N.choir([n + 12 for n in notes[2:6]], 5.0, 1.0), t0)
                add(rhythm, N.timpani(29, 0.9), t0)
            if b == 21:
                # Coda : le thème, doucement, à la boîte à musique
                for s, m in HOOK[0]:
                    add(soft, A.bell(m + 12, 0.5, 0.45), t0 + s * STEP, 1.0, 0.25)
            if b == 22:
                add(soft, A.bell(89, 1.5, 0.5), t0 + 0.5, 1.0, 0.1)
        # Montées vers chaque partie
        if b in (3, 8, 13):
            add(soft, T.noise_sweep(BAR, 300, 6000, 0.35), t0)
    # Compression latérale légère
    n = len(soft)
    duck = np.ones(n)
    for kt in kicks:
        i = int(kt * SR)
        m = min(n - i, int(0.25 * SR))
        if m > 0:
            duck[i:i + m] = np.minimum(duck[i:i + m], 1 - 0.28 * np.exp(-np.arange(m) / SR / 0.09))
    soft = A.reverb(soft * duck[:, None], 2.8, 0.3)
    rhythm = A.reverb(rhythm, 0.9, 0.08, seed=5)
    mix = A.hp(soft + rhythm, 35)
    t = np.arange(len(mix)) / SR
    mix *= np.clip(t / 0.6, 0, 1)[:, None]
    # Fin en douceur : la coda s'éteint avant la dernière image (aucun arrêt brusque)
    mix *= np.clip((TOTAL - 0.3 - t) / 4.0, 0, 1)[:, None] ** 1.4
    mix = mix[: int(TOTAL * SR)]
    mix = np.tanh(mix * 1.25) / np.tanh(1.25)
    return mix / np.abs(mix).max() * 0.9


# ------------------------------------------------------- sons de l'atelier
def grelot():
    """Grelot d'ouverture : quelques secousses, de plus en plus légères."""
    out = np.zeros((int(2.0 * SR), 2))
    for i, (d, v) in enumerate([(0, 1.0), (0.09, 0.8), (0.17, 0.65), (0.33, 0.45), (0.5, 0.25)]):
        for k in range(3):
            add(out, N.jingle(v * 1.6), d + k * 0.012, 1.0, 0.15)
    return A.reverb(out, 1.8, 0.35)


def paper_slide(dur=1.1):
    n = int(dur * SR)
    t = np.arange(n) / SR
    noise = A.bp(rng.standard_normal(n), 1500, 6500)
    am = 0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 23 * t + rng.random()))
    e = np.sin(np.linspace(0, np.pi, n)) ** 0.8
    return np.stack([noise * am * e, np.roll(noise * am * e, 80)], axis=1) * 0.12


def clunk(vel=1.0):
    n = int(0.5 * SR)
    t = np.arange(n) / SR
    y = np.sin(2 * np.pi * np.cumsum(140 + 80 * np.exp(-t * 40)) / SR) * np.exp(-t * 18)
    y += A.bp(rng.standard_normal(n), 2000, 6000) * np.exp(-t * 120) * 0.25
    return y * vel * 0.5


def lamp_on():
    out = np.zeros((int(1.4 * SR), 2))
    add(out, A.bell(96, 0.06, 0.5), 0.0, 1.0, 0.2)
    n = int(1.2 * SR)
    t = np.arange(n) / SR
    hum = np.sin(2 * np.pi * 100 * t) * 0.03 * np.clip(t / 0.05, 0, 1) * np.exp(-t * 2.5)
    add(out, hum, 0.02)
    return out


def ratchet(start, end, rate0, rate1, vel=1.0, pitch=1.0):
    """Clics d'engrenage dont la cadence suit la vitesse de la machine."""
    out = np.zeros((int((end - start + 0.5) * SR), 2))
    t, k = 0.0, 0
    while t < end - start:
        r = rate0 + (rate1 - rate0) * min(1, t / max(0.01, end - start))
        add(out, tick(vel * (0.8 + 0.2 * (k % 3 == 0)), pitch), t, 1.0, rng.uniform(-0.3, 0.3))
        t += 1.0 / max(0.5, r)
        k += 1
    return out


def whir(dur, f0=90, f1=140, vel=1.0):
    """Moteur discret (bras, grue) : bourdonnement qui monte puis redescend."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = f0 + (f1 - f0) * np.sin(np.pi * t / dur)
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = (np.sin(ph) + 0.4 * np.sin(2 * ph) + 0.2 * np.sin(3 * ph)) * np.sin(np.pi * t / dur) ** 0.6
    return A.lp(y, 1200) * vel * 0.06


def roll(dur, vel=1.0):
    """Plateau qui roule sur le tapis : grondement doux, rouleaux réguliers."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = A.lp(rng.standard_normal(n), 380) * (0.7 + 0.3 * np.sin(2 * np.pi * 9 * t))
    e = np.clip(t / 0.15, 0, 1) * np.clip((dur - t) / 0.2, 0, 1)
    return y * e * vel * 0.35


def sparkle(n_notes=6, vel=1.0):
    out = np.zeros((int(1.6 * SR), 2))
    for i in range(n_notes):
        add(out, A.bell(int(rng.choice([91, 94, 96, 98, 101])), 0.1, 0.35 * vel), i * 0.05 + rng.uniform(0, 0.02), 1.0, rng.uniform(-0.7, 0.7))
    return A.reverb(out, 1.3, 0.3)


def ribbon_rustle(dur=0.6):
    n = int(dur * SR)
    t = np.arange(n) / SR
    crackle = A.bp(rng.standard_normal(n), 3000, 9000) * (rng.random(n) > 0.86) * 1.6
    silk = A.bp(rng.standard_normal(n), 1500, 5000) * 0.35
    e = np.sin(np.linspace(0, np.pi, n)) ** 0.7
    y = (crackle + silk) * e
    return np.stack([y, np.roll(y, 120)], axis=1) * 0.18


def thump(vel=1.0):
    n = int(0.4 * SR)
    t = np.arange(n) / SR
    y = np.sin(2 * np.pi * np.cumsum(95 + 40 * np.exp(-t * 30)) / SR) * np.exp(-t * 16) + A.lp(rng.standard_normal(n), 900) * np.exp(-t * 40) * 0.4
    return y * vel * 0.45


def pop(vel=1.0):
    n = int(0.25 * SR)
    t = np.arange(n) / SR
    f = 400 + 700 * (1 - np.exp(-t * 35))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 18) * vel * 0.3


def validation():
    """Son de validation du cadeau : deux notes rondes et un éclat cristallin."""
    out = np.zeros((int(2.6 * SR), 2))
    add(out, A.bell(81, 0.3, 1.2), 0.0, 1.0, -0.15)
    add(out, A.bell(88, 0.6, 1.3), 0.13, 1.0, 0.15)
    add(out, sparkle(7, 0.9), 0.15)
    return A.reverb(out, 1.6, 0.3)


def candle():
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    y = A.bp(rng.standard_normal(n), 600, 3000) * np.exp(-t * 14) * np.clip(t / 0.02, 0, 1)
    return y * 0.15


def final_tinkle():
    out = np.zeros((int(3.0 * SR), 2))
    for i, m in enumerate([89, 93, 96, 101]):
        add(out, A.bell(m, 0.5, 0.7 - i * 0.08), i * 0.07, 1.0, (i - 1.5) * 0.35)
    return A.reverb(out, 2.2, 0.35)


def build_atelier():
    out = buf()
    C = CUES
    add(out, grelot(), sec(C["grelot"]))
    add(out, lamp_on() * 0.5, sec(C["workLamp"]))
    add(out, paper_slide(sec(C["envSlot"] - C["envStart"]) + 0.1), sec(C["envStart"]))
    add(out, clunk(0.9), sec(C["envSlot"]))
    add(out, lamp_on(), sec(C["machineLamp"]))
    # Engrenages : ils démarrent, accélèrent, puis tournent jusqu'à la fin de la fabrication
    add(out, ratchet(sec(C["gearsStart"]), sec(C["gearsStart"]) + 2.0, 2, 10, 0.9), sec(C["gearsStart"]))
    add(out, ratchet(0, sec(C["scenes"]["gourmandises"]) - sec(C["gearsStart"]) - 2.0, 10, 10, 0.55, 0.8), sec(C["gearsStart"]) + 2.0)
    for i in range(14):
        add(out, A.bell(int(rng.choice([96, 98, 100])), 0.05, 0.18), sec(C["garlandOn"] + i * 4), 1.0, -0.8 + i * 0.12)
    add(out, whir(1.0, 70, 110, 1.2), sec(C["ovenOpen"]))
    add(out, clunk(0.5), sec(C["ovenOpen"] + 20))
    add(out, roll(sec(C["gantryStop"] - C["trayOut"])), sec(C["trayOut"]))
    add(out, clunk(0.35), sec(C["gantryStop"]))
    a, b = C["gantrySweep"]
    add(out, whir(sec(b - a), 140, 260, 1.4), sec(a))
    add(out, sparkle(8), sec(a + 12))
    add(out, sparkle(6, 0.8), sec(a + 34))
    add(out, roll(sec(C["turntable"][0] - C["trayResume"])), sec(C["trayResume"]))
    add(out, whir(sec(C["turntable"][1] - C["turntable"][0]), 90, 130, 1.0), sec(C["turntable"][0]))
    add(out, clunk(0.4), sec(C["turntable"][1]))
    add(out, sparkle(5, 0.6), sec(C["arch"][0] + 8))
    # Galerie : roulements, bras robotisé
    add(out, roll(9.5, 0.7), sec(C["galleryReveal"]))
    add(out, whir(0.9, 120, 220, 1.1), sec(C["robotGrip"] - 25))
    add(out, tick(1.4, 0.8), sec(C["robotGrip"]))
    add(out, whir(1.4, 120, 200, 1.1), sec(C["robotGrip"] + 5))
    add(out, clunk(0.35), sec(C["robotPlace"]))
    add(out, ribbon_rustle(1.4), sec(C["curtain"][0] + 6))
    # Le cadeau
    add(out, thump(0.5), sec(C["trayIntoBox"][1]))
    add(out, whir(0.9, 80, 120, 0.8), sec(C["lidClose"][0]))
    add(out, thump(1.0), sec(C["lidClose"][1]))
    add(out, ribbon_rustle(0.7), sec(C["ribbonV"][0]))
    add(out, ribbon_rustle(0.7), sec(C["ribbonH"][0]))
    add(out, pop(1.0), sec(C["bow"]))
    add(out, whir(0.8, 120, 180, 0.9), sec(C["tag"][0]))
    add(out, tick(1.6, 0.6), sec(C["tag"][1]))
    add(out, thump(0.35), sec(C["tag"][1]))
    add(out, whir(1.0, 90, 150, 1.0), sec(C["craneGrip"] - 20))
    add(out, tick(1.5, 0.7), sec(C["craneGrip"]))
    add(out, whir(2.6, 80, 140, 1.0), sec(C["craneLift"][0]))
    add(out, whir(0.9, 60, 90, 0.8), sec(C["doors"][0]))
    # Clap de fin
    add(out, thump(0.6), sec(C["landing"]))
    add(out, validation(), sec(C["landing"]))
    for c in C["candles"]:
        add(out, candle(), sec(c))
    add(out, final_tinkle(), sec(C["logo"]))
    # La carte du QR code glisse et se pose sur la table
    add(out, paper_slide(sec(C["qrCard"][1] - C["qrCard"][0])) * 0.7, sec(C["qrCard"][0]))
    add(out, thump(0.3), sec(C["qrCard"][1]))
    add(out, tick(1.8, 0.5), sec(C["qrCard"][1]))
    out = out[: int(TOTAL * SR)]
    return out / np.abs(out).max() * 0.8


def main():
    os.makedirs(OUT, exist_ok=True)
    for name, data in (("musique.wav", build_music()), ("atelier.wav", build_atelier())):
        sf.write(os.path.join(OUT, name), data, SR, subtype="PCM_16")
        print(name, round(len(data) / SR, 2), "s")


if __name__ == "__main__":
    main()
