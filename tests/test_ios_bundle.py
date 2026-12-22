"""Exercise the simulator and archive file checks without invoking Apple tools."""
import plistlib
import shutil
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from scripts import publish


class BundleTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        root = Path(temp.name)
        self.staged = root / "out/mobile"
        self.built = root / (publish.name + ".app")
        self.relative = Path("art/book/scene.webp")
        self.asset = self.built / "mobile" / self.relative
        (self.staged / self.relative).parent.mkdir(parents=True)
        (self.staged / self.relative).write_bytes(b"image")
        (self.staged / "index.html").write_bytes(b"game")
        shutil.copytree(self.staged, self.built / "mobile")
        self.privacy = self.built / "PrivacyInfo.xcprivacy"
        self.privacy.write_bytes(plistlib.dumps({}))
        self.info = {"CFBundleIdentifier": publish.app,
                     "CFBundleShortVersionString": publish.version,
                     "CFBundleVersion": publish.code}

    def verify(self, archive=True):
        (self.built / "Info.plist").write_bytes(plistlib.dumps(self.info))
        with patch.object(publish, "mobile", self.staged):
            publish.verify_ios_app(self.built, archive)

    def test_nested_assets(self):
        self.verify()

    def test_simulator_identity(self):
        self.info["CFBundleIdentifier"] += ".preview"
        self.verify(archive=False)
        with self.assertRaisesRegex(SystemExit, "Built identity"):
            self.verify()

    def test_wrong_versions(self):
        for field in ("CFBundleVersion", "CFBundleShortVersionString"):
            with self.subTest(field=field), patch.dict(self.info, {field: "999"}):
                with self.assertRaisesRegex(SystemExit, "Built identity"):
                    self.verify()

    def test_missing_privacy_manifest(self):
        self.privacy.unlink()
        with self.assertRaisesRegex(SystemExit, "Privacy manifest absent"):
            self.verify()

    def test_changed_bytes(self):
        self.asset.write_bytes(b"other")
        with self.assertRaisesRegex(SystemExit, "Bundled asset differs"):
            self.verify()

    def test_missing_asset(self):
        self.asset.unlink()
        with self.assertRaisesRegex(SystemExit, "Missing bundled asset"):
            self.verify()

    def test_wrong_folder(self):
        (self.built / "out").mkdir()
        (self.built / "mobile").rename(self.built / "out/mobile")
        with self.assertRaisesRegex(SystemExit, "Missing bundled asset"):
            self.verify()

    def test_existing_outputs_stop_before_staging(self):
        out = self.staged.parent
        for suffix in (".xcarchive", "-export"):
            with self.subTest(suffix=suffix), patch.object(publish, "out", out), \
                    patch.object(publish.sys, "platform", "darwin"), \
                    patch.object(publish, "run", return_value=b"26.0"), \
                    patch.object(publish, "stage") as stage:
                existing = out / (publish.label + suffix)
                existing.mkdir()
                with self.assertRaisesRegex(SystemExit, "Preserve"):
                    publish.ios(archive=True)
                stage.assert_not_called()
                existing.rmdir()
