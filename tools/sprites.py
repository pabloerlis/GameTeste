"""Original MyGame sprite pipeline. Explicit grid, shared scale, reproducible exports."""
import argparse
import hashlib
import json
import math
import re
from pathlib import Path

from PIL import Image, ImageDraw

NEAREST = Image.Resampling.NEAREST
NAME = re.compile(r"^[a-zA-Z0-9][a-zA-Z0-9_-]*$")


def positive(value):
    n = int(value)
    if n < 1:
        raise argparse.ArgumentTypeError("must be positive")
    return n


def rgba(path):
    with Image.open(path) as im:
        return im.convert("RGBA")


def bounds(im):
    box = im.getchannel("A").getbbox()
    if box is None:
        raise ValueError("empty transparent frame")
    return box


def place(im, size, xy):
    x, y = xy
    if x < 0 or y < 0 or x + im.width > size[0] or y + im.height > size[1]:
        raise ValueError("frame would clip; enlarge frame or change pivot")
    result = Image.new("RGBA", size)
    result.paste(im, (x, y))
    return result


def reference(seed, out, count, columns, sw, sh):
    if min(count, columns, sw, sh) <= 0:
        raise ValueError("invalid grid")
    src = rgba(seed)
    if src.width > sw or src.height > sh:
        raise ValueError("seed exceeds slot; use larger slots")
    rows = math.ceil(count / columns)
    sheet = Image.new("RGBA", (columns * sw, rows * sh))
    # Do not draw guides over the transparent production image.
    xy = ((sw - src.width) // 2, sh - src.height)
    sheet.paste(src, xy)
    out = Path(out)
    out.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out)
    layout = {"count": count, "columns": columns, "slotWidth": sw, "slotHeight": sh,
              "slots": [{"x": i % columns * sw, "y": i // columns * sh,
                         "width": sw, "height": sh} for i in range(count)]}
    out.with_suffix(".json").write_text(json.dumps(layout, indent=2) + "\n", encoding="utf-8")
    return layout


def normalize(source, out, count, columns, sw, sh, fw, fh,
              fps=12, name="idle", facing="right", loop=True,
              anchors=None, pivot=None, lock_seed=None, durations=None,
              origin="unspecified", license_name="unspecified"):
    if not NAME.fullmatch(name):
        raise ValueError("invalid animation name")
    if min(count, columns, sw, sh, fw, fh, fps) <= 0 or fps > 1000:
        raise ValueError("invalid dimensions or fps")
    if durations is None:
        durations = [round(1000 / fps)] * count
    if len(durations) != count or any(type(d) is not int or d <= 0 for d in durations):
        raise ValueError("durations must contain one positive integer in ms per frame")
    px, py = pivot if pivot is not None else (fw // 2, fh - 1)
    if not (0 <= px < fw and 0 <= py < fh):
        raise ValueError("pivot outside target frame")
    im = rgba(source)
    rows = math.ceil(count / columns)
    if im.size != (columns * sw, rows * sh):
        raise ValueError(f"source size {im.size} differs from declared grid {(columns * sw, rows * sh)}")
    if anchors is not None and len(anchors) != count:
        raise ValueError("one explicit [x,y] anchor per frame required")
    crops = []
    for i in range(count):
        sx, sy = i % columns * sw, i // columns * sh
        slot = im.crop((sx, sy, sx + sw, sy + sh))
        l, t, r, b = bounds(slot)
        # Explicit anchors in slot coordinates support weapons and aerial poses.
        # Otherwise use bottom center of the visible bounds.
        ax, ay = anchors[i] if anchors is not None else ((l + r - 1) // 2, b - 1)
        if type(ax) is not int or type(ay) is not int or not (0 <= ax < sw and 0 <= ay < sh):
            raise ValueError(f"invalid source anchor for frame {i}")
        crops.append((slot.crop((l, t, r, b)), ax - l, ay - t))
    # Shared scale across the strip, including pixels outside an explicit anchor.
    # Find a scale that satisfies integer rounding at all edges.
    ratios = [1.0]
    for crop, ax, ay in crops:
        for extent, room in ((ax, px), (crop.width - 1 - ax, fw - 1 - px),
                             (ay, py), (crop.height - 1 - ay, fh - 1 - py)):
            if extent > 0:
                ratios.append(room / extent)
    scale = min(ratios)
    if scale <= 0:
        raise ValueError("pivot has no room for artwork")
    frames = []
    def scaled_frames(s):
        result = []
        for crop, ax, ay in crops:
            w, h = max(1, round(crop.width * s)), max(1, round(crop.height * s))
            result.append(place(crop.resize((w, h), NEAREST), (fw, fh),
                                (px - round(ax * s), py - round(ay * s))))
        return result
    for _ in range(200):
        try:
            frames = scaled_frames(scale)
            break
        except ValueError:
            scale *= 0.98
    if not frames:
        raise ValueError("cannot fit frames with the requested pivot")
    if lock_seed is not None:
        seed = rgba(lock_seed)
        if seed.size != (fw, fh):
            raise ValueError("locked seed must be the exact target frame size")
        bounds(seed)
        frames[0] = seed
    out = Path(out)
    out.mkdir(parents=True, exist_ok=True)
    frame_dir = out / "frames"
    frame_dir.mkdir(exist_ok=True)
    # Avoid silently retaining obsolete numbered frames from an earlier export.
    for stale in frame_dir.glob("frame-*.png"):
        if stale.is_file():
            stale.unlink()
    atlas = Image.new("RGBA", (fw * count, fh))
    for i, frame in enumerate(frames):
        frame.save(frame_dir / f"frame-{i:03d}.png")
        atlas.paste(frame, (i * fw, 0))
    atlas_path = out / "atlas.png"
    atlas.save(atlas_path)
    preview(frames, out, durations, loop)
    meta = {"schemaVersion": 1, "name": name, "file": "atlas.png",
            "frameWidth": fw, "frameHeight": fh, "frameCount": count,
            "fps": fps, "durationsMs": durations, "pivot": [px, py],
            "facing": facing, "loop": loop, "sourceScale": scale,
            "anchorMode": "explicit" if anchors is not None else "visible-bottom-center",
            "seedLocked": lock_seed is not None, "events": [],
            "origin": origin, "license": license_name,
            "sha256": hashlib.sha256(atlas_path.read_bytes()).hexdigest()}
    (out / "animation.json").write_text(json.dumps(meta, indent=2) + "\n", encoding="utf-8")
    return meta


def preview(frames, out, durations, loop):
    fw, fh = frames[0].size
    cols = min(8, len(frames))
    rows = math.ceil(len(frames) / cols)
    # Two backgrounds make edge/alpha issues visible. PNG sheets preserve full RGBA.
    sheet = Image.new("RGBA", (cols * fw, rows * fh * 2), (0, 0, 0, 0))
    for i, frame in enumerate(frames):
        for j, color in enumerate(("#252a34", "#d6d8db")):
            tile = Image.new("RGBA", (fw, fh), color)
            tile.alpha_composite(frame)
            sheet.paste(tile, (i % cols * fw, (i // cols * 2 + j) * fh))
    sheet.save(out / "contact-sheet.png")
    # GIF is a review artifact only; PNG is the runtime contract.
    gif = []
    for frame in frames:
        bg = Image.new("RGBA", (fw, fh), "#252a34")
        bg.alpha_composite(frame)
        gif.append(bg.convert("RGB"))
    opts = {"loop": 0} if loop else {}
    gif[0].save(out / "preview.gif", save_all=True, append_images=gif[1:],
                duration=[max(10, round(v / 10) * 10) for v in durations], disposal=2, **opts)


def register(manifest, asset_dir, key, group):
    if not NAME.fullmatch(key):
        raise ValueError("invalid manifest key")
    manifest, asset_dir = Path(manifest).resolve(), Path(asset_dir).resolve()
    root = manifest.parent
    relative = asset_dir.relative_to(root)
    meta = json.loads((asset_dir / "animation.json").read_text(encoding="utf-8"))
    if meta["origin"] == "unspecified" or meta["license"] == "unspecified":
        raise ValueError("origin and license required for runtime registration")
    data = json.loads(manifest.read_text(encoding="utf-8"))
    if group not in ("characters", "fx"):
        raise ValueError("sprite group must be characters or fx")
    for category in ("characters", "environment", "ui", "fx", "audio"):
        for item in data[category]:
            if item["key"] == key and category != group:
                raise ValueError("key already used in another group")
    entry = dict(meta, key=key, file=(relative / meta["file"]).as_posix(),
                 metadata=(relative / "animation.json").as_posix())
    data[group] = [i for i in data[group] if i["key"] != key] + [entry]
    from tools.validate_assets import validate
    validate(data, root)
    manifest.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return entry


def cli():
    parser = argparse.ArgumentParser(description=__doc__)
    sub = parser.add_subparsers(dest="command", required=True)
    ref = sub.add_parser("reference")
    ref.add_argument("--seed", required=True, type=Path)
    ref.add_argument("--out", required=True, type=Path)
    norm = sub.add_parser("normalize")
    norm.add_argument("--input", required=True, type=Path)
    norm.add_argument("--out", required=True, type=Path)
    for p in (ref, norm):
        p.add_argument("--frames", required=True, type=positive)
        p.add_argument("--columns", required=True, type=positive)
        p.add_argument("--slot-width", required=True, type=positive)
        p.add_argument("--slot-height", required=True, type=positive)
    norm.add_argument("--width", required=True, type=positive)
    norm.add_argument("--height", required=True, type=positive)
    norm.add_argument("--fps", type=positive, default=12)
    norm.add_argument("--name", default="idle")
    norm.add_argument("--facing", default="right")
    norm.add_argument("--no-loop", action="store_true")
    norm.add_argument("--anchors", type=Path, help="JSON array of [x,y] positions in each source slot")
    norm.add_argument("--pivot", type=int, nargs=2)
    norm.add_argument("--lock-seed", type=Path)
    norm.add_argument("--durations", type=positive, nargs="+")
    norm.add_argument("--origin", default="unspecified")
    norm.add_argument("--license", default="unspecified")
    reg = sub.add_parser("register")
    reg.add_argument("--manifest", type=Path, default=Path("public/assets/manifest.json"))
    reg.add_argument("--asset-dir", type=Path, required=True)
    reg.add_argument("--key", required=True)
    reg.add_argument("--group", choices=["characters", "fx"], required=True)
    a = parser.parse_args()
    if a.command == "reference":
        result = reference(a.seed, a.out, a.frames, a.columns, a.slot_width, a.slot_height)
    elif a.command == "normalize":
        anchors = json.loads(a.anchors.read_text()) if a.anchors else None
        result = normalize(a.input, a.out, a.frames, a.columns, a.slot_width, a.slot_height,
                           a.width, a.height, a.fps, a.name, a.facing, not a.no_loop,
                           anchors, a.pivot, a.lock_seed, a.durations, a.origin, a.license)
    else:
        result = register(a.manifest, a.asset_dir, a.key, a.group)
    print(json.dumps(result, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    try:
        cli()
    except (ValueError, OSError, KeyError, TypeError) as exc:
        raise SystemExit(f"Sprite pipeline: {exc}") from exc
