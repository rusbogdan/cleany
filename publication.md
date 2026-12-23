# Cleany publication

Candidate 0.3.0 (build 5) for Android and iOS. Production application ID and proposed Apple bundle ID **com.rusbogdan.cleany**. Both test shells append **.preview**. The iOS deployment floor is 16.0 on iPhone and iPad. Android installs from API 21 with WebView 88 or newer and targets API 36. No optional Apple entitlements are needed. Xcode supplies the ordinary signing entitlements.

This guide supersedes older download and release notes. The checked-in store images are Chromium browser previews. There is no evidence of a native Apple build, store signature, submission or approval for this candidate.

## 1. Freeze and preflight

Publisher check before signing — confirm control of both identifiers, the actual publisher entity, store records and **all** previously uploaded numbers, including drafts and test tracks. These are proposed increments. If taken, increment both platforms before testing again. Update AndroidManifest.xml under android, both target configurations in ios/Cleany.xcodeproj/project.pbxproj, package.json and package-lock.json together. Preserve package names, application origins and storage keys. Record the Git SHA with each private handoff.

From a clean checkout use Python 3.10+, Node 24, npm and JDK 21. Install Android SDK platform 36, Build Tools 36.0.0 and [bundletool 1.18.2](https://github.com/google/bundletool/releases/tag/1.18.2). Install Playwright system dependencies where needed. Downloads are development prerequisites. The games run offline.

```sh
git rev-parse HEAD
npm ci
npx playwright install chromium webkit
python3 scripts/publish.py preflight
npm test
npm run test:world
npm run test:layout
javac -encoding UTF-8 -d out/java android/src/NativeLanguage.java tests/NativeLanguageTest.java
java -cp out/java com.rusbogdan.cleany.NativeLanguageTest
```

On Windows replace `python3` with `py -3`. Use a trusted local terminal. Set absolute paths for your installation.

```sh
export ANDROID_SDK_ROOT="$HOME/Android/Sdk"
export BUNDLETOOL_JAR="$HOME/tools/bundletool-all-1.18.2.jar"
```

```powershell
$env:ANDROID_SDK_ROOT = "$env:LOCALAPPDATA\Android\Sdk"
$env:BUNDLETOOL_JAR = "$HOME\tools\bundletool-all-1.18.2.jar"
```

## 2. Android packaging and tests

```sh
python3 scripts/publish.py android
python3 scripts/publish.py verify
npm run export
node tests/campaign.cjs --export
node tests/campaign.cjs --webkit
adb install -r out/cleany-preview.apk
```

The build refreshes generated `out/mobile`, compiles Java and DEX, validates both bundle variants and checks the release manifest, asset bytes, APK identity, test signature and SDK levels. Inspect `out/cleany-play-unsigned.xml` and `out/preview-badging.txt`. No requested permissions are expected. The release AAB contains no native libraries. The preview key in ignored `out/android-test.jks` is disposable and for local tests only. Keep it locally to update your own preview. A different preview certificate prevents in-place upgrades. Use a separate test device or profile to preserve old progress.

`out/cleany-0.3.0-5-android.zip` contains the same three files as `out/cleany-0.3.0-5/`. Verify SHA256SUMS with `sha256sum -c SHA256SUMS` in that directory, `shasum -a 256 -c SHA256SUMS` on macOS or compare `Get-FileHash *.aab,*.apk` in PowerShell. Hashes are per build. Test keys and browser encoders can change the bytes. Preserve the approved output before rebuilding.

```text
bbf8fa4b754797fc4f518badfc686e40420827584d1116b813ff49c27bbb0edd  cleany-play-unsigned.aab
657ef97cebc921757361817f4c7c51687466552f6d3595b6f75aed177ed97039  cleany-preview.apk
```

### Publisher signing and Play tests

1. In Play Console, select the existing record or create the game under the authorized account. Verify the package, developer verification association and Play App Signing setup under App integrity. Confirm the **upload** certificate SHA-256 separately from the app signing certificate. Confirm the approved identity and backup with the publisher. If unavailable, stop for the official recovery or first-time setup process. Never reuse a debug key or generate a substitute.
2. On the authorized machine use the approved external keystore. Replace the path, alias and fingerprint. The commands prompt locally for passwords. Do not paste credentials into chat, source, command arguments or logs.

```sh
python3 scripts/publish.py sign --keystore "/private/upload.p12" --alias APPROVED_ALIAS --fingerprint "PLAY_UPLOAD_CERT_SHA256"
```

The script compares the public certificate before signing, verifies the signature with jarsigner, revalidates the bundle and prints the SHA-256 of `out/cleany-0.3.0-5/cleany-0.3.0-5-upload.aab`. Keep it private. A failure leaves any pending file for inspection. No script submits a build.


3. After owner approval create an internal testing release, upload only the verified signed AAB, check the processing report, install from Play with authorized testers and review pre-launch findings. Resolve signing, permission or compatibility changes. Promote the tested build without reusing an uploaded code for a rebuild. For [new personal accounts](https://support.google.com/googleplay/android-developer/answer/14151465) created after November 13, 2023, complete the required closed test with at least 12 testers opted in continuously for 14 days and apply for production access. Check account-specific requirements directly.

## 3. iPhone and iPad on macOS

Use [Xcode 26 or newer with iOS/iPadOS SDK 26 or newer](https://developer.apple.com/support/upcoming-requirements/). Install an iPhone and an iPad runtime. The simulator command restages offline resources, checks the SDK, lints plists, builds Debug without a signing identity and verifies the embedded files and IDs.

```sh
python3 scripts/publish.py simulator
xcrun simctl list devices available
# Boot a chosen simulator in Xcode. Repeat on the other device class.
xcrun simctl install booted out/DerivedData/Build/Products/Debug-iphonesimulator/Cleany.app
xcrun simctl launch booted com.rusbogdan.cleany.preview
```

Only the publisher can confirm Developer Program membership, agreements and legal contacts, register the explicit App ID, create or match the App Store Connect record and SKU, and approve the distribution identity. Use the approved team, local signing assets and provisioning profiles in Xcode. Run real devices from the shared Cleany scheme. The following command requires a configured team and signing access.

```sh
export DEVELOPMENT_TEAM="TEAM_ID_FROM_APPLE"
python3 scripts/publish.py archive && open out/cleany-0.3.0-5.xcarchive
```

**If any build, verification or export step fails, stop.** An archive folder alone proves nothing about validity. Do not upload it or continue in Organizer. Keep the log, archive, any partial export and matching `out/mobile` together in the original checkout. Compare the reported file under `Products/Applications/Cleany.app/mobile/` inside the archive with the same relative path under `out/mobile/`. Correct the cause, then use a fresh checkout of the reviewed revision with an empty output directory. Repeat dependency setup, simulator verification and the archive command there. The script refuses existing archive and export paths before restaging. Proceed only after a successful exit and a printed IPA hash.

Run `python3 -m unittest discover -s tests -p test_ios_bundle.py` on any platform to exercise the verifier with temporary app folders. This does not run Xcode.

The Release archive is checked with codesign and its bundled assets are compared against staging. Local export writes `out/cleany-0.3.0-5-export/` and prints the IPA hash. Preserve the archive and symbols. If export fails, inspect the archive and provisioning in Organizer. Review the privacy report and entitlements there, then use **Validate App**. Local verification cannot establish App Store acceptance. With separate approval choose Distribute App → App Store Connect, keep the tested number, complete export compliance, wait for processing, invite internal TestFlight users and test the exact build. External beta testing may require review.

## 4. Devices, languages and listing

Fresh installs scan device preferences in order and fall back to English. Test French before Romanian, an unsupported language before Romanian, and an unsupported-only list. Test RTL navigation in Arabic, Persian and Urdu. Check Indic shaping, Thai marks and CJK glyphs with the actual system fonts. Change language, background, force quit, restart, return to System and change OS language. Check Ă Â Î Ș Ț and lowercase forms, symbol fallback, accessibility labels with VoiceOver and TalkBack, smallest screen and tablet windows, cutouts, rotation, sound interruptions, offline cold start, long sessions, memory, saves and upgrades from an older signed build. Record device, OS and pass/fail for each. Do not claim screen-reader support solely from labels.

Tap the gear and select a language or System from the list. The old cleany-v1 save never distinguished manual choices from device defaults. On first migration preserve its displayed numeric lang as an explicit choice. A separate cleany:language value including system now survives restart. Exercise a legacy save with earned stars, marks, selected tool, sound, music and last room intact. Test all four tool stages, hints, reopening a completed job and restoring an unfinished one. Read Privacy from Settings while offline. Cleany uses no camera, gallery, picker or media permissions.

The 31 review locales are en-US, ro-RO, ar-SA, bn-BD, da-DK, de-DE, es-ES, fa-IR, fr-FR, hi-IN, id-ID, it-IT, ja-JP, ko-KR, mr-IN, ms-MY, nb-NO, nl-NL, pl-PL, pt-BR, ru-RU, sv-SE, ta-IN, te-IN, th-TH, tl-PH, tr-TR, uk-UA, ur-PK, vi-VN, zh-CN.

The new translations are machine-assisted drafts. Obtain fluent review of the game, native prompts, in-game privacy information, screenshots and listing copy before release. Check that privacy wording matches the approved policy. The public support and privacy sources remain bilingual. Confirm hosting and local legal requirements separately. Check each console's supported languages before assigning copy. Map Filipino to fil where required, Norwegian to Bokmål, Portuguese to Brazil and Chinese to Simplified. Region variants share language content in the game. Do not assign unsupported text to an unrelated store language. See [Apple localization options](https://developer.apple.com/help/app-store-connect/reference/app-information/app-store-localizations/) and [Google Play translation guidance](https://support.google.com/googleplay/android-developer/answer/9844778).

Maintain the English and Romanian source pairs and keep catalogue IDs fixed. Use the English phrase as the key in `web/world.js` for the other 29 languages. Update `NativeLanguage.java`, the Xcode localization references and `ios/*.lproj/InfoPlist.strings` with language changes. Run `npm run test:world` and the Java checks above, then `node tests/world.cjs out/mobile/index.html` after packaging. The tests check phrase coverage and selection behavior. They cannot establish linguistic accuracy.

Use `store/listings.json` for the console fields. Use short and full on Play, subtitle, full and keywords on Apple, review for reviewer instructions, and release-notes for Play or Apple updates. Apple may omit What's New for a first release. Supply a real private reviewer contact and current legal copyright. Recheck rights to every illustration, music track, name and font including Nunito under web/OFL.txt.

- Use `store/media/icon-512.png` and `store/media/feature-1024x500.png` for Play and the opaque 1024 AppIcon in the Xcode asset catalog for Apple. Brand graphics contain only the shared brand or artwork.
- `python3 scripts/publish.py screens` rebuilds all 1,240 browser previews in `out/world-previews/`. Run this separately from packaging because both refresh staging. Use `python3 scripts/publish.py media` to recheck and package existing captures. Both commands refresh the tracked sample in `store/browser-previews/` (80 English and Romanian captures plus one phone sample per additional language) and write `out/cleany-0.3.0-5-play-review.zip` and `out/cleany-0.3.0-5-apple-review.zip` with listings, icons, graphics and SHA256SUMS. Preserve earlier reviews before regenerating. Each language has eight gameplay scenes per profile. Phone and 7-inch tablet are 1920×1080, 10-inch tablet 2560×1440, iPhone 6.9-inch 2868×1320 and iPad 13-inch 2752×2064. The capture script opens eight real rooms and objects through the library and swipes the actual tools at different cleaning stages.
- Before submission recapture actual localized builds. On a booted simulator use `xcrun simctl io booted screenshot out/scene.png`. On Android use `adb shell screencap -p /sdcard/scene.png` then `adb pull /sdcard/scene.png out/scene.png`. Check orientation, safe areas, legibility, no alpha and no private photos or notifications. [Apple screenshot sizes](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/) allow 1–10 per set. [Google assets](https://support.google.com/googleplay/android-developer/answer/9866151) allow up to eight per device type. Use at least two overall and four or more for each supported phone and tablet group. Recheck any additional required slots.

## 5. Publisher declarations and release

1. Review the bilingual [privacy source](store/privacy.html) and [support source](store/support.html) with TIMEL.ES SRL, office@timel.es. Publish the approved HTML to a stable, public, non-geoblocked HTTPS host and open both pages and links signed out on mobile. Proposed URLs are `https://rusbogdan.github.io/cleany/privacy.html` and `https://rusbogdan.github.io/cleany/support.html`. Check hosting and ownership first. A feature branch does not deploy pages. Use the confirmed URLs in both records. Supply the real support email. Keep outbound links away from child gameplay.
2. Confirm all account agreements, entity and trader information directly. Earlier Google verification reports do not establish current dashboard status or [Apple EU trader verification](https://developer.apple.com/help/app-store-connect/manage-compliance-information/manage-european-union-digital-services-act-trader-requirements/). Select authorized territories, price and tax setup, meet local game licensing and ratings rules or exclude unapproved regions. Review encryption/export compliance, rights and accessibility claims against the actual binaries.
3. Proposed category Games / Casual. The playful art and simple controls may appeal to children. Low content risk is a working assessment only. Complete Apple's current age questionnaire and Google's IARC, target age, app access, ads, government, health and other applicable forms. No sign-in, ads, purchases, chat, gambling or user sharing are expected. Select audiences honestly. For any included child audience apply [Play Families](https://support.google.com/googleplay/android-developer/answer/9893335). Assess COPPA, GDPR and local child privacy duties. If choosing Apple Kids, select the appropriate age band and review parental gates for external actions and restrictions on third-party analytics, ads and data under [Apple guidelines 1.3 and 5.1](https://developer.apple.com/app-store/review/guidelines/). Resolve any need for a gate before submission. Do not market as Kids without approval.
4. Complete [Play Data safety and privacy](https://support.google.com/googleplay/android-developer/answer/10144311) and [Apple App Privacy](https://developer.apple.com/app-store/app-privacy-details/) after auditing the final archive and any support handling. Expected game behavior is on-device processing, no data sent to the publisher, no sharing, tracking, analytics, third-party SDKs or ad ID. Local progress and preferences clear with app storage or removal. Check OS backups and review required-reason APIs again if dependencies change. Do not certify from this draft alone.
5. Recheck [Play target API policy](https://support.google.com/googleplay/android-developer/answer/11926878) and Apple requirements at upload. Compare metadata and screenshots with the exact build. Owner reviews tester feedback and approves [Apple submission](https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/submit-an-app/) and Play production changes separately. Choose manual release or managed publishing where available. Confirm countries before rollout, monitor crashes and support, pause if necessary and use fresh numbers for fixes. No agreements, enrollment, upload, review submission or rollout is automated.


## Candidate verification record

Linux, Node 24, JDK 21, Android platform 36, Build Tools 36.0.0, bundletool 1.18.2. The Chromium runs used a standalone headless executable because the Playwright browser CDN was inaccessible. To reproduce the Chromium subset only, export CHROMIUM_ONLY=1 for npm test and test:layout. Leave it unset for the normal full matrix. Run the additional WebKit campaign separately when WebKit is installed.

- Android build and verify passed with no requested permissions. The test signature verified under APK schemes v1, v2 and v3. Both variants matched the staged game files. Java checked 31 native language choices and four fallback cases. Eight simulated bundle filesystem cases passed.
- Chromium layout passed three cases at 67 DPR 1 and six DPR 3 viewports each, 219 case/viewport combinations. The source and staged Chromium tests exercised 31 language choices, reloads, direction and System resets. Media validation covers 1,240 JPEGs, three PNGs, 31 listings and two bilingual source pages.
- Chromium passed six persistent locale launches, including migration, both starter jobs, 122 job completions and saved stars on both source and single-file export, and 48 distinct tool sounds. The offline pack contains 349 WebP files.
- Static checks parsed the Xcode project, scheme and plists. Linux did not run Swift, Xcode, simulator, Apple validation or export. WebKit, native Android runtime, real device upgrades, production signing, portal records, live policy URLs, tester access and store review remain unverified. The proposed numbers and compliance responses need publisher confirmation.
