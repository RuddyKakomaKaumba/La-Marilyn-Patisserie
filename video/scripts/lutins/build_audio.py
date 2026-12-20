#!/usr/bin/env python3
"""
Bande-son originale de « La Marilyn : Noël se prépare à l'atelier » (48 s).

Tout est synthétisé ici (aucun échantillon, aucune musique existante) :
  - musique : berceuse de boîte à musique (Pip somnole) coupée net par le
    sursaut → tension en pizzicati pendant la course → l'atelier s'allume
    (glissando) → la machine démarre et le groove s'installe au levier →
    fabrication joyeuse (célesta, grelots, bois) → respiration pendant le
    contrôle qualité → chaleur de l'emballage (cordes, chœur) → arrêt sec
    avant le tampon → montée sur les quatre créations → accord de
    résolution exactement sur le logo ;
  - bruitages calés image par image sur src/lutins/data/cues.json (exporté
    depuis src/lutins/layout.ts).

Sorties : public/lutins/audio/{musique,bruitages,mix}.wav (48 kHz).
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
X = load("ml_noel2", "../noel2/build_audio.py")      # bruitages d'atelier
B = load("ml_buches", "../buches/build_audio.py")    # nappage, sifflements, souffles

CUES = json.load(open(os.path.join(ROOT, "src", "lutins", "data", "cues.json")))
C = CUES["T"]
FPS = CUES["fps"]
SR = 48000
TOTAL = CUES["duration"] / FPS  # 48 s
OUT = os.path.join(ROOT, "public", "lutins", "audio")
rng = np.random.default_rng(2512)
add = T.add
hz = A.hz


def s(frame):
    return frame / FPS


def buf():
    return np.zeros((int((TOTAL + 4) * SR), 2))


# Le groove démarre au coup de levier ; 17 mesures plus tard tombe le logo.
G0 = s(C["leverPull"])
BAR = (s(C["logo"]) - G0) / 17  # ≈ 2,04 s (≈ 118 bpm)
BEAT = BAR / 4
STEP = BAR / 16


def at(bar, step=0.0):
    return G0 + (bar - 1) * BAR + step * STEP


# ------------------------------------------------------------- harmonie (fa majeur)
F = (41, [57, 60, 65, 69, 72])
Dm7 = (38, [57, 60, 62, 65, 69])
Bb = (46, [58, 62, 65, 70])
Cc = (48, [55, 60, 64, 67, 70])
Gm7 = (43, [55, 58, 62, 65])
Am = (45, [57, 60, 64, 69])
Fadd9 = (41, [53, 57, 60, 65, 67, 69, 72])
PROG = [F, Dm7, Bb, Cc]
WARM = [Bb, Cc, Am, Dm7]

HOOK = [
    [(0, 72), (2, 74), (4, 77), (6, 81), (8, 79), (10, 77), (12, 74)],
    [(0, 76), (2, 77), (4, 79), (8, 77), (10, 74), (12, 72), (14, 69)],
]
LULLABY = [(0.0, 84), (0.38, 81), (0.76, 77), (1.14, 81), (1.52, 84), (1.9, 86)]


def music():
    soft, rhythm, kicks = buf(), buf(), []
    # 1) Berceuse de boîte à musique : Pip somnole… coupée au sursaut
    for t, m in LULLABY:
        if s(0) + t < s(C["startle"]) - 0.05:
            add(soft, A.bell(m, 0.6, 0.35), 0.15 + t, 1.0, 0.2)
    add(soft, A.pad([53, 60, 65], s(C["startle"]) + 0.2, 0.25, attack=0.4, release=0.15, bright=700), 0.0)
    # 2) Tension : pizzicati qui courent avec Pip, montée vers la cloche
    t = s(C["grab"])
    k = 0
    while t < s(C["bell"]) - 0.05:
        add(rhythm, N.pizz([50, 53, 57, 60][k % 4] + (k // 4) * 2, 0.6 + 0.04 * k), t, 1.0, -0.2)
        t += 0.13
        k += 1
    add(soft, T.noise_sweep(s(C["bell"]) - s(C["run"][0]), 400, 5000, 0.22), s(C["run"][0]))
    # 3) La cloche : l'atelier s'allume (glissando de célesta, nappe qui s'ouvre)
    for i, m in enumerate([65, 69, 72, 77, 81, 84, 89, 93]):
        add(soft, A.bell(m, 0.5, 0.35 + 0.03 * i), s(C["lamps"][0]) + i * (s(C["lamps"][6] - C["lamps"][0]) / 8), 1.0, (i - 3.5) * 0.15)
    add(soft, A.pad(F[1][:4], G0 - s(C["lamps"][0]) + 0.5, 0.55, attack=1.0, release=0.4, bright=1300), s(C["lamps"][0]))
    add(soft, A.bell(96, 1.2, 0.35), s(C["tree"]), 1.0, 0.3)
    # 4) Le groove (17 mesures)
    for b in range(1, 18):
        t0 = at(b)
        root, notes = PROG[(b - 1) % 4] if b <= 11 else WARM[(b - 12) % 4]
        breath = 9 <= b <= 11  # contrôle qualité : on respire
        warm = 12 <= b <= 15
        rise = b >= 16
        if b == 15:  # arrêt sec juste avant le tampon
            root, notes = Cc
        add(soft, A.pad(notes[:4], BAR + 0.2, 0.5 if breath else 0.7 if not rise else 0.85, attack=0.25, release=0.7, bright=1400 if breath else 1800), t0)
        add(rhythm, A.bass(root, BAR * 0.45, 0.75), t0)
        add(rhythm, A.bass(root + 7, BAR * 0.3, 0.5), t0 + 8 * STEP)
        for st, iv in ((0, 0), (4, 7), (8, 12), (12, 7)):
            add(rhythm, N.pizz(root + 12 + iv, 0.7), t0 + st * STEP, 1.0, -0.3)
        for st in range(0, 16, 2):
            add(rhythm, X.woodblock(88 if st % 4 else 84, 0.45), t0 + st * STEP, 1.0, 0.35)
        if b >= 3 and not breath:
            for bb in range(4):
                if b == 15 and bb >= 2:
                    continue
                add(rhythm, T.kick(0.7), t0 + bb * BEAT)
                kicks.append(t0 + bb * BEAT)
            for st in range(0, 16 if not warm else 16, 2 if b < 6 else 1):
                if b == 15 and st >= 8:
                    break
                add(rhythm, N.jingle(0.7 if st % 4 == 2 else 0.35), t0 + st * STEP, 1.0, 0.45)
            for bb in (1, 3):
                if not (b == 15 and bb == 3):
                    add(rhythm, T.clap(0.5), t0 + bb * BEAT, 1.0, 0.05)
        if b >= 3:
            hook = HOOK[(b - 3) % 2]
            for st, m in hook:
                if b == 15 and st >= 8:
                    break
                add(soft, A.bell(m + 12, 0.3, 0.5 if not breath else 0.38), t0 + st * STEP, 1.0, 0.2)
                if warm or rise:
                    add(soft, A.piano(m, 0.35, 0.4), t0 + st * STEP, 1.0, -0.15)
        if warm:
            add(soft, N.choir([n + 12 for n in notes[1:4]], BAR, 0.45), t0)
            for st in (2, 10):
                add(soft, N.brass(notes[:4], 0.45), t0 + st * STEP)
        if rise:
            add(soft, N.choir([n + 12 for n in notes[1:4]], BAR, 0.6 + 0.15 * (b - 16)), t0)
            if b == 17:
                add(soft, T.noise_sweep(BAR, 300, 7000, 0.3), t0)
                for i in range(8):
                    add(rhythm, N.timpani(36, 0.3 + 0.07 * i), t0 + 8 * STEP + i * STEP)
        if b in (2, 11):
            add(soft, T.noise_sweep(BAR, 300, 6000, 0.25), t0)
    # 5) Résolution sur le logo
    t0 = at(18)
    root, notes = Fadd9
    for i, m in enumerate([root - 12, root] + notes):
        add(soft, A.piano(m, 4.5, 0.75), t0 + i * 0.014, 1.0, (i - 4) * 0.12)
    add(soft, A.pad(notes, 5.0, 1.05, attack=0.08, release=2.0, bright=2100), t0)
    add(soft, N.choir([n + 12 for n in notes[2:6]], 4.2, 0.95), t0)
    add(rhythm, N.timpani(29, 0.9), t0)
    for st, m in HOOK[0]:
        add(soft, A.bell(m + 12, 0.5, 0.36), t0 + BAR + st * STEP, 1.0, 0.25)
    # 6) Le clap reste à l'écran : accent du CTA, nappe tenue, puis cadence
    #    plagale (si bémol → fa) et dernier arpège de célesta qui s'éteint.
    t_cta = s(C["end"][1])
    add(rhythm, N.timpani(29, 0.55), t_cta)
    add(soft, N.brass([53, 57, 60, 65], 0.5), t_cta)
    t_iv = s(C["end"][3]) + 0.9
    add(soft, A.pad([50, 58, 62, 65, 70], 2.2, 0.7, attack=0.5, release=1.2, bright=1600), t_iv)
    add(soft, N.choir([62, 65, 70], 2.0, 0.55), t_iv)
    t_i = t_iv + 1.6
    add(soft, A.pad([41, 53, 57, 60, 65, 69], TOTAL - t_i + 0.5, 0.8, attack=0.4, release=2.5, bright=1500), t_i)
    add(soft, N.choir([65, 69, 72], 3.0, 0.5), t_i)
    for i, m in enumerate([77, 81, 84, 89, 93]):
        add(soft, A.bell(m, 1.6, 0.3 - 0.03 * i), t_i + 0.35 + i * 0.16, 1.0, (i - 2) * 0.2)
    # ducking sous la grosse caisse
    n = len(soft)
    duck = np.ones(n)
    for kt in kicks:
        i = int(kt * SR)
        m = min(n - i, int(0.25 * SR))
        if m > 0:
            duck[i:i + m] = np.minimum(duck[i:i + m], 1 - 0.25 * np.exp(-np.arange(m) / SR / 0.09))
    soft = A.reverb(soft * duck[:, None], 2.6, 0.3)
    rhythm = A.reverb(rhythm, 0.9, 0.08, seed=5)
    mix = A.hp(soft + rhythm, 35)
    t = np.arange(len(mix)) / SR
    mix *= np.clip((TOTAL - 0.15 - t) / 2.6, 0, 1)[:, None] ** 1.4
    mix = mix[: int(TOTAL * SR)]
    mix = np.tanh(mix * 1.25) / np.tanh(1.25)
    return mix / np.abs(mix).max() * 0.9


# ------------------------------------------------------------ bruitages
def tink(m=96, vel=1.0):
    return A.bell(m, 0.12, 0.35 * vel)


def slide(dur, f0, f1, vel=1.0):
    """Glissando de sifflet (gag de la loupe, saut)."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = f0 * (f1 / f0) ** (t / dur)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / dur) ** 0.5
    y += 0.25 * np.sin(4 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / dur)
    return y * 0.12 * vel


def snore(dur=1.0, vel=1.0):
    """Petit ronflement de lutin (souffle grave filtré, sans voix)."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = A.bp(rng.standard_normal(n), 120, 600) * (0.6 + 0.4 * np.sin(2 * np.pi * 34 * t)) * np.sin(np.pi * t / dur) ** 2
    return y * 0.25 * vel


def sneeze():
    """Éternuement stylisé : inspiration montante puis éclat soufflé."""
    out = np.zeros(int(1.0 * SR))
    n1 = int(0.35 * SR)
    t = np.arange(n1) / SR
    inhale = A.bp(rng.standard_normal(n1), 800, 3000) * (t / 0.35) ** 2 * 0.15
    out[:n1] += inhale
    n2 = int(0.3 * SR)
    t2 = np.arange(n2) / SR
    burst = A.bp(rng.standard_normal(n2), 1500, 7000) * np.exp(-t2 * 14) * 0.6
    out[n1:n1 + n2] += burst
    return out


def footsteps(start, end, rate, vel=0.5):
    out = np.zeros((int((end - start + 0.3) * SR), 2))
    t, k = 0.0, 0
    while t < end - start:
        add(out, X.woodblock(70 + (k % 2) * 3, vel), t, 1.0, rng.uniform(-0.2, 0.2))
        add(out, X.tick(0.4 * vel, 0.6), t + 0.005)
        if k % 2:  # grelots des bottes
            add(out, N.jingle(0.25 * vel / 0.5), t, 1.0, 0.3)
        t += 1 / rate
        k += 1
    return out


def bell_ring():
    out = np.zeros((int(3.0 * SR), 2))
    for i, (m, v) in enumerate([(74, 1.0), (81, 0.7), (86, 0.5)]):
        add(out, A.bell(m, 2.2, 0.9 * v), 0.0, 1.0, (i - 1) * 0.3)
        add(out, A.bell(m, 1.4, 0.5 * v), 0.42, 1.0, -(i - 1) * 0.3)
    return A.reverb(out, 2.4, 0.35)


def sfx():
    out = buf()
    # S1 — l'alerte
    add(out, snore(1.0), 0.05)
    add(out, B.whoosh(0.35, 2000, 400, 0.8), s(C["capsule"]))
    add(out, X.clunk(1.0), s(C["thunk"]))
    add(out, X.thump(0.6), s(C["thunk"]))
    add(out, A.bell(91, 0.6, 0.7), s(C["ding"]), 1.0, -0.3)
    add(out, A.bell(96, 0.6, 0.5), s(C["ding"]) + 0.12, 1.0, -0.3)
    for k in range(6):  # voyant qui clignote
        add(out, tink(103, 0.25), s(C["lampFlash"][0]) + 0.3 + k * 0.29, 1.0, -0.4)
    add(out, X.woodblock(96, 1.2), s(C["startle"]))
    add(out, slide(0.25, 500, 1400, 0.8), s(C["startle"]))
    add(out, X.ratchet(0, s(C["ticket"][1] - C["ticket"][0]), 22, 22, 0.55, 1.4), s(C["ticket"][0]))
    add(out, X.paper_slide(0.4), s(C["grab"]))
    add(out, footsteps(s(C["run"][0]), s(C["run"][1]), 9, 0.5), s(C["run"][0]))
    add(out, slide(0.2, 400, 900, 0.6), s(C["run"][1]))
    add(out, B.creak(0.5, 0.7), s(C["ropePull"]))
    add(out, bell_ring(), s(C["bell"]))
    for k, f in enumerate(C["lamps"]):
        add(out, X.lamp_on() * (0.9 - k * 0.07), s(f))
        add(out, X.clunk(0.25), s(f))
    add(out, X.sparkle(8, 0.8), s(C["tree"]))
    add(out, footsteps(s(C["boltRun"][0]), s(C["boltRun"][1]) + 0.25, 8, 0.45), s(C["boltRun"][0]))
    # S2 — mise en route
    add(out, slide(0.3, 300, 900, 0.7), s(C["leverGrab"]))
    add(out, B.creak(0.6, 0.8), s(C["leverGrab"]) + 0.15)
    add(out, X.clunk(1.3), s(C["leverPull"]))
    add(out, X.thump(0.9), s(C["leverPull"] + 7))
    for k in range(20):  # crans de l'engrenage (au rythme des lettres du titre)
        add(out, X.tick(0.9, 1.0), s(C["gearKick"] + 3 * k), 1.0, rng.uniform(-0.3, 0.3))
        if k % 3 == 0:
            add(out, X.woodblock(79, 0.5), s(C["gearKick"] + 3 * k))
    add(out, X.whir(2.5, 70, 120, 1.2), s(C["gearKick"] + 50))
    add(out, B.hiss(0.9, 1.2), s(C["steam"]))
    add(out, X.roll(s(C["belt1"][1] - C["belt1"][0]), 0.9), s(C["belt1"][0]))
    add(out, X.ribbon_rustle(0.5), s(C["belt1"][0] + 22))
    add(out, X.clunk(0.4), s(C["belt1"][1]))
    add(out, B.hiss(0.5, 1.6), s(C["hatPuff"]))
    add(out, slide(0.45, 600, 1600, 0.6), s(C["hatPuff"] + 2))
    add(out, X.pop(0.8), s(C["hatCatch"]))
    add(out, X.thump(0.3), s(C["hatBack"]))
    # Typographie 1 : « LA MAGIE », chaque lettre se verrouille sur un cran
    a, b = C["txtMagie"]
    for k in range(7):
        add(out, tink(int([91, 93, 96, 98, 100, 101, 103][k]), 0.45), s(a + 3 * k + 4), 1.0, -0.3 + k * 0.1)
    add(out, B.whoosh(0.45, 1800, 500, 0.45), s(b - 10))
    # Typographie 2 : « EN PRÉPARATION », arrive et repart avec le tapis
    a, b = C["txtPrep"]
    add(out, B.whoosh(0.55, 400, 2200, 0.55), s(a) - 0.05)
    add(out, X.tick(0.6, 0.8), s(a + 16))
    add(out, B.whoosh(0.45, 600, 2600, 0.5), s(b - 12))
    # S3 — fabrication
    a, b = C["nozzle"]
    add(out, X.whir(s(b - a) + 0.5, 120, 200, 0.9), s(a))
    for k in range(13):
        if k == 6:
            continue
        p = 0.08 + k / 13 * 0.5
        f = a + 8 + p / 0.6 * (b - a - 8)
        add(out, tink(int(rng.choice([93, 96, 98])), 0.8), s(f) + 0.08, 1.0, -0.4 + k * 0.06)
    add(out, tink(101, 1.1), s(C["pearl"][0] + 16), 1.0, 0.0)
    add(out, X.sparkle(5, 0.6), s(C["pearl"][0] + 17))
    add(out, X.sparkle(6, 0.6), s(C["ecrinFinish"][0] + 4))
    a, b = C["sieve"]
    add(out, X.whir(s(b - a), 70, 100, 1.2), s(a))
    add(out, B.patter(s(b - a), 40, 0.7), s(a))
    add(out, B.whoosh(1.0, 300, 2500, 1.4), s(C["cloud"]) - 0.1)
    add(out, X.thump(0.5), s(C["cloud"]))
    add(out, X.pop(0.4), s(C["emerge"]))
    add(out, sneeze(), s(C["sneeze"]) - 0.35)
    add(out, A.bell(98, 0.3, 0.3), s(C["sneeze"]) + 0.05)
    a, b = C["crank"]
    add(out, X.ratchet(0, s(b - a), 9, 12, 0.6, 0.8), s(a))
    add(out, B.pour(s(C["glaze"][1] - C["glaze"][0])), s(C["glaze"][0]))
    add(out, B.patter(0.8, 18, 0.9), s(C["glaze"][0] + 40))
    a, b = C["mist"]
    add(out, B.whoosh(1.0, 400, 6000, 1.2), s(a) - 0.2)
    add(out, B.hiss(s(b - a), 1.5), s(a))
    a, b = C["fraiseDeco"]
    for k in range(7):
        add(out, X.pop(0.35), s(a + 3 + k * 2.6), 1.0)
    for k in range(3):
        add(out, X.thump(0.3), s(a + 18 + k * 4))
    for f in C["tags"]:  # étiquettes de prix : petit balancement cristallin
        add(out, X.tick(0.7, 0.7), s(f))
        add(out, tink(96, 0.45), s(f) + 0.12, 1.0, 0.3)
    # S4 — contrôle qualité
    add(out, footsteps(s(C["inspect"][0]), s(C["inspect"][0] + 30), 5, 0.35), s(C["inspect"][0]))
    add(out, slide(0.35, 300, 1200, 0.9), s(C["lens"][0]))
    add(out, X.woodblock(66, 0.8), s(C["lens"][1] - 12))
    a, b = C["fix"]
    for k in range(5):
        add(out, X.tick(0.4, 1.2), s(a + 8 + k * 5))
    add(out, X.sparkle(7, 0.9), s(C["spark"]))
    add(out, tink(98, 0.5), s(C["proud"][0] + 14))
    # S5 — emballage
    add(out, X.roll(s(C["belt2"][1] - C["belt2"][0]), 0.9), s(C["belt2"][0]))
    for i in range(4):
        d = (3 - i) * 4
        add(out, X.woodblock(74, 0.6), s(C["boxFold"] + d + 12), 1.0, (i - 1.5) * 0.3)
        add(out, X.thump(0.45), s(C["lid"] + d + 9), 1.0, (i - 1.5) * 0.3)
        add(out, X.ribbon_rustle(0.5), s(C["ribbon"] + d))
        add(out, X.pop(0.4), s(C["bow"] + d))
    # Typographie 3 : « À PARTAGER », le ruban de satin traverse l'écran
    a, b = C["txtShare"]
    add(out, X.ribbon_rustle(0.6) * 1.2, s(a))
    add(out, B.whoosh(0.5, 500, 3000, 0.5), s(a) + 0.05)
    add(out, tink(98, 0.5), s(C["bow"] + 8) + 0.05)
    add(out, B.whoosh(0.35, 700, 2400, 0.55), s(b - 9))
    add(out, B.creak(0.4, 0.5), s(C["push"]))
    add(out, B.whoosh(s(C["slide"][1] - C["slide"][0]) + 0.2, 300, 2500, 1.0), s(C["slide"][0]))
    add(out, X.roll(0.9, 0.6), s(C["slide"][0]))
    add(out, X.thump(0.8), s(C["slide"][1]))
    add(out, X.thump(0.35), s(C["lastGift"][1]))
    add(out, X.sparkle(5, 0.6), s(C["lastGift"][1]))
    # S6 — validation et clap de fin
    add(out, B.whoosh(0.35, 400, 1600, 0.6), s(C["stampUp"]))
    add(out, X.clunk(1.6), s(C["stamp"]))
    add(out, X.thump(1.2), s(C["stamp"]))
    add(out, X.validation() * 0.9, s(C["tinkle"]))
    for k, f in enumerate(C["reveal"]):
        add(out, X.clunk(0.35), s(f))
        add(out, X.lamp_on() * 0.6, s(f))
    add(out, X.grelot() * 0.7, s(C["reveal"][0] + 6))
    add(out, B.whoosh(0.8, 300, 5000, 0.9), s(C["wipe"][0]))
    add(out, X.ribbon_rustle(0.7) * 1.3, s(C["wipe"][0] + 4))
    add(out, X.final_tinkle(), s(C["logo"]))
    # Clap : CTA, WhatsApp, QR code
    e = C["end"]
    add(out, tink(96, 0.4), s(e[0]))
    add(out, B.whoosh(0.3, 300, 1800, 0.6), s(e[1]) - 0.2)
    add(out, X.thump(1.1), s(e[1]))
    add(out, X.clunk(0.5), s(e[1]))
    add(out, X.thump(0.7), s(e[1] + 3))
    add(out, X.sparkle(5, 0.5), s(e[1] + 12))
    add(out, X.pop(0.6), s(e[2]))
    add(out, tink(101, 0.35), s(e[2]) + 0.08)
    for k in range(6):
        add(out, X.tick(0.35, 1.0), s(e[3]) + k * 0.07, 1.0, (k - 2.5) * 0.1)
    add(out, A.bell(101, 0.8, 0.4), s(e[3] + 14))
    out = out[: int(TOTAL * SR)]
    out = out / np.abs(out).max()
    # compression douce : les petits bruits (perles, pas, rubans) passent devant
    out = np.tanh(out * 3.0) / np.tanh(3.0)
    return out * 0.8


def main():
    os.makedirs(OUT, exist_ok=True)
    mus = music()
    fx = sfx()
    mix = mus * 0.62 + fx * 0.8
    mix = mix / np.abs(mix).max() * 0.89
    for name, data in (("musique.wav", mus), ("bruitages.wav", fx), ("mix.wav", mix)):
        sf.write(os.path.join(OUT, name), data, SR, subtype="PCM_16")
        print(name, round(len(data) / SR, 2), "s")


if __name__ == "__main__":
    main()
