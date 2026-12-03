"""Validate registered assets and atlas geometry."""
import argparse
import hashlib
import json
from pathlib import Path
from PIL import Image

GROUPS = ("characters", "environment", "ui", "fx", "audio")


def safe_file(root, rel):
    if not isinstance(rel, str) or not rel or Path(rel).is_absolute():
        raise ValueError("asset path must be relative")
    result = (root / rel).resolve()
    result.relative_to(root.resolve())
    if not result.is_file():
        raise ValueError(f"asset missing: {rel}")
    return result


def validate(data, root):
    if data.get("schemaVersion") != 1:
        raise ValueError("unsupported manifest version")
    keys = set()
    for group in GROUPS:
        for asset in data[group]:
            key = asset["key"]
            if not key or key in keys:
                raise ValueError(f"duplicate/empty asset key: {key}")
            keys.add(key)
            file = safe_file(root, asset["file"])
            if not asset.get("origin") or asset["origin"] == "unspecified" or not asset.get("license") or asset["license"] == "unspecified":
                raise ValueError(f"missing provenance: {key}")
            if "frameCount" in asset:
                n, w, h = (asset[k] for k in ("frameCount", "frameWidth", "frameHeight"))
                if any(type(v) is not int or v <= 0 for v in (n, w, h)):
                    raise ValueError(f"invalid dimensions: {key}")
                px, py = asset["pivot"]
                if not (0 <= px < w and 0 <= py < h):
                    raise ValueError(f"invalid pivot: {key}")
                d = asset["durationsMs"]
                if len(d) != n or any(type(v) is not int or v <= 0 for v in d):
                    raise ValueError(f"invalid timing: {key}")
                with Image.open(file) as image:
                    if image.size != (n * w, h) or image.mode != "RGBA":
                        raise ValueError(f"invalid RGBA atlas: {key}")
                    for i in range(n):
                        if image.crop((i*w, 0, (i+1)*w, h)).getchannel("A").getbbox() is None:
                            raise ValueError(f"empty frame {i}: {key}")
                if hashlib.sha256(file.read_bytes()).hexdigest() != asset["sha256"]:
                    raise ValueError(f"checksum mismatch: {key}")
                meta = json.loads(safe_file(root, asset["metadata"]).read_text(encoding="utf-8"))
                for field in ("frameCount", "frameWidth", "frameHeight", "pivot", "durationsMs", "sha256", "loop", "facing"):
                    if meta[field] != asset[field]:
                        raise ValueError(f"metadata mismatch {field}: {key}")
    return len(keys)


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("manifest", nargs="?", type=Path, default=Path("public/assets/manifest.json"))
    a = p.parse_args()
    try:
        data = json.loads(a.manifest.read_text(encoding="utf-8"))
        print(f"Validated assets: {validate(data, a.manifest.resolve().parent)}")
    except (ValueError, OSError, KeyError, TypeError) as exc:
        raise SystemExit(f"Asset validation: {exc}") from exc
