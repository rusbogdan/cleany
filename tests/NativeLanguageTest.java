package com.rusbogdan.cleany;

public class NativeLanguageTest {
    public static void main(String[] args) {
        String[] codes = "en ro ar bn da de es fa fr hi id it ja ko mr ms nb nl pl pt ru sv ta te th tl tr uk ur vi zh".split(" ");
        for (int i = 0; i < codes.length; ++i) {
            String code = codes[i];
            int choice = NativeLanguage.choose("zz-ZZ", code + "-Latn", "en-US");
            String notice = NativeLanguage.updatePage(choice);
            if (choice != i || !notice.contains("lang='" + code + "' data-language>")
                    || notice.split("data-language>").length != 2)
                throw new AssertionError(code);
        }
        for (String pair : new String[]{"no nb", "in id", "fil tl", "zz en"}) {
            String[] tags = pair.split(" ");
            if (NativeLanguage.choose(tags[0]) != NativeLanguage.choose(tags[1]))
                throw new AssertionError(pair);
        }
        System.out.println("PASS 31 native locales and 4 fallback cases");
    }
}
