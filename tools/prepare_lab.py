"""Prepare a runtime QA sprite from the synthetic fixture; no production asset registration."""
import argparse
import json
import shutil
from pathlib import Path
from tools.demo_sprites import demo

def prepare(evidence, target):
    evidence, target = Path(evidence), Path(target)
    meta = demo(evidence)
    target.mkdir(parents=True, exist_ok=True)
    for name in ("atlas.png", "animation.json"):
        shutil.copyfile(evidence / "processed" / name, target / name)
    entry = dict(meta, key="qa-walk", file="_lab/atlas.png", metadata="_lab/animation.json")
    catalog = dict(schemaVersion=1, characters=[entry], environment=[], ui=[], fx=[], audio=[])
    (target / "manifest.json").write_text(json.dumps(catalog, indent=2) + "\n", encoding="utf-8")
    print(f"Prepared {meta['frameCount']} synthetic QA frames in {target}")

if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--evidence", default="artifacts/sprites")
    p.add_argument("--target", default="public/assets/_lab")
    a = p.parse_args()
    prepare(a.evidence, a.target)
