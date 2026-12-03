import json
import tempfile
import unittest
from pathlib import Path
from PIL import Image, ImageDraw
from tools.sprites import reference, normalize, register
from tools.validate_assets import validate
from tools.demo_sprites import demo
from tools.prepare_lab import prepare

class PipelineTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = Path(self.tmp.name)
        self.src = self.root / "source.png"
        im = Image.new("RGBA", (32,16))
        d = ImageDraw.Draw(im)
        d.rectangle((5,5,10,13), fill=(255,0,0,255))
        d.rectangle((18,2,29,13), fill=(0,255,0,255))
        im.save(self.src)

    def tearDown(self):
        self.tmp.cleanup()

    def test_reference_layout(self):
        seed = Image.new("RGBA",(4,6),(255,0,0,255))
        seed.save(self.root / "seed.png")
        layout = reference(self.root/"seed.png",self.root/"ref.png",3,2,16,16)
        self.assertEqual(len(layout["slots"]),3)
        with Image.open(self.root/"ref.png") as im:
            self.assertEqual(im.size,(32,32))
            self.assertEqual(im.getchannel("A").getbbox(),(6,10,10,16))

    def test_shared_scale_and_alignment(self):
        out = self.root / "out"
        meta = normalize(self.src,out,2,2,16,16,16,16)
        self.assertEqual(meta["sourceScale"],1)
        with Image.open(out/"atlas.png") as atlas:
            self.assertEqual(atlas.size,(32,16))
            a = atlas.crop((0,0,16,16)).getchannel("A").getbbox()
            b = atlas.crop((16,0,32,16)).getchannel("A").getbbox()
            self.assertEqual(a[3],b[3])
            self.assertEqual(a[2]-a[0],6)
            self.assertEqual(b[2]-b[0],12)
        self.assertTrue((out/"preview.gif").exists())

    def test_downscale_and_lock(self):
        out = self.root/"out"
        seed = Image.new("RGBA",(8,8),(1,2,3,255))
        seed.save(self.root/"seed.png")
        meta = normalize(self.src,out,2,2,16,16,8,8,lock_seed=self.root/"seed.png",
                         durations=[100,200])
        self.assertLess(meta["sourceScale"],1)
        self.assertEqual(meta["durationsMs"],[100,200])
        with Image.open(out/"frames/frame-000.png") as frame:
            self.assertEqual(frame.tobytes(),seed.tobytes())

    def test_reject_invalid(self):
        with self.assertRaises(ValueError):
            normalize(self.src,self.root/"bad",2,2,15,16,16,16)
        with self.assertRaises(ValueError):
            normalize(self.src,self.root/"bad",2,2,16,16,16,16,durations=[100])
        empty = self.root/"empty.png"
        Image.new("RGBA",(32,16)).save(empty)
        with self.assertRaises(ValueError):
            normalize(empty,self.root/"bad",2,2,16,16,16,16)

    def test_register_and_validate(self):
        manifest = self.root/"manifest.json"
        manifest.write_text(json.dumps(dict(schemaVersion=1,characters=[],environment=[],ui=[],fx=[],audio=[])))
        out = self.root/"characters/test"
        normalize(self.src,out,2,2,16,16,16,16,origin="fixture",license_name="original")
        register(manifest,out,"test-walk","characters")
        self.assertEqual(validate(json.loads(manifest.read_text()),self.root),1)
        (out/"atlas.png").write_bytes(b"not an image")
        with self.assertRaises((ValueError,OSError)):
            validate(json.loads(manifest.read_text()),self.root)

    def test_demo(self):
        meta = demo(self.root/"demo")
        self.assertEqual(meta["frameCount"],6)
        self.assertEqual(meta["pivot"],[32,53])

    def test_prepared_lab_catalog(self):
        asset_root = self.root / "assets"
        target = asset_root / "_lab"
        prepare(self.root / "evidence", target)
        catalog = json.loads((target / "manifest.json").read_text(encoding="utf-8"))
        self.assertEqual(validate(catalog, asset_root), 1)
        entry = catalog["characters"][0]
        self.assertEqual(entry["key"], "qa-walk")
        self.assertEqual(entry["frameCount"], 6)
        self.assertTrue((target / "atlas.png").is_file())
        self.assertFalse((asset_root / "manifest.json").exists())

if __name__ == "__main__":
    unittest.main()
