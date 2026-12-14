#!/usr/bin/env python3
"""
LA MISE À NIVEAU DES VOIX DE « CODE AVEC PIO ».

Prend des prises brutes (un dossier par phrase, nommé comme sa clé :
`<source>/histoire.l4/*.mp3`) et écrit `<destination>/<clé>.mp3` :
- les silences du début et de la fin coupés ;
- le filtre de robot pour les phrases de Bitou (`bitou.*`, sauf `bitou.fiche`
  qui est dite par Pio) ;
- le niveau ramené à -19 LUFS (crête sous -1,5 dB), en mono 96 kb/s, comme
  les 54 premières phrases (`docs/module-code.md`, §12).

    python3 scripts/level-code-voices.py <source> <destination>

Puis copier la destination dans `public/voix-code/`.
"""
import glob
import os
import re
import subprocess
import sys

ROBOT = "asetrate=44100*1.12,aresample=44100,atempo=0.90,"
TRIM = (
    "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,areverse,"
    "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.12,areverse,"
)


def loudness(path):
    err = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "ebur128=peak=true", "-f", "null", "-"],
        capture_output=True, text=True,
    ).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", err)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", err)[-1])


def main(src, dst):
    os.makedirs(dst, exist_ok=True)
    report = []
    for folder in sorted(glob.glob(os.path.join(src, "*"))):
        if not os.path.isdir(folder):
            continue
        key = os.path.basename(folder)
        takes = sorted(glob.glob(os.path.join(folder, "*.mp3")))
        if not takes:
            continue
        robot = ROBOT if key.startswith("bitou.") and key != "bitou.fiche" else ""
        target = os.path.join(dst, key + ".mp3")
        gain = 0.0
        for _ in range(4):
            subprocess.run(
                ["ffmpeg", "-v", "error", "-y", "-i", takes[-1], "-af",
                 f"{robot}{TRIM}volume={gain:.2f}dB,alimiter=limit=0.84:level=disabled:attack=3:release=40",
                 "-ac", "1", "-ar", "44100", "-b:a", "96k", target],
                check=True,
            )
            level, peak = loudness(target)
            if abs(level + 19) <= 0.5:
                break
            gain += -19 - level
        report.append((key, level, peak))
    levels = [r[1] for r in report]
    print(f"{len(report)} fichiers | niveau {min(levels)} à {max(levels)} LUFS | crête max {max(r[2] for r in report)}")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
