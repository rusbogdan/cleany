"""Publisher preflight. No network upload, key generation for release or console mutations."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import plistlib
import re
import shutil
import subprocess
import sys
import xml.etree.ElementTree as ET
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
os.chdir(ROOT)
meta = json.loads(Path("package.json").read_text(encoding="utf8"))
game, version = meta["name"], meta["version"]
name = game.title()
app = "com.rusbogdan." + game
out = Path("out")
mobile = out / "mobile"
project = Path(f"ios/{name}.xcodeproj")
android = Path("android/build.py")
ns = "{http://schemas.android.com/apk/res/android}"
code = ET.parse("android/AndroidManifest.xml").getroot().get(ns+"versionCode")
unsigned = out / f"{game}-play-unsigned.aab"
apk = out / f"{game}-preview.apk"
label = f"{game}-{version}-{code}"
dist = out / label


def require(value, message):
    if not value:
        raise SystemExit(message)


def run(*args, capture=False):
    return subprocess.run(args, check=True, stdout=subprocess.PIPE if capture else None).stdout


def digest(file):
    return hashlib.sha256(file.read_bytes()).hexdigest()


def sources():
    info = plistlib.loads(Path("ios/Info.plist").read_bytes())
    require(info["CFBundleVersion"] == "$(CURRENT_PROJECT_VERSION)", "Wrong Info.plist")
    privacy = plistlib.loads(Path("ios/PrivacyInfo.xcprivacy").read_bytes())
    require(not any(privacy.values()), "Reassess privacy disclosure")
    ET.parse(project / f"xcshareddata/xcschemes/{name}.xcscheme")
    settings = (project / "project.pbxproj").read_text()
    for field in (f"MARKETING_VERSION = {version};", f"CURRENT_PROJECT_VERSION = {code};",
                  'TARGETED_DEVICE_FAMILY = "1,2";'):
        require(settings.count(field) == 2, field)
    for suffix in ["", ".preview"]:
        require(f"PRODUCT_BUNDLE_IDENTIFIER = {app}{suffix};" in settings, "Unexpected bundle ID")
    manifest(ET.parse("android/AndroidManifest.xml").getroot(), source=True)
    require(json.loads(Path("package-lock.json").read_text())["version"] == version, "Refresh npm lock")
    require(game == "cleany" and code.isdigit() and int(code) > 0, "Wrong game or code")
    print(label, app, flush=True)


def manifest(xml, source=False):
    expected = app
    require(xml.get("package") == expected and xml.get(ns+"versionCode") == code
            and xml.get(ns+"versionName") == version, "Package/version mismatch")
    sdk = xml.find("uses-sdk")
    require(sdk.get(ns+"minSdkVersion") == "21" and sdk.get(ns+"targetSdkVersion") == "36", "SDK mismatch")
    if not source:
        require(not any(node.tag.startswith("uses-permission") for node in xml), "Unexpected permission")
        require(xml.find("application").get(ns+"debuggable", "false") == "false", "Debug build")


def stage():
    out.mkdir(exist_ok=True)
    if mobile.exists():
        shutil.rmtree(mobile)
    shutil.copytree("web", mobile)
    require(len(list(mobile.rglob("*.webp"))) == 349, "Missing artwork")


def bundle(file):
    tool = ["java", "-jar", os.environ["BUNDLETOOL_JAR"]]
    run(*tool, "validate", f"--bundle={file}", capture=True)
    xml = run(*tool, "dump", "manifest", f"--bundle={file}", capture=True)
    manifest(ET.fromstring(xml))
    (out / (file.stem + ".xml")).write_bytes(xml)
    assets = {f.relative_to(mobile).as_posix():f for f in mobile.rglob("*") if f.is_file()}
    require("index.html" in assets and "locale.js" in assets and "world.js" in assets, "Missing game")
    with ZipFile(file) as z:
        prefix = "base/assets/web/"
        require({s[len(prefix):] for s in z.namelist() if s.startswith(prefix)} == assets.keys(), "Asset list")
        for key, path in assets.items():
            require(z.read(prefix+key) == path.read_bytes(), key)
        require(z.testzip() is None and "base/dex/classes.dex" in z.namelist(), "Broken AAB")
        if file == unsigned:
            require(not any(s.startswith("META-INF/") and s.endswith(".SF") for s in z.namelist()), "Signed input")


def preview_check():
    sdk = Path(os.getenv("ANDROID_SDK_ROOT") or os.getenv("ANDROID_HOME") or ".")
    bt = Path(os.getenv("ANDROID_BUILD_TOOLS", sdk / "build-tools/36.0.0"))
    run("java", "-jar", bt/"lib/apksigner.jar", "verify", "--verbose", apk)
    dump = run(bt/("aapt2.exe" if os.name == "nt" else "aapt2"), "dump", "badging", apk, capture=True)
    for value in [f"name='{app}.preview'", f"versionCode='{code}'", f"versionName='{version}'",
                  "minSdkVersion:'21'", "targetSdkVersion:'36'"]:
        require(value.encode() in dump, "Preview APK mismatch " + value)
    require(b"uses-permission:" not in dump, "Preview permissions")
    (out/"preview-badging.txt").write_bytes(dump)
    with ZipFile(apk) as z:
        for path in mobile.rglob("*"):
            if path.is_file():
                require(z.read("assets/web/"+path.relative_to(mobile).as_posix()) == path.read_bytes(), str(path))


def package():
    for preview in [False, True]:
        run(sys.executable, android, *(["--preview"] if preview else []))
    bundle(unsigned)
    preview_check()
    dist.mkdir(exist_ok=True)
    for file in [unsigned, apk]:
        shutil.copyfile(file, dist / file.name)
    hashes = "".join(f"{digest(dist/f.name)}  {f.name}\n" for f in [unsigned, apk])
    (dist / "SHA256SUMS").write_text(hashes, encoding="ascii")
    print(hashes)
    with ZipFile(out / (label + "-android.zip"), "w") as kit:
        for file in [unsigned, apk, Path("SHA256SUMS")]:
            kit.write(dist / file.name, file.name)


def sign(args):
    require(args.keystore and args.alias and args.fingerprint, "Supply --keystore --alias --fingerprint")
    key = Path(args.keystore).resolve(strict=True)
    require(ROOT not in key.parents and not args.alias.startswith("-"), "Use an external upload identity")
    expected = args.fingerprint.replace(":", "").lower()
    require(re.fullmatch("[a-f0-9]{64}", expected), "Expected Play upload certificate SHA-256")
    bundle(unsigned)
    require(digest(unsigned) == digest(dist / unsigned.name) and
            f"{digest(unsigned)}  {unsigned.name}" in (dist / "SHA256SUMS").read_text(),
            "Rebuild the candidate")
    cert = run("keytool", "-exportcert", "-keystore", key, "-alias", args.alias, capture=True)
    require(hashlib.sha256(cert).hexdigest() == expected, "Wrong upload identity")
    target = dist / (label + "-upload.aab")
    require(not target.exists(), "Existing signed output. Preserve it before continuing.")
    temporary = dist / "pending.aab"
    require(not temporary.exists(), "Review previous pending output first")
    run("jarsigner", "-keystore", key, "-signedjar", temporary, unsigned, args.alias)
    run("jarsigner", "-verify", "-strict", "-keystore", key, temporary, args.alias)
    bundle(temporary)
    temporary.rename(target)
    print(digest(target), target)


def verify_ios_app(built, archive):
    info = plistlib.loads((built/"Info.plist").read_bytes())
    require(info["CFBundleIdentifier"] == app + ("" if archive else ".preview") and
            info["CFBundleShortVersionString"] == version and info["CFBundleVersion"] == code, "Built identity")
    require((built/"PrivacyInfo.xcprivacy").is_file(), "Privacy manifest absent")
    require((mobile / "index.html").is_file(), "Staged game absent")
    for f in mobile.rglob("*"):
        if f.is_file():
            packaged = built / "mobile" / f.relative_to(mobile)
            require(packaged.is_file(), f"Missing bundled asset: {packaged}")
            require(digest(f) == digest(packaged), f"Bundled asset differs: {packaged}")


def ios(archive):
    require(sys.platform == "darwin", "Requires macOS and Xcode 26+")
    for command in [["xcodebuild", "-version"], ["xcrun", "--sdk", "iphoneos", "--show-sdk-version"]]:
        require(int(re.search(rb"\d+", run(*command, capture=True))[0]) >= 26, "Upgrade Xcode and SDK")
    if archive:
        path = out / (label+".xcarchive")
        require(not path.exists(), "Preserve the existing archive first")
        exported = out / (label+"-export")
        require(not exported.exists(), "Preserve previous exports first")
    stage()
    for file in ["ios/Info.plist", "ios/PrivacyInfo.xcprivacy", *Path("ios").glob("*.lproj/*.strings")]:
        run("plutil", "-lint", file)
    cmd = ["xcodebuild", "-project", project, "-scheme", name, "-derivedDataPath", out/"DerivedData"]
    if archive:
        team = os.environ["DEVELOPMENT_TEAM"]
        require(re.fullmatch("[A-Z0-9]{10}", team), "Select publisher team")
        run(*cmd, "-configuration", "Release", "-destination", "generic/platform=iOS", "-archivePath", path,
            "DEVELOPMENT_TEAM="+team, "archive")
        built = path/"Products/Applications"/(name+".app")
        run("codesign", "--verify", "--strict", "--verbose=2", built)
    else:
        run(*cmd, "-configuration", "Debug", "-destination", "generic/platform=iOS Simulator",
            "CODE_SIGNING_ALLOWED=NO", "build")
        built = out/"DerivedData/Build/Products/Debug-iphonesimulator"/(name+".app")
    verify_ios_app(built, archive)
    print(built)
    if archive:
        # Export locally. Only the operator can choose to send it through Organizer.
        options = out / "ExportOptions.plist"
        options.write_bytes(plistlib.dumps({"method": "app-store-connect", "destination": "export",
            "teamID": team, "signingStyle": "automatic", "manageAppVersionAndBuildNumber": False}))
        run("xcodebuild", "-exportArchive", "-archivePath", path, "-exportOptionsPlist", options,
            "-exportPath", exported)
        ipa, = exported.glob("*.ipa")
        print(digest(ipa), ipa)


def review_media():
    """Package verified browser captures separately from native release binaries."""
    run("node", "scripts/check-media.cjs", "--all")
    locales = json.loads(Path("store/listings.json").read_text(encoding="utf8"))
    for platform, profiles in [("play", ["phone", "tablet7", "tablet10"]), ("apple", ["iphone", "ipad"])]:
        path = out / f"{label}-{platform}-review.zip"
        files = [Path("store/listings.json"), *sorted(Path("store/media").glob("*.png")),
                 Path(f"ios/Assets.xcassets/AppIcon.appiconset/{name}.png")]
        with ZipFile(path, "w") as archive:
            archive.writestr("README.txt", "Browser previews only. Review translations and verify on native devices before submission. See publication.md in the repository.")
            for locale in locales:
                for profile in profiles:
                    for n in range(1, 9):
                        src = out / "world-previews" / locale / profile / f"{n:02}.jpg"
                        files.append(src)
                        if locale in ("en-US", "ro-RO") or (profile == "phone" and n == 1):
                            dest = Path("store/browser-previews") / locale / profile / src.name
                            dest.parent.mkdir(parents=True, exist_ok=True)
                            shutil.copyfile(src, dest)
            for item in files:
                archive.write(item, item.relative_to(out) if out in item.parents else item)
            archive.writestr("SHA256SUMS", "".join(
                f"{digest(item)}  {(item.relative_to(out) if out in item.parents else item).as_posix()}\n"
                for item in files))
        print(digest(path), path)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("action", choices=["preflight","android","verify","sign","simulator","archive","screens","media"])
    for flag in ["keystore","alias","fingerprint"]:
        parser.add_argument("--"+flag)
    args = parser.parse_args()
    sources()
    if args.action in ["simulator","archive"]:
        ios(args.action == "archive")
    elif args.action == "screens":
        stage()
        run("node", "scripts/screenshots.cjs")
        review_media()
    elif args.action == "media":
        review_media()
    else:
        run("node", "scripts/check-media.cjs")
        if args.action == "android":
            stage()
            package()
        elif args.action == "verify":
            bundle(unsigned)
            preview_check()
            for file in [unsigned, apk]:
                require(digest(file) == digest(dist/file.name), "Changed package")
                require(f"{digest(file)}  {file.name}" in (dist/"SHA256SUMS").read_text(), "Checksum mismatch")
        elif args.action == "sign":
            sign(args)
