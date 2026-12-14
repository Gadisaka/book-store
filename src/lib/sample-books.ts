import type { BookDiscount, StoreSale } from "./types";

/**
 * Sample books for the GitHub Pages preview (and local runs without a
 * database). Titles and authors are made up for the preview.
 */
export interface SampleBook {
  id: string;
  title: string;
  subtitle?: string;
  author: string;
  authorBio?: string;
  description: string;
  excerpt?: string;
  highlights?: string[];
  category: string;
  language: "am" | "en" | "om" | "ti";
  price: number;
  pages?: number;
  year?: number;
  publisher?: string;
  tags: string[];
  featured: boolean;
  fileSize?: number;
  discount?: BookDiscount;
  createdAt: string;
}

export const SAMPLE_SALE: StoreSale = {
  active: true,
  percent: 25,
  label: "New Year sale",
  labelAm: "የአዲስ ዓመት ቅናሽ",
  categories: ["poetry", "children"],
  start: null,
  end: null,
};

export const SAMPLE_BOOKS: SampleBook[] = [
  {
    id: "yetewat-jember",
    title: "የጠዋት ጀንበር",
    subtitle: "ልብወለድ",
    author: "ሀና ተስፋዬ",
    authorBio: "ሀና ተስፋዬ በአዲስ አበባ የምትኖር ደራሲና መምህርት ናት። ስለ ቤተሰብ፣ ስለ ከተማ ሕይወትና ስለ ተስፋ ትጽፋለች።",
    description:
      "በአንድ ትንሽ ከተማ የምትኖር ወጣት ሴት፣ የአባቷን የድሮ ደብዳቤዎች ስታገኝ ሕይወቷ ይቀየራል። ስለ ቤተሰብ፣ ስለ ፍቅርና ስለ ይቅርታ የሚተርክ ልብ የሚነካ ልብወለድ።\n\nከመጀመሪያው ገጽ ጀምሮ አንባቢን የሚይዝ፣ በቀላልና በሚያምር አማርኛ የተጻፈ መጽሐፍ።",
    excerpt:
      "ጀንበር ገና ከተራራው ጀርባ ሳትወጣ፣ ሰላም በሩን ከፍታ ወጣች። ከተማዋ ገና አልነቃችም። የቡና ሽታ ከጎረቤት ቤት ይወጣል፤ ዶሮዎች ይጮኻሉ። በእጇ የያዘችው አሮጌ ሳጥን ከባድ አልነበረም፤ ውስጡ ያለው ግን ሕይወቷን የሚቀይር ነበር…",
    highlights: ["ልብ የሚነካ የቤተሰብ ታሪክ", "ቀላልና የሚያምር አማርኛ", "ለወጣቶችና ለአዋቂዎች"],
    category: "fiction",
    language: "am",
    price: 180,
    pages: 214,
    year: 2017,
    publisher: "ብርሃን አሳታሚ",
    tags: ["ቤተሰብ", "ፍቅር", "ተስፋ"],
    featured: true,
    fileSize: 2_400_000,
    discount: { percent: 20 },
    createdAt: "2026-12-10T08:00:00Z",
  },
  {
    id: "yeabatochachin-menged",
    title: "የአባቶቻችን መንገድ",
    subtitle: "የጥንት የንግድ መስመሮች ታሪክ",
    author: "ዳዊት አለሙ",
    authorBio: "ዳዊት አለሙ የታሪክ ተመራማሪ ሲሆን በኢትዮጵያ የንግድና የባህል ታሪክ ላይ ይጽፋል።",
    description:
      "ከአክሱም እስከ ጎንደር፣ ነጋዴዎች የተጓዙባቸውን መንገዶች፣ የተሸጡትን ዕቃዎችና በመንገድ ላይ የተገናኙትን ሕዝቦች የሚያሳይ በሥዕሎችና በካርታዎች የታጀበ የታሪክ መጽሐፍ።",
    excerpt:
      "ጨው፣ ቡና፣ ወርቅና ዕጣን። እነዚህ ዕቃዎች ከተራራ ወደ ሜዳ፣ ከሜዳ ወደ ባሕር ሲጓዙ ብቻቸውን አልሄዱም፤ ቋንቋ፣ ዘፈንና እምነትም አብረዋቸው ተጉዘዋል…",
    highlights: ["ከ40 በላይ ካርታዎችና ሥዕሎች", "ቀላል የታሪክ አቀራረብ", "ለተማሪዎችና ለመምህራን"],
    category: "history",
    language: "am",
    price: 250,
    pages: 320,
    year: 2016,
    publisher: "ብርሃን አሳታሚ",
    tags: ["ታሪክ", "ንግድ", "ባህል"],
    featured: true,
    fileSize: 8_900_000,
    createdAt: "2026-12-08T08:00:00Z",
  },
  {
    id: "zimitana-qal",
    title: "ዝምታ እና ቃል",
    subtitle: "የግጥም መድብል",
    author: "ሰላማዊት ገብሩ",
    authorBio: "ሰላማዊት ገብሩ ገጣሚና ጋዜጠኛ ናት። ግጥሞቿ በሬዲዮና በመድረክ ይቀርባሉ።",
    description: "ስለ ፍቅር፣ ስለ ናፍቆትና ስለ ሀገር የተጻፉ ከስልሳ በላይ አጫጭር ግጥሞች። በመድረክ የተወደዱ ግጥሞችን ጨምሮ።",
    excerpt: "ዝም ብዬ ብቀመጥ\nቃሌ ይናገራል\nልቤ ያልጻፈውን\nዓይኔ ይጽፈዋል።",
    highlights: ["ከ60 በላይ ግጥሞች", "በመድረክ የተወደዱ ግጥሞች"],
    category: "poetry",
    language: "am",
    price: 120,
    pages: 132,
    year: 2017,
    tags: ["ግጥም", "ፍቅር"],
    featured: false,
    fileSize: 1_100_000,
    createdAt: "2026-12-12T08:00:00Z",
  },
  {
    id: "tinishwa-wof",
    title: "ትንሿ ወፍ",
    subtitle: "ለልጆች የተዘጋጀ የሥዕል ታሪክ",
    author: "ሚካኤል በቀለ",
    description: "መብረር የምትፈራ ትንሽ ወፍ ጓደኞቿን ለመርዳት ድፍረት የምታገኝበት፣ በቀለማት ሥዕሎች የተሞላ የልጆች ታሪክ። ከ4 እስከ 9 ዓመት ላሉ ልጆች።",
    excerpt: "በአንድ ትልቅ የዋርካ ዛፍ ላይ ትንሿ ወፍ ትኖር ነበር። ሁሉም ወፎች ይበርራሉ፤ እሷ ግን ቅርንጫፉን አጥብቃ ትይዛለች…",
    category: "children",
    language: "am",
    price: 90,
    pages: 36,
    year: 2017,
    tags: ["ልጆች", "ሥዕል"],
    featured: true,
    fileSize: 5_600_000,
    createdAt: "2026-12-11T08:00:00Z",
  },
  {
    id: "qenun-ashenf",
    title: "ቀኑን አሸንፍ",
    subtitle: "ትናንሽ ልማዶች፣ ትልቅ ለውጥ",
    author: "ብሩክ ታደሰ",
    authorBio: "ብሩክ ታደሰ የሥራ አመራር አሰልጣኝ ነው።",
    description: "ጊዜን በአግባቡ መጠቀም፣ ጥሩ ልማዶችን መገንባትና ግብን ማሳካት የሚቻልበትን መንገድ በተግባራዊ ምሳሌዎች የሚያሳይ መጽሐፍ።",
    excerpt: "ትልቅ ለውጥ በአንድ ቀን አይመጣም። በየቀኑ የምትወስዳቸው ትናንሽ እርምጃዎች ግን ከአንድ ዓመት በኋላ ማንነትህን ይቀይራሉ…",
    highlights: ["30 ቀን የልማድ ዕቅድ", "የሥራ ሉሆች"],
    category: "self-help",
    language: "am",
    price: 200,
    pages: 188,
    year: 2017,
    tags: ["ልማድ", "ስኬት"],
    featured: false,
    fileSize: 1_900_000,
    createdAt: "2026-12-09T08:00:00Z",
  },
  {
    id: "the-coffee-road",
    title: "The Coffee Road",
    subtitle: "From Kaffa to the World",
    author: "Selam Haile",
    authorBio: "Selam Haile writes about Ethiopian food, farming and trade.",
    description:
      "A lively, well-illustrated history of Ethiopian coffee: the forests of Kaffa, the ceremony at home, the traders who carried it across the Red Sea, and the farmers who grow it today.",
    excerpt:
      "Long before it was a morning habit in distant cities, coffee was a wild shrub in the shaded forests of south-western Ethiopia…",
    highlights: ["Full colour photographs", "Includes the coffee ceremony, step by step"],
    category: "history",
    language: "en",
    price: 220,
    pages: 240,
    year: 2025,
    tags: ["coffee", "history", "culture"],
    featured: true,
    fileSize: 12_300_000,
    createdAt: "2026-12-07T08:00:00Z",
  },
  {
    id: "ketemaw-sinekua",
    title: "ከተማው ሲነቃ",
    subtitle: "አጫጭር ታሪኮች",
    author: "ኤደን ሙሉጌታ",
    description: "በአዲስ አበባ ጎዳናዎች የሚኖሩ ሰዎችን ሕይወት የሚያሳዩ አሥራ ሁለት አጫጭር ታሪኮች። ታክሲ ሹፌሩ፣ የቡና ቤቷ ባለቤት፣ ተማሪውና ሌሎችም።",
    excerpt: "ስድስት ሰዓት ሲሆን ከተማው ይነቃል። መጀመሪያ የታክሲ ረዳቶች ድምፅ፣ ከዚያ የዳቦ ቤቱ በር…",
    category: "fiction",
    language: "am",
    price: 160,
    pages: 176,
    year: 2016,
    tags: ["ከተማ", "አጫጭር ታሪኮች"],
    featured: false,
    fileSize: 1_600_000,
    discount: { percent: 30 },
    createdAt: "2026-12-13T08:00:00Z",
  },
  {
    id: "learn-amharic-fast",
    title: "Learn Amharic Fast",
    subtitle: "Read, write and speak in 30 lessons",
    author: "Yonas Kebede",
    description:
      "A friendly course for beginners: the fidel alphabet, everyday phrases, grammar in plain words and short dialogues. Every lesson ends with practice and answers.",
    excerpt: "Lesson 1. ሰላም (selam) means hello and peace. Let's start with the first row of the fidel: ሀ ሁ ሂ ሃ ሄ ህ ሆ…",
    highlights: ["30 short lessons", "Full fidel chart", "Answers included"],
    category: "education",
    language: "en",
    price: 150,
    pages: 210,
    year: 2026,
    tags: ["language", "amharic", "beginners"],
    featured: false,
    fileSize: 3_200_000,
    createdAt: "2026-12-06T08:00:00Z",
  },
  {
    id: "yetesfa-sew",
    title: "የተስፋ ሰው",
    subtitle: "የአንድ መምህር የሕይወት ታሪክ",
    author: "ዮሐንስ ደሳለኝ",
    description: "በገጠር ትምህርት ቤት ለአርባ ዓመታት ያስተማሩ መምህር የሕይወት ታሪክ፤ በተማሪዎቻቸው አንደበት።",
    category: "biography",
    language: "am",
    price: 190,
    pages: 256,
    year: 2015,
    tags: ["ትምህርት", "ሕይወት"],
    featured: false,
    fileSize: 2_100_000,
    createdAt: "2026-12-05T08:00:00Z",
  },
  {
    id: "tinish-nigd",
    title: "ትንሽ ንግድ፣ ትልቅ ሕልም",
    subtitle: "ንግድ ለመጀመር ተግባራዊ መመሪያ",
    author: "ሩት አበበ",
    description: "ካፒታል፣ ዕቅድ፣ ደንበኛና ሂሳብ። ትንሽ ንግድ ለመጀመርና ለማሳደግ የሚያስፈልጉ ነገሮች በቀላል ቋንቋ።",
    highlights: ["የንግድ ዕቅድ አብነት", "የሂሳብ ሠንጠረዦች"],
    category: "business",
    language: "am",
    price: 230,
    pages: 198,
    year: 2017,
    tags: ["ንግድ", "ገንዘብ"],
    featured: false,
    fileSize: 2_700_000,
    createdAt: "2026-12-04T08:00:00Z",
  },
];
