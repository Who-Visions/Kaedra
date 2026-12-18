import os
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "tools"))

try:
    from PIL import Image
    import make_preview
except ImportError:  # Pillow not installed on this box
    Image = None


@unittest.skipIf(Image is None, "Pillow not installed")
class TestPreview(unittest.TestCase):
    def test_small_watermarked_no_exif(self):
        with tempfile.TemporaryDirectory() as d:
            src, dst = os.path.join(d, "a.jpg"), os.path.join(d, "p.jpg")
            exif = Image.Exif()
            exif[0x0110] = "Canon EOS R6"
            Image.new("RGB", (6000, 4000), (40, 90, 140)).save(src, exif=exif)
            make_preview.make_preview(src, dst)
            with Image.open(dst) as p:
                self.assertEqual(max(p.size), 1024)
                self.assertEqual(len(p.getexif()), 0)
                colors = p.getcolors(maxcolors=1 << 20)
                self.assertGreater(len(colors), 1, "watermark drawn")


if __name__ == "__main__":
    unittest.main()
