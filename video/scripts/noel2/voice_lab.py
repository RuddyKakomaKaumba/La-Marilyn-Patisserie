"""
Laboratoire de voix du film de Noël V2.

Compare toutes les prises (3 réglages de jeu × 2 graines × 5 phrases) sur des
critères mesurables, choisit la meilleure par phrase, puis prépare les
fichiers définitifs :

- fidélité au texte (transcription faster-whisper, comparée au script) ;
- débit (syllabes par seconde : ni récité, ni pressé) ;
- variété mélodique (écart-type de la hauteur, en demi-tons : une voix plate
  sonne « lue », une voix trop haute sonne forcée) ;
- respiration : durée des silences aux virgules et aux points de suspension ;
- propreté : pas de long blanc parasite, pas de bruit après le dernier mot.

Les silences de ponctuation trop courts sont allongés en coupant au creux
d'énergie entre deux mots (on ajoute du silence, on ne modifie pas la voix).

    /opt/tts-venv/bin/python scripts/noel2/voice_lab.py --takes <dossier>

Écrit public/noel2/audio/n*.wav, src/noel2/data/voix.json (positions dans le
film, mots horodatés) et scripts/noel2/rapport-voix.md (tableau comparatif).
"""
import argparse
import difflib
import json
import os
import re
import sys
import unicodedata

import numpy as np
import soundfile as sf
from scipy import signal

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, "scripts", "audio"))
import generate_voice as gv  # noqa: E402

CFG = json.load(open(os.path.join(HERE, "voiceover.json")))
SR = gv.SR
OUT = os.path.join(ROOT, "public", "noel2", "audio")
FPS = 30

# Où chaque phrase commence dans le film (en images) : la voix laisse
# l'atelier s'éveiller, se tait pendant les gestes clés, et l'appel final
# arrive après l'atterrissage du cadeau. "after" = n images après la fin de
# la phrase précédente.
PLACE = {"n1": {"at": 192}, "n2": {"after": 26}, "n3": {"at": 540}, "n4": {"at": 846}, "n5": {"at": 1158}}
LIMIT = {"n1": 300, "n2": 470, "n3": 770, "n4": 1100, "n5": 1325}

VOWELS = re.compile(r"[aeiouyéèêëàâîïôûùœ]+")


def syllables(text):
    return sum(len(VOWELS.findall(w)) or 1 for w in gv.plain(text))


def pitch_track(x, sr):
    """Hauteur par autocorrélation (trames de 40 ms) ; trames non voisées écartées."""
    y = signal.resample_poly(x, 16000, sr)
    n, hop = 640, 160
    out = []
    for i in range(0, len(y) - n, hop):
        fr = y[i: i + n] * np.hanning(n)
        if np.sqrt(np.mean(fr ** 2)) < 0.02:
            continue
        ac = np.correlate(fr, fr, "full")[n - 1:]
        lo, hi = 16000 // 400, 16000 // 120
        k = lo + int(np.argmax(ac[lo:hi]))
        if ac[k] / (ac[0] + 1e-9) > 0.45:
            out.append(16000 / k)
    return np.array(out)


def script_marks(line):
    """Indices (dans les mots « plain » du script) suivis d'une ponctuation, et le silence voulu."""
    out, k = [], 0
    for tok in line["text"].split():
        n = len(gv.plain(tok))
        k += n
        if tok.endswith("…") or tok.endswith("..."):
            out.append((k - 1, 0.42))
        elif tok[-1] in ",:":
            out.append((k - 1, 0.24))
    return out


def align(line, words):
    """Pour chaque ponctuation du script, l'indice du mot reconnu qui la précède."""
    rec = []
    for i, w in enumerate(words):
        rec += [i] * len(gv.plain(w.word))
    want = gv.plain(line.get("say", line["text"]))
    got = gv.plain(" ".join(w.word for w in words))
    sm = difflib.SequenceMatcher(None, want, got)
    m = {}
    for a, b, n in sm.get_matching_blocks():
        for j in range(n):
            m[a + j] = rec[b + j]
    return [(m[k], t) for k, t in script_marks(line) if k in m and m[k] < len(words) - 1]


def silence(y, sr, t0, t1):
    """Plus long passage silencieux entre t0 et t1 (s) et son centre (échantillon)."""
    a, b = max(0, int(t0 * sr)), min(len(y), int(t1 * sr))
    if b - a < int(0.02 * sr):
        return 0.0, (a + b) // 2
    win = int(0.01 * sr)
    e = np.sqrt(np.convolve(y[a:b] ** 2, np.ones(win) / win, mode="same"))
    quiet = e < 0.012 * np.abs(y).max() / 0.89
    best, cur, start, bs = 0, 0, 0, 0
    for i, q in enumerate(quiet):
        if q:
            if cur == 0:
                start = i
            cur += 1
            if cur > best:
                best, bs = cur, start
        else:
            cur = 0
    if best == 0:
        return 0.0, a + int(np.argmin(e))
    return best / sr, a + bs + best // 2


def analyse(path, line, asr):
    x, sr = sf.read(path)
    y16 = signal.resample_poly(x, 16000, sr).astype(np.float32)
    segs, _ = asr.transcribe(y16, language="fr", word_timestamps=True)
    words = [w for s in segs for w in s.words]
    want = gv.plain(line.get("say", line["text"]))
    got = gv.plain(" ".join(w.word for w in words))
    fid = difflib.SequenceMatcher(None, want, got).ratio()
    if not words:
        return None
    spoken = words[-1].end - words[0].start
    rate = syllables(line["text"]) / max(0.1, spoken)
    f0 = pitch_track(x, sr)
    st = 12 * np.log2(f0 / np.median(f0)) if len(f0) > 5 else np.zeros(1)
    # Silences aux ponctuations du script (dans l'ordre des mots reconnus)
    gaps = {}
    for i, _t in align(line, words):
        gaps[i] = round(silence(x, sr, words[i].end - 0.2, words[i + 1].start + 0.2)[0], 2)
    longest = max([words[i + 1].start - words[i].end for i in range(len(words) - 1)] + [0])
    tail = len(x) / sr - words[-1].end
    return {
        "x": x,
        "sr": sr,
        "words": words,
        "fid": round(fid, 3),
        "spoken": round(spoken, 2),
        "rate": round(rate, 2),
        "pitch": round(float(np.std(st)), 2),
        "gaps": gaps,
        "longest": round(longest, 2),
        "tail": round(tail, 2),
        "heard": " ".join(got),
    }


def score(a):
    """Note sur 100 : la fidélité d'abord, puis le naturel."""
    if a is None:
        return -1
    s = 60 * a["fid"]
    s += 14 * max(0, 1 - abs(a["rate"] - 4.6) / 1.6)  # débit conversationnel (syll./s)
    s += 14 * min(1, max(0, (a["pitch"] - 1.2) / 2.0)) - 8 * max(0, a["pitch"] - 4.2)  # mélodie vivante, pas criée
    pauses = list(a["gaps"].values())
    s += 8 * (np.mean([min(1, p / 0.3) for p in pauses]) if pauses else 0.6)  # respiration aux virgules
    s -= 20 * max(0, a["longest"] - 1.0)  # blanc parasite
    return round(s, 1)


def breathe(y, words, shift, line):
    """Allonge les silences trop courts aux virgules et aux points de suspension."""
    inserts = []
    for i, want in align(line, words):
        have, cut = silence(y, SR, words[i].end - shift - 0.2, words[i + 1].start - shift + 0.2)
        if have < want:
            inserts.append((cut, int((want - have) * SR)))
    for cut, n in sorted(inserts, reverse=True):
        fade = int(0.006 * SR)
        left, right = y[:cut].copy(), y[cut:].copy()
        left[-fade:] *= np.linspace(1, 0, fade)
        right[:fade] *= np.linspace(0, 1, fade)
        y = np.concatenate([left, np.zeros(n), right])
    return y, len(inserts)


def main():
    from faster_whisper import WhisperModel

    ap = argparse.ArgumentParser()
    ap.add_argument("--takes", required=True)
    args = ap.parse_args()
    asr = WhisperModel("small", device="cpu", compute_type="int8")
    os.makedirs(OUT, exist_ok=True)
    rows, final, prev_end = [], [], 0
    for line in CFG["lines"]:
        cands = []
        for v in CFG["variants"]:
            for seed in CFG["seeds"]:
                name = f"{line['id']}-{v['name']}-{seed}"
                a = analyse(os.path.join(args.takes, name + ".wav"), line, asr)
                sc = score(a)
                cands.append((sc, name, a))
                rows.append((line["id"], v["name"], seed, a, sc))
                print(name, sc, {k: a[k] for k in ("fid", "rate", "pitch", "gaps", "longest")} if a else None, flush=True)
        sc, name, a = max(cands, key=lambda c: c[0])
        x, sr, words = a["x"], a["sr"], a["words"]
        shift = max(0, words[0].start - 0.2)
        x = x[int(shift * sr): int((words[-1].end + 0.4) * sr)]
        y = gv.polish(x, sr)
        y, n_ins = breathe(y, words, shift, line)
        y = gv.trim(y)
        sf.write(os.path.join(OUT, line["id"] + ".wav"), y, SR, subtype="PCM_16")
        y16 = signal.resample_poly(y, 16000, SR).astype(np.float32)
        segs, _ = asr.transcribe(y16, language="fr", word_timestamps=True)
        wts = [[w.word.strip(), round(w.start, 3), round(w.end, 3)] for s in segs for w in s.words]
        dur = int(np.ceil(len(y) / SR * FPS))
        pl = PLACE[line["id"]]
        at = pl.get("at", prev_end + pl.get("after", 0))
        prev_end = at + dur
        ok = prev_end <= LIMIT[line["id"]]
        final.append({"id": line["id"], "text": line["text"], "at": at, "dur": dur, "take": name, "score": sc, "breaths_added": n_ins, "words": wts})
        print("  →", line["id"], name, f"{len(y) / SR:.2f}s", "début", at, "fin", prev_end, "OK" if ok else "DÉPASSE", flush=True)
    json.dump({"lines": final}, open(os.path.join(ROOT, "src", "noel2", "data", "voix.json"), "w"), ensure_ascii=False, indent=1)

    # Rapport comparatif
    md = ["# Laboratoire de voix — film de Noël V2", "", "Moteur : Chatterbox Multilingual (voix A, timbre de référence validé).", "", "| Phrase | Réglage | Graine | Fidélité | Débit (syll./s) | Mélodie (demi-tons) | Pauses ponctuation (s) | Blanc max (s) | Note |", "|---|---|---|---|---|---|---|---|---|"]
    chosen = {l["take"] for l in final}
    for lid, var, seed, a, sc in rows:
        mark = " **← retenue**" if f"{lid}-{var}-{seed}" in chosen else ""
        if a is None:
            md.append(f"| {lid} | {var} | {seed} | — | — | — | — | — | rejetée |")
            continue
        md.append(f"| {lid} | {var} | {seed} | {a['fid']:.2f} | {a['rate']} | {a['pitch']} | {', '.join(str(g) for g in a['gaps'].values()) or '—'} | {a['longest']} | {sc}{mark} |")
    md += ["", "Réglages : *posé* (exagération 0,45, cfg 0,5), *chaleureux* (0,6 / 0,38), *expressif* (0,75 / 0,3).", "", "Note = 60 × fidélité + débit proche de 4,6 syll./s (conversation) + variété mélodique (1,2 à 4,2 demi-tons) + respiration aux virgules − blancs parasites.", ""]
    open(os.path.join(HERE, "rapport-voix.md"), "w").write("\n".join(md))


if __name__ == "__main__":
    main()
