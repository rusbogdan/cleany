package com.rusbogdan.cleany;

public class NativeLanguageTest {
    public static void main(String[] args) {
        check(true, "fr-FR", "ro-MD", "en-US");
        check(true, "ro-Latn-RO");
        check(false, "de", "en-GB", "ro");
        check(false, "rom", "it");
        check(false);
        System.out.println("PASS native fallback order, update page");
    }

    private static void check(boolean expected, String... tags) {
        boolean ro = NativeLanguage.romanian(tags);
        String notice = NativeLanguage.updatePage(ro);
        if (ro != expected || !notice.contains(expected
                ? "lang='ro' data-language>Actualizează" : "lang='en' data-language>Update")
                || !notice.contains(expected ? "lang='en' data-language hidden" : "lang='ro' data-language hidden"))
            throw new AssertionError(String.join(",", tags));
    }
}
