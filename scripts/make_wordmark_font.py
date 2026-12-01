"""Build the condensed wordmark face from the Archivo variable source.

Archivo ships width 62-125 and weight 100-900. The display face on the site is
instanced at width 112 (wide); the wordmark wants the opposite: a plain, tall,
narrow cut at width 62. Run from the repo root:

    .venv/Scripts/python.exe scripts/make_wordmark_font.py
"""

from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "scripts" / "fonts" / "Archivo.ttf"
TARGET = ROOT / "app" / "fonts" / "archivo-wordmark.woff2"

# Latin letters, digits and the punctuation the site actually renders.
TEXT = (
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
    "abcdefghijklmnopqrstuvwxyz"
    "0123456789"
    " .,:;!?'\"()[]&+/@-_–—·’‘“”"
)


def main() -> None:
    font = TTFont(SOURCE)
    # updateFontNames would need a STAT axis value at wdth 62, which Archivo lacks.
    instance = instantiateVariableFont(font, {"wght": 600, "wdth": 62}, updateFontNames=False, optimize=True)

    options = subset.Options()
    options.flavor = "woff2"
    options.layout_features = ["kern", "liga", "calt", "ccmp", "locl", "mark", "mkmk"]
    options.name_IDs = ["*"]
    options.notdef_outline = True
    options.desubroutinize = True
    options.drop_tables.extend(["FFTM"])

    subsetter = subset.Subsetter(options=options)
    subsetter.populate(text=TEXT)
    subsetter.subset(instance)

    instance.flavor = "woff2"
    TARGET.parent.mkdir(parents=True, exist_ok=True)
    instance.save(TARGET)
    print(f"{TARGET.relative_to(ROOT)}  {TARGET.stat().st_size / 1024:.1f} KB")


if __name__ == "__main__":
    main()
