"""subset-fonts — builds the self-hosted web fonts (D-055).

Sources: Google Fonts' "latin" subsets of Geist, Geist Mono and Unbounded ExtraBold (assets/fonts/, SIL OFL
1.1). Output: app/fonts/*.woff2, keeping only the characters this site renders and, for the variable
faces, only the 400–600 weight range in use. Re-run after adding copy with new characters:

    python3 -m venv .venv-fonts && .venv-fonts/bin/pip install fonttools brotli
    .venv-fonts/bin/python scripts/subset-fonts.py
"""

from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets" / "fonts"
OUT = ROOT / "app" / "fonts"
# Satori (next/og) reads neither WOFF2 nor variable fonts: static TTF instances for the OG images.
OG = ROOT / "assets" / "og"

# Basic Latin + the non-ASCII characters found in /content, components and lib (glyphs a face lacks are
# simply skipped; the browser falls back for those).
TEXT_RANGES = [(0x20, 0x7E)]
EXTRA = " §©°²³·×–—‘’“”•…′″₹←↑→↓↔↗↺∈−≈≤≥⌘─━┅░▒▓■▶◆●✓✦"
UNICODES = sorted({c for a, b in TEXT_RANGES for c in range(a, b + 1)} | {ord(c) for c in EXTRA})

FACES = [
    ("geist-latin.woff2", "geist.woff2", (400, 600)),
    ("geist-mono-latin.woff2", "geist-mono.woff2", (400, 600)),
    ("unbounded-800-latin.woff2", "unbounded-800.woff2", None),
]


def build(src: str, out: str, wght: tuple[int, int] | None, flavor: str | None = "woff2", dest: Path = OUT) -> None:
    font = TTFont(SRC / src)
    opts = subset.Options()
    opts.flavor = flavor
    opts.layout_features = ["kern", "liga", "calt", "tnum", "case", "ccmp", "locl", "mark", "mkmk"]
    opts.hinting = False
    opts.desubroutinize = True
    opts.name_IDs = ["*"]
    sub = subset.Subsetter(options=opts)
    sub.populate(unicodes=UNICODES)
    sub.subset(font)
    # Trim the weight axis after subsetting (instancing first trips a gvar edge case in Geist Mono).
    if wght and "fvar" in font:
        axis = wght if wght[0] != wght[1] else wght[0]
        font = instancer.instantiateVariableFont(font, {"wght": axis})
    path = dest / out
    font.flavor = flavor
    font.save(path)
    print(f"{out:22} {(SRC / src).stat().st_size / 1024:5.1f} KB → {path.stat().st_size / 1024:5.1f} KB")


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    OG.mkdir(exist_ok=True)
    for f in FACES:
        build(*f)
    build("unbounded-800-latin.woff2", "unbounded-800.ttf", None, None, OG)
    build("geist-mono-latin.woff2", "geist-mono-500.ttf", (500, 500), None, OG)
