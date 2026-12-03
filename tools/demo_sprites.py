"""Generate a synthetic test-only sprite sequence, not production art."""
from pathlib import Path
from PIL import Image, ImageDraw
from tools.sprites import reference, normalize

def demo(out):
    out = Path(out)
    out.mkdir(parents=True, exist_ok=True)
    sw, sh, count = 64, 64, 6
    sheet = Image.new("RGBA", (sw * count, sh))
    for i in range(count):
        frame = Image.new("RGBA", (sw, sh))
        d = ImageDraw.Draw(frame)
        # Geometric mannequin designed solely to expose anchor and timing bugs.
        bob = (0, 1, 2, 0, 1, 2)[i]
        step = (0, 5, 3, 0, -5, -3)[i]
        d.rectangle((27, 12+bob, 35, 20+bob), fill="#e6b77a")
        d.rectangle((25, 21+bob, 37, 38+bob), fill="#566d83")
        d.line((28, 37+bob, 28+step, 53), fill="#8394a5", width=5)
        d.line((34, 37+bob, 34-step, 53), fill="#a3b2bd", width=5)
        d.line((26, 23+bob, 23-step, 36), fill="#a3b2bd", width=4)
        sheet.paste(frame, (i*sw, 0))
        if i == 0:
            frame.save(out / "seed.png")
    sheet.save(out / "source.png")
    reference(out / "seed.png", out / "reference.png", count, count, sw, sh)
    return normalize(out / "source.png", out / "processed", count, count, sw, sh,
                     64, 64, fps=10, name="walk_fixture", anchors=[[32,53]]*count,
                     pivot=(32,53), origin="MyGame synthetic QA fixture",
                     license_name="original test fixture")

if __name__ == "__main__":
    import argparse
    p = argparse.ArgumentParser()
    p.add_argument("--out", type=Path, default=Path("artifacts/sprites"))
    a = p.parse_args()
    demo(a.out)
