package com.rusbogdan.cleany;

import java.util.Locale;

/** Fallback for native UI before the game's language script is available. */
final class NativeLanguage {
    private NativeLanguage() {}

    static boolean romanian(String[] tags) {
        for (String tag : tags) {
            String language = Locale.forLanguageTag(tag).getLanguage();
            if ("ro".equals(language)) return true;
            if ("en".equals(language)) return false;
        }
        return false;
    }

    static String updatePage(boolean ro) {
        // Render the system choice even without JS. The small ES5 script can
        // then apply a saved override without loading the incompatible game.
        return "<!doctype html><html lang='" + (ro ? "ro" : "en") + "'>"
            + "<meta name='viewport' content='width=device-width, initial-scale=1'>"
            + "<body style='font:1.2em sans-serif;background:#e2f6ff;padding:1.5em'>"
            + "<h1>Cleany</h1><p lang='en' data-language" + (ro ? " hidden" : "") + ">"
            + "Update Android System WebView, then reopen Cleany.</p>"
            + "<p lang='ro' data-language" + (ro ? "" : " hidden") + ">"
            + "Actualizează Android System WebView, apoi redeschide Cleany.</p>"
            + "<script src='locale.js'></script></body></html>";
    }
}
