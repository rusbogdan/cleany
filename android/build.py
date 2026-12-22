"""Build the unsigned Google Play bundle or a separately installable phone preview."""
import argparse
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
from zipfile import ZipFile, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "out"
ASSETS = ROOT / "web"
SDK = Path(os.getenv("ANDROID_SDK_ROOT") or os.getenv("ANDROID_HOME") or ".")
BT = Path(os.getenv("ANDROID_BUILD_TOOLS", SDK / "build-tools/36.0.0"))
PLATFORM = Path(os.getenv("ANDROID_PLATFORM_JAR", SDK / "platforms/android-36/android.jar"))
BUNDLE = Path(os.environ["BUNDLETOOL_JAR"]).resolve()
AAPT = BT / ("aapt2.exe" if os.name == "nt" else "aapt2")
ANDROID = ROOT / "android"


def run(*args):
    subprocess.run([str(x) for x in args], check=True)


def preview_apk(stage, candidate):
    # Use only a local debug key. Keep it across previews for in-place test upgrades.
    key = OUT / "android-test.jks"
    if not key.exists():
        run("keytool", "-genkeypair", "-keystore", key, "-storetype", "PKCS12",
            "-alias", "androiddebugkey", "-storepass", "android", "-keypass", "android",
            "-keyalg", "RSA", "-keysize", "2048", "-validity", "10000", "-dname", "CN=Cleany Local Debug")
    archive = stage / "preview.apks"
    run("java", "-jar", BUNDLE, "build-apks", f"--bundle={candidate}", f"--output={archive}",
        "--mode=universal", f"--ks={key}", "--ks-key-alias=androiddebugkey",
        "--ks-pass=pass:android", "--key-pass=pass:android")
    apk = stage / "cleany-preview.apk"
    with ZipFile(archive) as z:
        apk.write_bytes(z.read("universal.apk"))
    run("java", "-jar", BT / "lib/apksigner.jar", "verify", "--verbose", apk)
    return apk


def build(stage, preview):
    classes = stage / "classes"
    dex = stage / "dex"
    classes.mkdir()
    dex.mkdir()
    OUT.mkdir(exist_ok=True)
    if len(list((ASSETS / "art").glob("*.webp"))) != 349:
        raise ValueError("Incomplete artwork pack")
    shutil.copytree(ASSETS, stage / "assets/web")
    xml = (ANDROID / "AndroidManifest.xml").read_text(encoding="utf-8")
    manifest = stage / "AndroidManifest.xml"
    if "uses-permission" in xml:
        raise ValueError("Review new permissions before release")
    sources = ANDROID / "src"
    if preview:
        original = "com.rusbogdan.cleany"
        package = original + ".preview"
        xml = xml.replace(original, package).replace('android:label="Cleany"', 'android:label="Cleany Preview"')
        sources = stage / "src"
        sources.mkdir()
        for src in (ANDROID / "src").rglob("*.java"):
            (sources / src.name).write_text(src.read_text(encoding="utf-8").replace(original, package), encoding="utf-8")
    manifest.write_text(xml, encoding="utf-8")
    run("javac", "-source", "8", "-target", "8", "-encoding", "UTF-8", "-bootclasspath", PLATFORM,
        "-d", classes, *sorted(sources.rglob("*.java")))
    run("java", "-cp", BT / "lib/d8.jar", "com.android.tools.r8.D8", "--release", "--min-api", "21",
        "--lib", PLATFORM, "--output", dex, *sorted(classes.rglob("*.class")))
    run(AAPT, "compile", "--dir", ANDROID / "res", "-o", stage / "res.zip")
    run(AAPT, "link", "-I", PLATFORM, "--manifest", manifest, "--proto-format", "-A", stage / "assets",
        "-R", stage / "res.zip", "-o", stage / "proto.apk")
    base = stage / "base.zip"
    with ZipFile(stage / "proto.apk") as apk, ZipFile(base, "w", ZIP_DEFLATED) as module:
        for name in apk.namelist():
            module.writestr("manifest/" + name if name == manifest.name else name, apk.read(name))
        module.write(dex / "classes.dex", "dex/classes.dex")
    candidate = stage / "cleany-play-unsigned.aab"
    run("java", "-jar", BUNDLE, "build-bundle", f"--modules={base}", f"--output={candidate}")
    run("java", "-jar", BUNDLE, "validate", f"--bundle={candidate}")
    # Inspect the built manifest before handing either variant to a tester.
    import xml.etree.ElementTree as ET
    dump = subprocess.check_output(["java", "-jar", BUNDLE, "dump", "manifest", f"--bundle={candidate}"])
    built = ET.fromstring(dump)
    if built.get("package") != ET.fromstring(xml).get("package") or any(
            child.tag.startswith("uses-permission") for child in built):
        raise ValueError("Unexpected Android identity or permission")
    if preview:
        candidate = preview_apk(stage, candidate)
    target = OUT / candidate.name
    shutil.copyfile(candidate, target)
    print(target)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--preview", action="store_true", help="Build a test APK with its own app ID and progress")
    args = parser.parse_args()
    with tempfile.TemporaryDirectory() as work:
        build(Path(work), args.preview)
