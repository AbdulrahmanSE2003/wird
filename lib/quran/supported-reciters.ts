/**
 * Supported chapter reciters.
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
  {
    key: "sudais",
    rank: 6,
    nameArabic: "عبد الرحمن السديس",
    nameEnglish: "Abdur-Rahman as-Sudais",
    nameHints: ["sudais"],
    preferMurattal: true,
  },
  {
    key: "shatri",
    rank: 7,
    nameArabic: "أبو بكر الشاطري",
    nameEnglish: "Abu Bakr al-Shatri",
    nameHints: ["al-shatri"],
    preferMurattal: true,
  },
  {
    key: "ajmy",
    rank: 8,
    nameArabic: "أحمد العجمي",
    nameEnglish: "Ahmed ibn Ali al-Ajmy",
    nameHints: ["al-ajmy"],
    preferMurattal: true,
  },
  {
    key: "baleela",
    rank: 9,
    nameArabic: "بندر بليلة",
    nameEnglish: "Bandar Baleela",
    nameHints: ["bandar baleela"],
    preferMurattal: true,
  },
  {
    key: "rifai",
    rank: 10,
    nameArabic: "هاني الرفاعي",
    nameEnglish: "Hani ar-Rifai",
    nameHints: ["ar-rifai"],
    preferMurattal: true,
  },
  {
    key: "tunaiji",
    rank: 11,
    nameArabic: "خليفة الطنيجي",
    nameEnglish: "Khalifah Al Tunaiji",
    nameHints: ["al tunaiji"],
    preferMurattal: true,
  },
  {
    key: "muaiqly",
    rank: 12,
    nameArabic: "ماهر المعيقلي",
    nameEnglish: "Maher al-Muaiqly",
    nameHints: ["al-muaiqly"],
    preferMurattal: true,
  },
  {
    key: "afasy",
    rank: 13,
    nameArabic: "مشاري راشد العفاسي",
    nameEnglish: "Mishari Rashid al-`Afasy",
    nameHints: ["rashid al-`afasy"],
    preferMurattal: true,
  },
  {
    key: "ghamdi",
    rank: 14,
    nameArabic: "سعد الغامدي",
    nameEnglish: "Saad al-Ghamdi",
    nameHints: ["al-ghamdi"],
    preferMurattal: true,
  },
  {
    key: "shuraym",
    rank: 15,
    nameArabic: "سعود الشريم",
    nameEnglish: "Sa`ud ash-Shuraym",
    nameHints: ["ash-shuraym"],
    preferMurattal: true,
  },
  {
    key: "abu-sharida",
    rank: 16,
    nameArabic: "عبد الله حمد أبو شريدة",
    nameEnglish: "Abdullah Hamad Abu Sharida",
    nameHints: ["abu sharida"],
    preferMurattal: true,
  },
  {
    key: "tahoun",
    rank: 17,
    nameArabic: "أحمد عبد الحميد طاحون",
    nameEnglish: "Ahmed Abdelhamid Tahoun",
    nameHints: ["ahmed abdelhamid tahoun"],
    preferMurattal: true,
  },
];
