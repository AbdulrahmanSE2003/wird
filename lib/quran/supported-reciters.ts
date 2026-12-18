/**
 * Initial MVP supported chapter reciters (5).
 * We match by reciter person/name hints from /resources/chapter_reciters, prefer Murattal.
 * chapter_reciter_id is resolved at sync time (do not hardcode unverified IDs).
 */
export type SupportedReciterDef = {
  key: string;
  rank: number;
  nameArabic: string;
  nameEnglish: string;
  nameHints: string[]; // lowercase hints matched against catalog name/translated_name
  preferMurattal: boolean;
};

export const SUPPORTED_RECITERS: SupportedReciterDef[] = [
  {
    key: "abdulbaset",
    rank: 1,
    nameArabic: "عبدالباسط عبدالصمد",
    nameEnglish: "Abdulbaset AbdulSamad",
    nameHints: ["abdulbaset", "abdul basit", "abdulbasit", "عبدالباسط"],
    preferMurattal: true,
  },
  {
    key: "abdullah-ali-jabir",
    rank: 2,
    nameArabic: "عبدالله علي جابر",
    nameEnglish: "Abdullah Ali Jabir",
    nameHints: ["abdullah ali jabir", "ali jabir", "عبدالله علي جابر", "عبد الله علي جابر"],
    preferMurattal: true,
  },
  {
    key: "minshawi",
    rank: 3,
    nameArabic: "محمد صديق المنشاوي",
    nameEnglish: "Mohamed Siddiq al-Minshawi",
    nameHints: ["minshawi", "minshawy", "menshawi", "المنشاوي"],
    preferMurattal: true,
  },
  {
    key: "husary",
    rank: 4,
    nameArabic: "محمود خليل الحصري",
    nameEnglish: "Mahmoud Khalil Al-Husary",
    nameHints: ["husary", "husairy", "hussary", "الحصري"],
    preferMurattal: true,
  },
  {
    key: "yasser-ad-dussary",
    rank: 5,
    nameArabic: "ياسر الدوسري",
    nameEnglish: "Yasser Ad Dussary",
    nameHints: ["dussary", "dosari", "aldossari", "yasser", "ياسر الدوسري", "الدوسري"],
    preferMurattal: true,
  },
];
