#!/usr/bin/env python3
"""
Aydieo Animation — media pipeline.

Reads the untouched originals in ./Website-content/ and writes web-ready media
to ./public/media/. Originals are never modified or deleted.

  python scripts/compress_media.py            # incremental (skips fresh outputs)
  python scripts/compress_media.py --force    # re-encode everything
  python scripts/compress_media.py --only hero,projects

Quality strategy: every video is H.264 High / yuv420p / audio stripped / faststart
at the source frame rate and never upscaled. Each encode is measured against the
original with SSIM; if it falls under the target the CRF is lowered by 2 (floor
16) and re-encoded. If a 1:1 encode ends up larger than a stream-copied,
audio-stripped version of the source, the stream copy wins.
"""

from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
import sys
import tempfile
import time
from dataclasses import dataclass, field
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
SOURCE_ROOT = ROOT / "Website-content"
OUT_ROOT = ROOT / "public" / "media"
PROJECTS_OUT = OUT_ROOT / "projects"
INSTAGRAM_OUT = OUT_ROOT / "instagram"
BRAND_FONT = ROOT / "scripts" / "fonts" / "Archivo.ttf"

VIDEO_EXT = {".mp4", ".mov", ".m4v", ".mkv", ".webm"}
IMAGE_EXT = {".png", ".jpg", ".jpeg", ".webp"}

HERO_CRF = 20
HERO_MOBILE_CRF = 22
FULL_CRF = 20
TILE_CRF = 23
SSIM_FLOOR_CRF = 16
TILE_LONG_EDGE = 1280
INSTAGRAM_LIMIT = 8


# --------------------------------------------------------------------------- #
# helpers
# --------------------------------------------------------------------------- #

def log(message: str) -> None:
    print(message, flush=True)


def human_bytes(size: float) -> str:
    for unit in ("B", "KB", "MB", "GB"):
        if abs(size) < 1024 or unit == "GB":
            return f"{size:.1f} {unit}" if unit != "B" else f"{int(size)} B"
        size /= 1024
    return f"{size:.1f} GB"


def natural_key(value: str):
    return [int(part) if part.isdigit() else part.lower() for part in re.split(r"(\d+)", value)]


def ffmpeg_bin() -> str:
    try:
        import imageio_ffmpeg  # type: ignore

        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:  # noqa: BLE001 - fall back to a system binary
        found = shutil.which("ffmpeg")
        if not found:
            sys.exit("ffmpeg not found: install imageio-ffmpeg (see requirements.txt).")
        return found


def ffprobe_bin() -> str | None:
    return shutil.which("ffprobe")


FFMPEG = None  # resolved in main()


def run(cmd: list[str], capture: bool = True) -> subprocess.CompletedProcess:
    return subprocess.run(
        cmd,
        stdout=subprocess.PIPE if capture else None,
        stderr=subprocess.PIPE if capture else None,
        text=True,
        encoding="utf-8",
        errors="replace",
    )


@dataclass
class SourceMeta:
    width: int
    height: int
    duration: float
    color_space: str | None = None
    color_transfer: str | None = None
    color_primaries: str | None = None
    color_range: str | None = None


@dataclass
class EncodeResult:
    path: Path
    width: int
    height: int
    size: int
    ssim: float | None
    crf: int | None
    note: str = ""


@dataclass
class SummaryRow:
    name: str
    original: int
    outputs: list[tuple[str, int]] = field(default_factory=list)
    ssim: list[tuple[str, float | None]] = field(default_factory=list)
    note: str = ""


# --------------------------------------------------------------------------- #
# probing
# --------------------------------------------------------------------------- #

def probe(path: Path) -> SourceMeta:
    probe_bin = ffprobe_bin()
    if probe_bin:
        proc = run(
            [
                probe_bin,
                "-v", "error",
                "-select_streams", "v:0",
                "-show_entries",
                "stream=width,height,duration,color_space,color_transfer,color_primaries,color_range",
                "-show_entries", "format=duration",
                "-of", "json",
                str(path),
            ]
        )
        if proc.returncode == 0:
            data = json.loads(proc.stdout or "{}")
            stream = (data.get("streams") or [{}])[0]
            duration = stream.get("duration") or (data.get("format") or {}).get("duration") or 0
            return SourceMeta(
                width=int(stream.get("width") or 0),
                height=int(stream.get("height") or 0),
                duration=float(duration or 0),
                color_space=stream.get("color_space"),
                color_transfer=stream.get("color_transfer"),
                color_primaries=stream.get("color_primaries"),
                color_range=stream.get("color_range"),
            )

    # No ffprobe on this machine: parse ffmpeg's banner instead.
    proc = run([FFMPEG, "-hide_banner", "-i", str(path)])
    text = proc.stderr or ""
    size = re.search(r"Video:.*?(\d{2,5})x(\d{2,5})", text)
    duration = re.search(r"Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)", text)
    seconds = 0.0
    if duration:
        seconds = int(duration.group(1)) * 3600 + int(duration.group(2)) * 60 + float(duration.group(3))
    return SourceMeta(
        width=int(size.group(1)) if size else 0,
        height=int(size.group(2)) if size else 0,
        duration=seconds,
    )


def colour_args(meta: SourceMeta) -> list[str]:
    """Carry the source colour tags through the encode so colours never shift."""
    args: list[str] = []
    for value, flag in (
        (meta.color_space, "-colorspace"),
        (meta.color_transfer, "-color_trc"),
        (meta.color_primaries, "-color_primaries"),
        (meta.color_range, "-color_range"),
    ):
        if value and value != "unknown":
            args += [flag, value]
    return args


# --------------------------------------------------------------------------- #
# encoding
# --------------------------------------------------------------------------- #

def fit(width: int, height: int, max_w: int, max_h: int) -> tuple[int, int]:
    scale = min(max_w / width, max_h / height, 1.0)
    return max(2, int(round(width * scale / 2)) * 2), max(2, int(round(height * scale / 2)) * 2)


def fit_long_edge(width: int, height: int, cap: int) -> tuple[int, int]:
    scale = min(cap / max(width, height), 1.0)
    return max(2, int(round(width * scale / 2)) * 2), max(2, int(round(height * scale / 2)) * 2)


def measure_ssim(reference: Path, dist: Path, width: int, height: int) -> float | None:
    """SSIM of `dist` against `reference`, after scaling the reference to dist size."""
    proc = run(
        [
            FFMPEG, "-hide_banner", "-nostdin", "-v", "info",
            "-i", str(dist),
            "-i", str(reference),
            "-filter_complex",
            (
                f"[1:v]scale={width}:{height}:flags=bicubic,setsar=1[ref];"
                "[0:v]setsar=1[dist];[dist][ref]ssim"
            ),
            "-an", "-f", "null", "-",
        ]
    )
    matches = re.findall(r"All:\s*([0-9.]+)", proc.stderr or "")
    if not matches:
        return None
    return float(matches[-1])


def stream_copy(path: Path, out: Path) -> EncodeResult | None:
    proc = run(
        [
            FFMPEG, "-y", "-hide_banner", "-nostdin", "-v", "error",
            "-i", str(path), "-an", "-c:v", "copy", "-movflags", "+faststart", str(out),
        ]
    )
    if proc.returncode != 0 or not out.exists():
        return None
    return EncodeResult(out, 0, 0, out.stat().st_size, None, None, note="stream copy")


def encode_video(
    src: Path,
    out: Path,
    target: tuple[int, int],
    crf: int,
    target_ssim: float,
    meta: SourceMeta,
    allow_stream_copy: bool,
) -> EncodeResult:
    out.parent.mkdir(parents=True, exist_ok=True)
    width, height = target
    vf = (
        f"scale={width}:{height}:flags=lanczos+accurate_rnd+full_chroma_int,setsar=1,format=yuv420p"
    )
    base_cmd = [
        FFMPEG, "-y", "-hide_banner", "-nostdin", "-v", "error",
        "-i", str(src),
        "-an",
        "-vf", vf,
        "-c:v", "libx264",
        "-preset", "slow",
        "-profile:v", "high",
        "-pix_fmt", "yuv420p",
        "-fps_mode", "passthrough",
        "-movflags", "+faststart",
        *colour_args(meta),
    ]

    attempt_crf = crf
    best: EncodeResult | None = None
    while True:
        tmp = out.with_name(f"{out.stem}.encoding-{attempt_crf}{out.suffix}")
        cmd = [*base_cmd, "-crf", str(attempt_crf), str(tmp)]
        started = time.time()
        proc = run(cmd)
        if proc.returncode != 0 or not tmp.exists():
            sys.exit(f"ffmpeg failed for {src.name}:\n{proc.stderr}")
        ssim = measure_ssim(src, tmp, width, height)
        result = EncodeResult(tmp, width, height, tmp.stat().st_size, ssim, attempt_crf)
        log(
            f"      crf {attempt_crf}: {human_bytes(result.size)}"
            f"  SSIM {'n/a' if ssim is None else f'{ssim:.4f}'}"
            f"  ({time.time() - started:.0f}s)"
        )
        if best is None or (result.ssim or 0) > (best.ssim or 0):
            if best is not None and best.path != result.path:
                best.path.unlink(missing_ok=True)
            best = result
        else:
            tmp.unlink(missing_ok=True)

        if ssim is None or ssim >= target_ssim or attempt_crf <= SSIM_FLOOR_CRF:
            break
        attempt_crf = max(SSIM_FLOOR_CRF, attempt_crf - 2)

    assert best is not None
    if allow_stream_copy and best.ssim is not None and best.ssim >= target_ssim:
        candidate = out.with_suffix(".copy.mp4")
        copied = stream_copy(src, candidate)
        if copied and copied.size < best.size:
            best.path.unlink(missing_ok=True)
            candidate.replace(out)
            copied.path = out
            copied.width, copied.height = width, height
            copied.note = "stream copy (smaller than the encode)"
            return copied
        candidate.unlink(missing_ok=True)

    best.path.replace(out)
    best.path = out
    return best


def poster(src: Path, out: Path, width: int, height: int, at: float, quality: int = 82) -> int:
    out.parent.mkdir(parents=True, exist_ok=True)
    tmp = out.with_suffix(".tmp.webp")
    proc = run(
        [
            FFMPEG, "-y", "-hide_banner", "-nostdin", "-v", "error",
            "-ss", f"{max(at, 0):.3f}",
            "-i", str(src),
            "-frames:v", "1",
            "-vf", f"scale={width}:{height}:flags=lanczos+accurate_rnd,setsar=1",
            "-c:v", "libwebp", "-quality", str(quality), "-compression_level", "6",
            str(tmp),
        ]
    )
    if proc.returncode != 0 or not tmp.exists():
        sys.exit(f"poster failed for {src.name}:\n{proc.stderr}")
    tmp.replace(out)
    return out.stat().st_size


def fresh(out: Path, src: Path) -> bool:
    return out.exists() and out.stat().st_mtime >= src.stat().st_mtime and out.stat().st_size > 0


def slugify(value: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")
    return re.sub(r"-{2,}", "-", slug)


def humanize(stem: str) -> str:
    text = re.sub(r"[_\-]+", " ", stem)
    # "_YT" exports often carry a trailing number too ("energy drink 1_YT").
    was_yt = re.search(r"\bYT\b", text, flags=re.I) is not None
    text = re.sub(r"\bYT\b", " ", text, flags=re.I)
    text = re.sub(r"\bv(?:er|ersion)?\s?\d+\b", " ", text, flags=re.I)
    text = re.sub(r"\s+", " ", text).strip()
    if was_yt:
        text = re.sub(r"\s+\d+$", "", text).strip()
    text = re.sub(r"\s+", " ", text).strip()
    return " ".join(word.capitalize() if not word.isupper() else word for word in text.split())


def source_folder(prefix: str) -> Path | None:
    if not SOURCE_ROOT.exists():
        return None
    for entry in sorted(SOURCE_ROOT.iterdir()):
        if entry.is_dir() and entry.name.startswith(prefix):
            return entry
    return None


# --------------------------------------------------------------------------- #
# stages
# --------------------------------------------------------------------------- #

def build_hero(force: bool, rows: list[SummaryRow]) -> None:
    folder = source_folder("01")
    if not folder:
        log("! hero folder not found (expected 01_*) — skipping")
        return
    videos = sorted((p for p in folder.iterdir() if p.suffix.lower() in VIDEO_EXT), key=lambda p: natural_key(p.name))
    if not videos:
        log("! no hero video found — skipping")
        return
    src = videos[0]
    meta = probe(src)
    log(f"+ hero: {src.name}  {meta.width}x{meta.height}  {meta.duration:.1f}s  {human_bytes(src.stat().st_size)}")

    out_dir = OUT_ROOT / "hero"
    desktop = out_dir / "hero-1080.mp4"
    mobile = out_dir / "hero-720.mp4"
    poster_path = out_dir / "hero-poster.webp"

    row = SummaryRow("hero", src.stat().st_size)
    desktop_dims = fit(meta.width, meta.height, 1920, 1080)
    mobile_dims = fit(meta.width, meta.height, 1280, 720)

    if force or not fresh(desktop, src):
        log("  · desktop 1080p")
        result = encode_video(src, desktop, desktop_dims, HERO_CRF, 0.98, meta, allow_stream_copy=True)
        row.ssim.append(("1080p", result.ssim))
        row.note = result.note
    if force or not fresh(mobile, src):
        log("  · mobile 720p")
        result = encode_video(src, mobile, mobile_dims, HERO_MOBILE_CRF, 0.98, meta, allow_stream_copy=False)
        row.ssim.append(("720p", result.ssim))
    if force or not fresh(poster_path, src):
        log("  · poster")
        poster(src, poster_path, desktop_dims[0], desktop_dims[1], min(1.0, meta.duration * 0.1))

    row.outputs += [
        ("hero-1080.mp4", desktop.stat().st_size if desktop.exists() else 0),
        ("hero-720.mp4", mobile.stat().st_size if mobile.exists() else 0),
        ("hero-poster.webp", poster_path.stat().st_size if poster_path.exists() else 0),
    ]
    rows.append(row)


def build_projects(force: bool, rows: list[SummaryRow]) -> None:
    folder = source_folder("02")
    if not folder:
        log("! featured-projects folder not found (expected 02_*) — skipping")
        return
    videos = sorted((p for p in folder.iterdir() if p.suffix.lower() in VIDEO_EXT), key=lambda p: natural_key(p.name))
    log(f"+ projects: {len(videos)} files")

    manifest: list[dict] = []
    for index, src in enumerate(videos, start=1):
        meta = probe(src)
        title = humanize(src.stem)
        slug = slugify(title)
        log(f"  [{index}/{len(videos)}] {src.name}  {meta.width}x{meta.height}  {meta.duration:.1f}s  {human_bytes(src.stat().st_size)}")

        out_dir = PROJECTS_OUT / slug
        full = out_dir / "full.mp4"
        tile = out_dir / "tile.mp4"
        poster_path = out_dir / "poster.webp"

        full_dims = fit(meta.width, meta.height, 1920, 1080)
        tile_dims = fit_long_edge(meta.width, meta.height, TILE_LONG_EDGE)

        row = SummaryRow(title, src.stat().st_size)

        if force or not fresh(tile, src):
            log("    tile")
            result = encode_video(src, tile, tile_dims, TILE_CRF, 0.97, meta, allow_stream_copy=False)
            row.ssim.append(("tile", result.ssim))
        if force or not fresh(full, src):
            log("    full")
            result = encode_video(src, full, full_dims, FULL_CRF, 0.98, meta, allow_stream_copy=True)
            row.ssim.append(("full", result.ssim))
            if result.note:
                row.note = result.note
        if force or not fresh(poster_path, src):
            log("    poster")
            poster(src, poster_path, tile_dims[0], tile_dims[1], min(1.0, meta.duration * 0.2))

        row.outputs += [
            ("tile.mp4", tile.stat().st_size if tile.exists() else 0),
            ("full.mp4", full.stat().st_size if full.exists() else 0),
            ("poster.webp", poster_path.stat().st_size if poster_path.exists() else 0),
        ]
        rows.append(row)

        manifest.append(
            {
                "slug": slug,
                "title": title,
                "source": src.name,
                "duration": round(meta.duration, 2),
                "width": meta.width,
                "height": meta.height,
                "aspect": round(meta.width / meta.height, 4) if meta.height else 1,
                "tile": {
                    "src": f"/media/projects/{slug}/tile.mp4",
                    "width": tile_dims[0],
                    "height": tile_dims[1],
                    "bytes": tile.stat().st_size if tile.exists() else 0,
                },
                "full": {
                    "src": f"/media/projects/{slug}/full.mp4",
                    "width": full_dims[0],
                    "height": full_dims[1],
                    "bytes": full.stat().st_size if full.exists() else 0,
                },
                "poster": {
                    "src": f"/media/projects/{slug}/poster.webp",
                    "width": tile_dims[0],
                    "height": tile_dims[1],
                    "bytes": poster_path.stat().st_size if poster_path.exists() else 0,
                },
            }
        )

    PROJECTS_OUT.mkdir(parents=True, exist_ok=True)
    (PROJECTS_OUT / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")

    # Renames leave rendered folders behind; keep the output folder in step.
    keep = {entry["slug"] for entry in manifest}
    for existing in PROJECTS_OUT.iterdir():
        if existing.is_dir() and existing.name not in keep:
            shutil.rmtree(existing)
            log(f"  removed stale output: {existing.name}")

    log(f"  manifest written: {len(manifest)} projects")


def build_instagram(force: bool, rows: list[SummaryRow]) -> None:
    folder = source_folder("04")
    if not folder:
        log("! Instagram folder not found (expected 04_*) — skipping")
        return
    overrides: dict = {}
    override_file = folder / "instagram.json"
    if override_file.exists():
        overrides = json.loads(override_file.read_text(encoding="utf-8"))

    posts = []
    for directory in sorted((p for p in folder.iterdir() if p.is_dir()), key=lambda p: natural_key(p.name)):
        candidates = [p for p in directory.iterdir() if p.name.lower() == "0.png"]
        if not candidates:
            candidates = [p for p in directory.iterdir() if p.suffix.lower() in IMAGE_EXT]
            candidates.sort(key=lambda p: natural_key(p.name))
            candidates = candidates[:1]
        if not candidates:
            log(f"  ! no image in {directory.name} — skipped")
            continue
        posts.append((humanize(directory.name), candidates[0]))

    order = overrides.get("order") or []
    if order:
        rank = {name: i for i, name in enumerate(order)}
        posts.sort(key=lambda item: rank.get(item[0], len(rank)))

    posts = posts[: int(overrides.get("limit", INSTAGRAM_LIMIT))]
    INSTAGRAM_OUT.mkdir(parents=True, exist_ok=True)
    manifest = []
    log(f"+ Instagram: {len(posts)} posts")

    for label, src in posts:
        slug = slugify(label)
        out = INSTAGRAM_OUT / f"{slug}.webp"
        if force or not fresh(out, src):
            with Image.open(src) as image:
                image = image.convert("RGB")
                if max(image.size) > 1080:
                    image.thumbnail((1080, 1080), Image.LANCZOS)
                out.parent.mkdir(parents=True, exist_ok=True)
                image.save(out, "WEBP", quality=85, method=6)
            log(f"  · {label} → {out.name} ({human_bytes(out.stat().st_size)})")
        with Image.open(out) as converted:
            width, height = converted.size
        manifest.append(
            {
                "slug": slug,
                "label": label,
                "image": f"/media/instagram/{slug}.webp",
                "width": width,
                "height": height,
                "url": overrides.get("urls", {}).get(label) or overrides.get("urls", {}).get(slug),
            }
        )

    (INSTAGRAM_OUT / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")


def build_artwork(force: bool, rows: list[SummaryRow]) -> None:
    folder = source_folder("03")
    if not folder:
        log("! artwork folder not found (expected 03_*) — skipping")
        return
    images = sorted(
        (p for p in folder.iterdir() if p.suffix.lower() in IMAGE_EXT and "whatsapp" not in p.name.lower()),
        key=lambda p: natural_key(p.name),
    )
    if not images:
        log("! no artwork image found — skipping")
        return
    src = images[0]
    out = OUT_ROOT / "artwork.webp"
    if force or not fresh(out, src):
        with Image.open(src) as image:
            image = image.convert("RGB")
            image.thumbnail((2400, 2400), Image.LANCZOS)
            out.parent.mkdir(parents=True, exist_ok=True)
            image.save(out, "WEBP", quality=86, method=6)
        log(f"+ artwork: {src.name} → {out.name} ({human_bytes(out.stat().st_size)})")
    else:
        log("+ artwork: up to date")

    rows.append(
        SummaryRow(
            "artwork",
            src.stat().st_size,
            [("artwork.webp", out.stat().st_size)],
        )
    )


def brand_font(size: int, weight: int = 900) -> ImageFont.FreeTypeFont:
    font = ImageFont.truetype(str(BRAND_FONT), size)
    try:
        # Archivo's fvar axes are ordered Weight, then Width.
        font.set_variation_by_axes([weight, 112])
    except Exception:  # noqa: BLE001 - static font or unsupported axes
        pass
    return font


def build_brand(force: bool, rows: list[SummaryRow]) -> None:
    """OG image (1200x630) from the hero poster, plus the apple icon."""
    hero_poster = OUT_ROOT / "hero" / "hero-poster.webp"
    if not hero_poster.exists() or not BRAND_FONT.exists():
        log("! brand assets need the hero poster and scripts/fonts/Archivo.ttf — skipping")
        return

    og = ROOT / "public" / "og.jpg"
    if force or not og.exists():
        target_ratio = 1200 / 630
        with Image.open(hero_poster) as base:
            base = base.convert("RGB")
            width, height = base.size
            crop_h = int(width / target_ratio)
            if crop_h <= height:
                top = int((height - crop_h) * 0.45)
                base = base.crop((0, top, width, top + crop_h))
            else:
                crop_w = int(height * target_ratio)
                left = (width - crop_w) // 2
                base = base.crop((left, 0, left + crop_w, height))
            base = base.resize((1200, 630), Image.LANCZOS)

            overlay = Image.new("RGBA", base.size, (0, 0, 0, 0))
            draw = ImageDraw.Draw(overlay)
            draw.rectangle((0, 0, 1200, 630), fill=(0, 0, 0, 92))
            for i in range(260):
                alpha = int(200 * (i / 260) ** 1.4)
                draw.rectangle((0, 630 - 260 + i, 1200, 630 - 259 + i), fill=(0, 0, 0, alpha))
            draw.rectangle((72, 72, 96, 76), fill=(217, 166, 90, 255))

            base = Image.alpha_composite(base.convert("RGBA"), overlay).convert("RGB")
            draw = ImageDraw.Draw(base)
            font = brand_font(64, 800)
            draw.text((72, 500), "Aydieo Animation", font=font, fill=(242, 238, 231))
            og.parent.mkdir(parents=True, exist_ok=True)
            base.save(og, "JPEG", quality=90, optimize=True, progressive=True)
        log(f"+ og image: {human_bytes(og.stat().st_size)}")

    apple = ROOT / "app" / "apple-icon.png"
    if force or not apple.exists():
        size = 180
        icon = Image.new("RGB", (size, size), (5, 5, 5))
        draw = ImageDraw.Draw(icon)
        font = brand_font(126, 900)
        text = "A"
        left, top, right, bottom = draw.textbbox((0, 0), text, font=font)
        draw.text(
            ((size - (right - left)) / 2 - left, (size - (bottom - top)) / 2 - top - 4),
            text,
            font=font,
            fill=(242, 238, 231),
        )
        icon.save(apple, "PNG")
        log("+ apple icon")

    rows.append(
        SummaryRow(
            "brand",
            0,
            [("og.jpg", og.stat().st_size if og.exists() else 0)],
        )
    )


# --------------------------------------------------------------------------- #
# reporting
# --------------------------------------------------------------------------- #

def print_summary(rows: list[SummaryRow]) -> None:
    if not rows:
        return
    log("")
    log("SUMMARY")
    log("-" * 96)
    log(f"{'item':<26}{'original':>10}  {'outputs':<40}{'SSIM':<10}{'saved':>8}")
    log("-" * 96)
    total_in = total_out = 0
    for row in rows:
        total_in += row.original
        produced = sum(size for _, size in row.outputs)
        total_out += produced
        out_text = "  ".join(f"{name.replace('.mp4', '').replace('.webp', '')} {human_bytes(size)}" for name, size in row.outputs)
        ssim_text = " ".join(
            f"{name}:{'n/a' if value is None else f'{value:.3f}'}" for name, value in row.ssim
        ) or "—"
        saved = row.original - produced
        pct = f"{saved / row.original * 100:.0f}%" if row.original else "—"
        log(f"{row.name[:25]:<26}{human_bytes(row.original):>10}  {out_text[:39]:<40}{ssim_text[:9]:<10}{pct:>8}")
        if row.note:
            log(f"{'':<26}↳ {row.note}")
    log("-" * 96)
    log(f"{'TOTAL':<26}{human_bytes(total_in):>10}  {human_bytes(total_out):<40}{'':<10}{(total_out / total_in * 100 if total_in else 0):>7.0f}% of source")
    media_bytes = sum(p.stat().st_size for p in OUT_ROOT.rglob("*") if p.is_file())
    log(f"public/media total: {human_bytes(media_bytes)}")
    log("")


def main() -> None:
    global FFMPEG
    parser = argparse.ArgumentParser(description="Aydieo Animation media pipeline")
    parser.add_argument("--force", action="store_true", help="re-encode even when outputs are fresh")
    parser.add_argument(
        "--only",
        default="hero,projects,instagram,artwork,brand",
        help="comma separated stages: hero,projects,instagram,artwork,brand",
    )
    args = parser.parse_args()

    FFMPEG = ffmpeg_bin()
    stages = [s.strip() for s in args.only.split(",") if s.strip()]

    log(f"ffmpeg: {FFMPEG}")
    log(f"source: {SOURCE_ROOT}")
    log(f"output: {OUT_ROOT}")
    log("")

    started = time.time()
    rows: list[SummaryRow] = []
    if "hero" in stages:
        build_hero(args.force, rows)
    if "projects" in stages:
        build_projects(args.force, rows)
    if "instagram" in stages:
        build_instagram(args.force, rows)
    if "artwork" in stages:
        build_artwork(args.force, rows)
    if "brand" in stages:
        build_brand(args.force, rows)

    print_summary(rows)
    log(f"done in {time.time() - started:.0f}s")


if __name__ == "__main__":
    for stream in (sys.stdout, sys.stderr):
        reconfigure = getattr(stream, "reconfigure", None)
        if callable(reconfigure):
            reconfigure(encoding="utf-8", errors="replace")
    main()
