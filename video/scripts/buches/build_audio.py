#!/usr/bin/env python3
"""
Bande-son originale de « La Marilyn : le secret des fêtes » (50 s).

Tout est synthétisé ici (aucun échantillon, aucune musique existante) :
  - musique en trois temps : mystère (boîte à musique, nappe sombre) →
    énergie mécanique joyeuse (pizzicati, bois, grelots, thème au célesta) →
    résolution chaleureuse (cordes, piano, chœur, accord final sur le logo) ;
  - bruitages calés sur les instants du film (src/buches/data/cues.json,
    exporté depuis src/buches/timeline.ts) : engrenages, étincelle, levier,
    lampes, tapis, perles, tamis, nappage, buses, anneaux, rubans, gerbe,
    porte, rideau, bougies, étincelle finale.

Sorties : public/buches/audio/{musique,bruitages,mix}.wav (48 kHz).
Les instruments viennent des scripts des films précédents (même dépôt).
"""
import importlib.util, json, os
import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..", "..")


def load(name, rel):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, rel))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


A = load("ml_audio", "../audio/build_audio.py")      # célesta, piano, cordes, réverbération
T = load("ml_tuto", "../tutoriel/build_music.py")    # batterie, souffles filtrés
N = load("ml_noel1", "../noel/build_music.py")       # grelots, pizzicati, cuivres, chœur, timbales
X = load("ml_noel2", "../noel2/build_audio.py")      # bruitages d'atelier (cliquets, moteurs, rubans…)

CUES = json.load(open(os.path.join(ROOT, "src", "buches", "data", "cues.json")))
C = CUES["T"]
HIT = CUES["HIT"]
FPS = CUES["fps"]
SR = 48000
TOTAL = CUES["duration"] / FPS  # 50 s
OUT = os.path.join(ROOT, "public", "buches", "audio")
rng = np.random.default_rng(1225)
add = T.add
hz = A.hz


def sec(frame):
    return frame / FPS


# Tempo choisi pour que l'accord de résolution tombe exactement sur le logo
BAR = sec(C["logo"]) / 22  # ≈ 2,01 s (≈ 119 bpm)
BEAT = BAR / 4
STEP = BAR / 16


def at(bar, step=0.0):
    return (bar - 1) * BAR + step * STEP


def buf():
    return np.zeros((int((TOTAL + 4) * SR), 2))


# ------------------------------------------------------------- harmonie
Dm = (38, [57, 62, 65, 69, 76])
Bbm7 = (46, [58, 62, 65, 69])
Gm = (43, [55, 62, 67, 70])
F = (41, [57, 60, 65, 69, 72])
Dm7 = (38, [57, 60, 62, 65, 69])
Bb = (46, [58, 62, 65, 70])
Cc = (48, [55, 60, 64, 67, 70])
Am = (45, [57, 60, 64, 69])
Fadd9 = (41, [53, 57, 60, 65, 67, 69, 72])

JOY = [F, Dm7, Bb, Cc]
WARM = [Bb, Cc, Am, Dm7, Gm]
CH = {1: Dm, 2: Dm, 3: Bbm7, 4: Cc}
for b in range(5, 18):
    CH[b] = JOY[(b - 5) % 4]
for i, b in enumerate(range(18, 23)):
    CH[b] = WARM[i]
CH[22] = Cc
for b in range(23, 27):
    CH[b] = Fadd9

MYSTERY = [(0, 74), (3, 77), (6, 81), (9, 76), (12, 74)]
HOOK = [
    [(0, 72), (2, 74), (4, 77), (8, 76), (10, 74), (12, 72)],
    [(0, 74), (2, 72), (4, 69), (8, 70), (10, 72), (14, 77)],
]


def section(b):
    # 1-4 éveil · 5-12 atelier · 13-17 grande machine · 18-22 table de fête · 23+ logo
    return "eveil" if b <= 4 else "atelier" if b <= 12 else "machine" if b <= 17 else "fete" if b <= 22 else "clap"


def build_music():
    soft, rhythm, kicks = buf(), buf(), []
    for b in range(1, 26):
        sct = section(b)
        root, notes = CH[b]
        t0 = at(b)
        if sct == "eveil":
            add(soft, A.pad(notes[:4], BAR + 0.4, 0.45 + 0.12 * b, attack=1.6 if b == 1 else 0.6, release=1.2, bright=800 + 160 * b), t0)
            add(soft, A.bass(root - 12, BAR, 0.32), t0)
            if b >= 2:
                for s, m in MYSTERY:
                    add(soft, A.bell(m + 12, 0.4, 0.4), t0 + s * STEP, 1.0, 0.25)
            if b == 4:  # l'atelier s'est allumé : le tic-tac s'installe
                for s in range(0, 16, 2):
                    add(rhythm, X.woodblock(91 if s % 4 else 86, 0.5 + 0.03 * s), t0 + s * STEP, 1.0, 0.3)
        elif sct in ("atelier", "machine"):
            full = sct == "machine"
            add(soft, A.pad(notes[:4], BAR + 0.2, 0.55 if not full else 0.72, attack=0.3, release=0.8, bright=1500 if not full else 1900), t0)
            for s, iv in ((0, 0), (4, 7), (8, 12), (12, 7)):
                add(rhythm, N.pizz(root + 12 + iv, 0.75), t0 + s * STEP, 1.0, -0.3)
            add(rhythm, A.bass(root, BAR * 0.45, 0.8), t0)
            add(rhythm, A.bass(root + 7, BAR * 0.3, 0.55), t0 + 8 * STEP)
            for s in range(0, 16, 2):
                add(rhythm, X.woodblock(88 if s % 4 else 84, 0.5), t0 + s * STEP, 1.0, 0.35)
            if b >= 7 or full:
                for bb in range(4):
                    if full or bb % 2 == 0:
                        add(rhythm, T.kick(0.6 if not full else 0.75), t0 + bb * BEAT)
                        kicks.append(t0 + bb * BEAT)
                for s in range(0, 16, 1 if full else 2):
                    add(rhythm, N.jingle(0.75 if s % 4 == 2 else 0.4), t0 + s * STEP, 1.0, 0.45)
            if full:
                for bb in (1, 3):
                    add(rhythm, T.clap(0.65), t0 + bb * BEAT, 1.0, 0.05)
                for s in (2, 7, 10):
                    add(soft, N.brass(notes[:4], 0.7 if s == 2 else 0.5), t0 + s * STEP)
            for s, m in HOOK[(b - 5) % 2]:
                add(soft, A.bell(m + 12, 0.3, 0.6 if full else 0.5), t0 + s * STEP, 1.0, 0.2)
                if full:
                    add(soft, A.piano(m, 0.3, 0.45), t0 + s * STEP, 1.0, -0.15)
        elif sct == "fete":
            # Le rideau s'ouvre : cordes, chœur, piano en arpèges, battement feutré
            add(soft, A.pad(notes, BAR + 0.3, 0.95, attack=0.5, release=1.2, bright=1700), t0)
            add(soft, N.choir([n + 12 for n in notes[1:4]], BAR, 0.55 + 0.05 * (b - 18)), t0)
            for i, s in enumerate((0, 3, 6, 8, 11, 14)):
                add(soft, A.piano(notes[i % len(notes)] + (12 if i > 2 else 0), 0.6, 0.5), t0 + s * STEP, 1.0, (i - 2.5) * 0.2)
            add(rhythm, A.bass(root, BAR * 0.9, 0.75), t0)
            add(rhythm, T.lp(T.kick(0.5), 900), t0)
            add(rhythm, T.lp(T.kick(0.4), 900), t0 + 2 * BEAT)
            kicks += [t0, t0 + 2 * BEAT]
            for s in range(2, 16, 4):
                add(rhythm, N.jingle(0.38), t0 + s * STEP, 1.0, 0.45)
            if b in (19, 21):  # le thème revient, au piano (sommet émotionnel)
                for s, m in HOOK[0]:
                    add(soft, A.piano(m + 12, 0.5, 0.55), t0 + s * STEP, 1.0, 0.1)
            if b == 22:  # suspension : on retient son souffle avant l'étincelle
                add(soft, T.noise_sweep(BAR, 400, 7000, 0.3), t0)
        else:
            if b == 23:  # accord de résolution : le logo apparaît
                for i, m in enumerate([root - 12, root] + notes):
                    add(soft, A.piano(m, 5.0, 0.75), t0 + i * 0.014, 1.0, (i - 4) * 0.12)
                add(soft, A.pad(notes, 6.5, 1.1, attack=0.08, release=2.5, bright=2100), t0)
                add(soft, N.choir([n + 12 for n in notes[2:6]], 5.0, 1.0), t0)
                add(rhythm, N.timpani(29, 0.9), t0)
            if b == 24:
                for s, m in HOOK[0]:
                    add(soft, A.bell(m + 12, 0.5, 0.42), t0 + s * STEP, 1.0, 0.25)
            if b == 25:
                add(soft, A.bell(89, 1.5, 0.45), t0 + 0.5, 1.0, 0.1)
        if b in (4, 12, 17):
            add(soft, T.noise_sweep(BAR, 300, 6000, 0.32), t0)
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
    mix *= np.clip(t / 1.2, 0, 1)[:, None]
    mix *= np.clip((TOTAL - 0.25 - t) / 4.0, 0, 1)[:, None] ** 1.4
    mix = mix[: int(TOTAL * SR)]
    mix = np.tanh(mix * 1.25) / np.tanh(1.25)
    return mix / np.abs(mix).max() * 0.9


# ------------------------------------------------------------ bruitages
def tink(m=96, vel=1.0):
    return A.bell(m, 0.12, 0.35 * vel)


def sizzle(dur, vel=1.0):
    """Lumière qui court dans le conduit : grésillement vivant, qui monte."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    crack = A.bp(rng.standard_normal(n), 2500, 9000) * (rng.random(n) > 0.93) * 1.5
    hum = np.sin(2 * np.pi * np.cumsum(220 + 300 * t / dur) / SR) * 0.08
    e = np.clip(t / 0.3, 0, 1) * np.clip((dur - t) / 0.08, 0, 1) * (0.5 + 0.5 * t / dur)
    y = (crack + hum) * e
    return np.stack([y, np.roll(y, 90)], axis=1) * 0.25


def whoosh(dur, f0=300, f1=4000, vel=1.0):
    n = int(dur * SR)
    noise = rng.standard_normal(n)
    out = np.zeros(n)
    seg = 2048
    for k in range(0, n, seg):
        u = k / n
        fc = f0 * (f1 / f0) ** u
        out[k:k + seg] = A.bp(noise[k:k + seg + 512], fc * 0.7, fc * 1.4)[: len(out[k:k + seg])]
    e = np.sin(np.linspace(0, np.pi, n)) ** 1.5
    return np.stack([out * e, np.roll(out * e, 200)], axis=1) * 0.18 * vel


def hiss(dur, vel=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = A.bp(rng.standard_normal(n), 4000, 11000) * np.clip(t / 0.05, 0, 1) * np.clip((dur - t) / 0.1, 0, 1)
    return np.stack([y, np.roll(y, 60)], axis=1) * 0.07 * vel


def pour(dur, vel=1.0):
    """Nappage qui coule : grondement liquide, petites bulles."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = A.lp(rng.standard_normal(n), 500) * (0.7 + 0.3 * np.sin(2 * np.pi * 5 * t))
    bub = np.zeros(n)
    for _ in range(int(dur * 9)):
        i = rng.integers(0, max(1, n - 3000))
        tt = np.arange(3000) / SR
        bub[i:i + 3000] += np.sin(2 * np.pi * np.cumsum(500 + 900 * tt / 0.06) / SR) * np.exp(-tt * 60) * 0.3
    e = np.clip(t / 0.1, 0, 1) * np.clip((dur - t) / 0.2, 0, 1)
    return (y * 0.4 + bub) * e * vel * 0.4


def patter(dur, n_hits=18, vel=1.0):
    out = np.zeros((int((dur + 0.3) * SR), 2))
    for k in range(n_hits):
        add(out, X.tick(0.6 * vel, 0.35), rng.uniform(0, dur), 1.0, rng.uniform(-0.5, 0.5))
    return out


def creak(dur=0.9, vel=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = 160 + 60 * np.sin(np.pi * t / dur)
    pulses = (np.sin(2 * np.pi * np.cumsum(f) / SR) > 0.97).astype(float)
    y = A.bp(pulses + rng.standard_normal(n) * 0.05, 300, 2500) * np.sin(np.pi * t / dur)
    return y * 0.5 * vel


def build_sfx():
    out = buf()
    s = sec
    # Acte 1 — le réveil
    add(out, X.clunk(0.7), s(C["tick"]))
    add(out, tink(84, 0.6), s(C["tick"]) + 0.02)
    add(out, A.bell(100, 0.4, 0.3), s(C["sparkOn"]), 1.0, -0.2)
    add(out, X.lamp_on() * 0.4, s(C["sparkOn"]))
    add(out, X.clunk(0.9), s(C["gearKick"]))
    add(out, X.ratchet(0, 1.2, 3, 3, 0.7), s(C["gearKick"]))
    add(out, X.ratchet(0, s(C["sparkPath"][1] - C["sparkPath"][0]) + 0.6, 3, 11, 0.6), s(C["sparkPath"][0]))
    add(out, sizzle(s(C["sparkPath"][1] - C["sparkPath"][0])), s(C["sparkPath"][0]))
    add(out, X.clunk(1.2), s(C["switchFlip"]))
    add(out, X.thump(0.8), s(C["switchFlip"]))
    add(out, X.sparkle(5, 0.7), s(C["switchFlip"]))
    for k, f in enumerate(C["lamps"]):
        add(out, X.lamp_on() * (0.8 - k * 0.08), s(f), 1.0)
    # Tapis
    add(out, X.roll(s(C["pulse1"][1] - C["pulse1"][0]), 0.8), s(C["pulse1"][0]))
    add(out, X.clunk(0.35), s(C["pulse1"][1]))
    # Poste 1 : perles d'or, une à une, puis les filets d'or
    a, b = C["s1"]
    add(out, X.whir(s(b - a) * 0.6, 120, 200, 0.9), s(a))
    for k in range(13):
        p = 0.08 + k / 13 * 0.5
        add(out, tink(int(rng.choice([93, 96, 98])), 0.8), s(a + p * 72 + 7 / 72 * 72 * 0 + 6), 1.0, -0.4 + k * 0.06)
    add(out, X.sparkle(6, 0.7), s(a + 0.62 * 72))
    # Poste 2 : tamis, nuage de coco, flocons de sucre
    a, b = C["s2"]
    add(out, X.whir(s(0.62 * 72), 70, 100, 1.2), s(a + 0.04 * 72))
    add(out, whoosh(1.8, 600, 5000, 0.9), s(a + 0.1 * 72))
    add(out, hiss(s(0.55 * 72), 0.6), s(a + 0.06 * 72))
    for k in range(3):
        add(out, X.pop(0.5), s(a + (0.62 + k * 0.09) * 72), 1.0)
        add(out, tink(101, 0.5), s(a + (0.62 + k * 0.09) * 72 + 2))
    # Poste 3 : nappage miroir, éclats pralinés, poudre d'or
    a, b = C["s3"]
    add(out, X.whir(s(0.56 * 72), 90, 140, 1.0), s(a))
    add(out, pour(s(0.55 * 72)), s(a + 2))
    add(out, patter(s(0.3 * 72), 22, 1.0), s(a + 0.6 * 72 + 5))
    add(out, X.sparkle(7, 0.6), s(a + 0.84 * 72))
    # Poste 4 : buses de velours, rosaces, fraises
    a, b = C["s4"]
    add(out, X.whir(s(0.5 * 72), 110, 160, 1.0), s(a))
    add(out, hiss(s(0.48 * 72), 1.4), s(a + 0.02 * 72))
    for k in range(7):
        add(out, X.pop(0.35), s(a + (0.55 + k * 0.025) * 72 + 3), 1.0)
    for k in range(3):
        add(out, X.thump(0.3), s(a + (0.74 + k * 0.07) * 72 + 8))
    # Le convoi vers la grande machine, chaque bûche se cale contre la précédente
    add(out, X.roll(s(max(HIT) - C["pulse2"]) + 0.3, 0.9), s(C["pulse2"]))
    for h in HIT:
        add(out, X.clunk(0.4), s(h))
    # Acte 3 — anneaux, rubans, gerbe, porte, rideau
    a, b = C["rings"]
    add(out, X.whir(s(b - a), 60, 180, 1.6), s(a))
    add(out, X.ratchet(0, s(b - a), 4, 16, 0.45, 1.2), s(a))
    a, b = C["ribbons"]
    for k in range(4):
        add(out, X.ribbon_rustle(1.6), s(a + k * 6 + 10))
        add(out, X.ribbon_rustle(1.2), s(a + k * 6 + 60))
    add(out, whoosh(1.2, 300, 7000, 1.2), s(C["burst"]) - 1.0)
    add(out, X.sparkle(10, 1.0), s(C["burst"]))
    add(out, X.validation() * 0.7, s(C["burst"]) + 0.1)
    add(out, X.clunk(0.7), s(C["gate"]))
    add(out, creak(0.9, 0.8), s(C["gate"] + 4))
    add(out, X.ribbon_rustle(1.6) * 1.4, s(C["gate"] - 4))
    add(out, X.roll(3.0, 0.7), s(C["out"]))
    # Pose sur la table (dans l'ordre de départ) puis les bougies s'allument
    for i in range(4):
        k = 3 - i
        add(out, X.thump(0.32), s(C["place"] + k * 9 + 46))
    for f in C["candles"]:
        add(out, X.candle(), s(f))
        add(out, tink(101, 0.25), s(f) + 0.05)
    # Acte 5 — l'étincelle monte et révèle le logo
    a, b = C["spark"]
    add(out, sizzle(s(b - a), 0.8), s(a))
    add(out, whoosh(s(b - a) + 0.2, 500, 8000, 0.8), s(a))
    add(out, X.final_tinkle(), s(C["logo"]))
    add(out, X.sparkle(8, 0.8), s(b))
    out = out[: int(TOTAL * SR)]
    return out / np.abs(out).max() * 0.8


def main():
    os.makedirs(OUT, exist_ok=True)
    music = build_music()
    sfx = build_sfx()
    mix = music * 0.82 + sfx * 0.62
    mix = mix / np.abs(mix).max() * 0.89
    for name, data in (("musique.wav", music), ("bruitages.wav", sfx), ("mix.wav", mix)):
        sf.write(os.path.join(OUT, name), data, SR, subtype="PCM_16")
        print(name, round(len(data) / SR, 2), "s")


if __name__ == "__main__":
    main()
