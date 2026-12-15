import type { VocabularyWord } from "@/lib/worldly-data";
import { lookupCustomWordDetails } from "@/lib/word-source";

export interface WordComparisonPair {
  id: string;
  left: string;
  right: string;
  leftPhonetic: string;
  rightPhonetic: string;
  leftMeaning: string;
  rightMeaning: string;
  leftHindi: string;
  rightHindi: string;
  leftExample: string;
  rightExample: string;
  keyDifference: string;
  easyCommonExample: string;
  isCustom?: boolean;
}

export const PRELOADED_COMPARISONS: WordComparisonPair[] = [
  {
    id: "affect-effect",
    left: "Affect",
    right: "Effect",
    leftPhonetic: "/əˈfekt/",
    rightPhonetic: "/ɪˈfekt/",
    leftMeaning: "Usually a verb: to influence or cause a change in something.",
    rightMeaning: "Usually a noun: the result or outcome of a change.",
    leftHindi: "प्रभाव डालना",
    rightHindi: "प्रभाव / परिणाम",
    leftExample: "Late nights can affect your focus the next morning.",
    rightExample: "Sleeping on time had a noticeable effect on my mood.",
    keyDifference: "Affect is the Action (verb); Effect is the End result (noun).",
    easyCommonExample: "Rain will affect our match, and the effect will be a wet pitch.",
  },
  {
    id: "empathy-sympathy",
    left: "Empathy",
    right: "Sympathy",
    leftPhonetic: "/ˈem.pə.θi/",
    rightPhonetic: "/ˈsɪm.pə.θi/",
    leftMeaning: "Putting yourself in someone else's shoes and truly feeling what they feel.",
    rightMeaning: "Feeling sorry or concerned for someone from the outside.",
    leftHindi: "समानुभूति (दूसरों जैसा महसूस करना)",
    rightHindi: "सहानुभूति (दया या दुख जताना)",
    leftExample: "Having failed that exam once herself, she listened with real empathy.",
    rightExample: "We sent a card to express our sympathy for his loss.",
    keyDifference: "Sympathy says 'I feel sorry for you'; Empathy says 'I feel this with you.'",
    easyCommonExample: "Sympathy is handing a tissue to a crying friend; empathy is sitting down and understanding their pain.",
  },
  {
    id: "solitude-loneliness",
    left: "Solitude",
    right: "Loneliness",
    leftPhonetic: "/ˈsɑː.lə.tuːd/",
    rightPhonetic: "/ˈloʊn.li.nəs/",
    leftMeaning: "Peaceful, chosen time alone to rest, think, or recharge.",
    rightMeaning: "The painful feeling of wanting connection while feeling isolated.",
    leftHindi: "एकांत (सुखद अकेलापन)",
    rightHindi: "अकेलापन (उदासी भरा)",
    leftExample: "An early morning walk gave her quiet solitude before work.",
    rightExample: "Moving to a new city brought waves of loneliness at first.",
    keyDifference: "Solitude is being alone and enjoying it; loneliness is feeling empty even in a crowd.",
    easyCommonExample: "Reading quietly in your room by choice is solitude; wishing someone would call is loneliness.",
  },
  {
    id: "pragmatic-practical",
    left: "Pragmatic",
    right: "Practical",
    leftPhonetic: "/præɡˈmæt.ɪk/",
    rightPhonetic: "/ˈpræk.tɪ.kəl/",
    leftMeaning: "Making realistic decisions based on what actually works, not ideal theories.",
    rightMeaning: "Useful, sensible, and handy for everyday tasks.",
    leftHindi: "व्यावहारिक सोच वाला",
    rightHindi: "उपयोगी और काम का",
    leftExample: "Instead of arguing over perfection, she took a pragmatic approach.",
    rightExample: "A waterproof backpack is practical during the monsoon.",
    keyDifference: "Practical often describes useful tools or everyday habits; pragmatic describes a realistic mindset when solving tough problems.",
    easyCommonExample: "Buying a sturdy umbrella is practical; shifting the picnic indoors when clouds gather is pragmatic.",
  },
  {
    id: "articulate-eloquent",
    left: "Articulate",
    right: "Eloquent",
    leftPhonetic: "/ɑːrˈtɪk.jə.lət/",
    rightPhonetic: "/ˈel.ə.kwənt/",
    leftMeaning: "Able to explain thoughts clearly and smoothly without confusion.",
    rightMeaning: "Speaking or writing in a graceful, vivid, and deeply persuasive way.",
    leftHindi: "स्पष्ट रूप से बोलने वाला",
    rightHindi: "प्रभावशाली और सुंदर वक्ता",
    leftExample: "He gave an articulate answer that every interviewer understood.",
    rightExample: "Her eloquent farewell speech brought tears to the whole hall.",
    keyDifference: "Articulate focuses on clarity; eloquent adds beauty, emotion, and power.",
    easyCommonExample: "An articulate teacher explains a tough formula clearly; an eloquent speaker inspires the entire auditorium.",
  },
  {
    id: "confident-arrogant",
    left: "Confident",
    right: "Arrogant",
    leftPhonetic: "/ˈkɑːn.fɪ.dənt/",
    rightPhonetic: "/ˈær.ə.ɡənt/",
    leftMeaning: "Quietly sure of your own abilities while still respecting others.",
    rightMeaning: "Believing you are better or more important than everyone else.",
    leftHindi: "आत्मविश्वासी",
    rightHindi: "घमंडी / अहंकारी",
    leftExample: "Consistent practice made her calm and confident before the test.",
    rightExample: "His arrogant tone made teammates reluctant to share ideas.",
    keyDifference: "Confidence trusts your own skill without putting others down; arrogance looks down on others.",
    easyCommonExample: "A confident player says 'I prepared well'; an arrogant player says 'Nobody here can beat me.'",
  },
  {
    id: "concise-brief",
    left: "Concise",
    right: "Brief",
    leftPhonetic: "/kənˈsaɪs/",
    rightPhonetic: "/briːf/",
    leftMeaning: "Short AND packed with complete, clear information — no wasted words.",
    rightMeaning: "Short in length or time, even if details are left out.",
    leftHindi: "संक्षिप्त पर पूर्ण",
    rightHindi: "थोड़े समय का / छोटा",
    leftExample: "Her concise notes covered the entire chapter in two pages.",
    rightExample: "We had a brief chat while waiting for the bus.",
    keyDifference: "Brief only means short in duration or length; concise means short yet complete and sharp.",
    easyCommonExample: "A brief email just says 'Call me'; a concise email gives the exact time, topic, and link in two lines.",
  },
  {
    id: "historic-historical",
    left: "Historic",
    right: "Historical",
    leftPhonetic: "/hɪˈstɔːr.ɪk/",
    rightPhonetic: "/hɪˈstɔːr.ɪ.kəl/",
    leftMeaning: "Famous or hugely important in history — a milestone moment.",
    rightMeaning: "Simply connected to the past or the study of history.",
    leftHindi: "ऐतिहासिक (बहुत महत्वपूर्ण)",
    rightHindi: "इतिहास से संबंधित",
    leftExample: "The moon landing was a historic moment for humanity.",
    rightExample: "She loves reading historical novels set in ancient India.",
    keyDifference: "Historic = momentous and history-making; Historical = anything belonging to the past.",
    easyCommonExample: "Independence Day is a historic event; an old coin found in a dig is a historical object.",
  },
  {
    id: "compliment-complement",
    left: "Compliment",
    right: "Complement",
    leftPhonetic: "/ˈkɑːm.plə.mənt/",
    rightPhonetic: "/ˈkɑːm.plə.ment/",
    leftMeaning: "A polite remark praising or admiring someone.",
    rightMeaning: "Something that completes or pairs well with another thing.",
    leftHindi: "तारीफ़ / प्रशंसा",
    rightHindi: "पूरक (मेल खाने वाला)",
    leftExample: "She paid him a warm compliment on his app design.",
    rightExample: "Ginger and cardamom complement hot chai beautifully.",
    keyDifference: "Compliment (with 'i') = praise ('I like your work'); Complement (with 'e') = completes a pair.",
    easyCommonExample: "You give a compliment to the chef when the chutney complements the samosa.",
  },
  {
    id: "resilient-stubborn",
    left: "Resilient",
    right: "Stubborn",
    leftPhonetic: "/rɪˈzɪl.jənt/",
    rightPhonetic: "/ˈstʌb.ərn/",
    leftMeaning: "Bouncing back strongly from setbacks while adapting and learning.",
    rightMeaning: "Refusing to change your mind or method even when it isn't working.",
    leftHindi: "लचीला और मजबूत",
    rightHindi: "ज़िद्दी / हठी",
    leftExample: "Resilient learners treat a low mock score as useful feedback.",
    rightExample: "Being stubborn about one broken approach wasted two hours.",
    keyDifference: "Resilient adapts and recovers; stubborn refuses to bend even when wrong.",
    easyCommonExample: "A resilient coder tries a new fix after a bug; a stubborn coder keeps re-running the same broken code.",
  },
  {
    id: "envy-jealousy",
    left: "Envy",
    right: "Jealousy",
    leftPhonetic: "/ˈen.vi/",
    rightPhonetic: "/ˈdʒel.ə.si/",
    leftMeaning: "Wanting something good that another person has (skill, success, item).",
    rightMeaning: "Fear of losing something or someone you already have to a rival.",
    leftHindi: "ईर्ष्या (दूसरे की चीज़ चाहना)",
    rightHindi: "जलन (अपना खोने का डर)",
    leftExample: "He felt a tiny sting of envy seeing his friend's new laptop.",
    rightExample: "Unchecked jealousy can quietly damage a close friendship.",
    keyDifference: "Envy involves 2 parties (you want what they have); Jealousy involves 3 (you fear losing yours to someone else).",
    easyCommonExample: "Wishing you had your classmate's high score is envy; worrying your best friend prefers someone else is jealousy.",
  },
  {
    id: "frugal-stingy",
    left: "Frugal",
    right: "Stingy",
    leftPhonetic: "/ˈfruː.ɡəl/",
    rightPhonetic: "/ˈstɪn.dʒi/",
    leftMeaning: "Smart, mindful, and careful with money to avoid waste (positive).",
    rightMeaning: "Unwilling to spend or share even when needed (negative).",
    leftHindi: "मितव्ययी (समझदारी से खर्च करने वाला)",
    rightHindi: "कंजूस",
    leftExample: "Being frugal helped him save enough for his first bike.",
    rightExample: "Nobody liked splitting dinner with a stingy friend who never tipped.",
    keyDifference: "Frugal avoids waste thoughtfully; stingy hoards money selfishly.",
    easyCommonExample: "Cooking at home to save money is frugal; refusing to buy a friend a ₹20 chai on their birthday is stingy.",
  },
];

function cleanWord(raw: string): string {
  return raw.replace(/\s+/g, " ").trim();
}

export function findPreloadedComparison(wordA: string, wordB: string): WordComparisonPair | null {
  const a = cleanWord(wordA).toLowerCase();
  const b = cleanWord(wordB).toLowerCase();
  if (!a || !b) return null;
  for (const pair of PRELOADED_COMPARISONS) {
    const pl = pair.left.toLowerCase();
    const pr = pair.right.toLowerCase();
    if (pl === a && pr === b) return pair;
    if (pl === b && pr === a) {
      return {
        ...pair,
        left: pair.right,
        right: pair.left,
        leftPhonetic: pair.rightPhonetic,
        rightPhonetic: pair.leftPhonetic,
        leftMeaning: pair.rightMeaning,
        rightMeaning: pair.leftMeaning,
        leftHindi: pair.rightHindi,
        rightHindi: pair.leftHindi,
        leftExample: pair.rightExample,
        rightExample: pair.leftExample,
      };
    }
  }
  return null;
}

interface ResolvedWordInfo {
  word: string;
  pronunciation: string;
  english: string;
  hindi: string;
  example: string;
  synonyms: string[];
  antonyms: string[];
}

async function resolveSingleWord(raw: string, catalogue: readonly VocabularyWord[]): Promise<ResolvedWordInfo | null> {
  const clean = cleanWord(raw);
  if (!clean) return null;
  const lower = clean.toLowerCase();
  const local = catalogue.find(
    (item) => item.word.toLowerCase() === lower || item.id.toLowerCase() === lower,
  );
  if (local) {
    return {
      word: local.word,
      pronunciation: local.pronunciation,
      english: local.english,
      hindi: local.hindi,
      example: local.example,
      synonyms: local.synonyms,
      antonyms: local.antonyms,
    };
  }
  if (typeof navigator !== "undefined" && !navigator.onLine) return null;
  const online = await lookupCustomWordDetails(clean);
  if (!online) return null;
  return {
    word: online.word,
    pronunciation: online.pronunciation,
    english: online.english,
    hindi: online.hindi,
    example: online.example,
    synonyms: online.synonyms,
    antonyms: online.antonyms,
  };
}

function buildAutoDifference(left: ResolvedWordInfo, right: ResolvedWordInfo): { keyDifference: string; easyCommonExample: string } {
  const leftSyns = new Set(left.synonyms.map((s) => s.toLowerCase()));
  const rightSyns = new Set(right.synonyms.map((s) => s.toLowerCase()));
  const leftAnts = new Set(left.antonyms.map((s) => s.toLowerCase()));
  const rightAnts = new Set(right.antonyms.map((s) => s.toLowerCase()));

  const isOpposite =
    leftAnts.has(right.word.toLowerCase()) || rightAnts.has(left.word.toLowerCase());
  const isSimilar =
    leftSyns.has(right.word.toLowerCase()) ||
    rightSyns.has(left.word.toLowerCase()) ||
    [...leftSyns].some((s) => rightSyns.has(s));

  const shortLeft = left.english.replace(/\.$/, "");
  const shortRight = right.english.replace(/\.$/, "");

  const keyDifference = isOpposite
    ? `${left.word} and ${right.word} are opposites: "${left.word}" means ${shortLeft.toLowerCase()}, whereas "${right.word}" means ${shortRight.toLowerCase()}.`
    : isSimilar
      ? `${left.word} and ${right.word} are closely related, with a subtle shade: use "${left.word}" for ${shortLeft.toLowerCase()}, and "${right.word}" when you mean ${shortRight.toLowerCase()}.`
      : `Use "${left.word}" when referring to ${shortLeft.toLowerCase()}, and "${right.word}" when describing ${shortRight.toLowerCase()}.`;

  const exA = left.example || `In everyday speech, "${left.word}" highlights ${shortLeft.toLowerCase()}.`;
  const exB = right.example || `By contrast, "${right.word}" focuses on ${shortRight.toLowerCase()}.`;
  const easyCommonExample = `${left.word}: "${exA.replace(/^["“]|["”]$/g, "")}"  •  ${right.word}: "${exB.replace(/^["“]|["”]$/g, "")}"`;

  return { keyDifference, easyCommonExample };
}

export async function compareCustomWords(
  rawLeft: string,
  rawRight: string,
  catalogue: readonly VocabularyWord[],
): Promise<{ ok: true; pair: WordComparisonPair } | { ok: false; error: string }> {
  const leftClean = cleanWord(rawLeft);
  const rightClean = cleanWord(rawRight);
  if (!leftClean || !rightClean) {
    return { ok: false, error: "Type both words to compare them." };
  }
  if (leftClean.toLowerCase() === rightClean.toLowerCase()) {
    return { ok: false, error: "Enter two different words to compare." };
  }

  const preloaded = findPreloadedComparison(leftClean, rightClean);
  if (preloaded) {
    return { ok: true, pair: preloaded };
  }

  const [leftInfo, rightInfo] = await Promise.all([
    resolveSingleWord(leftClean, catalogue),
    resolveSingleWord(rightClean, catalogue),
  ]);

  if (!leftInfo && !rightInfo) {
    return { ok: false, error: "Couldn't find either word. Check spelling or internet connection." };
  }
  if (!leftInfo) {
    return { ok: false, error: `Couldn't find "${leftClean}". Check spelling or try another word.` };
  }
  if (!rightInfo) {
    return { ok: false, error: `Couldn't find "${rightClean}". Check spelling or try another word.` };
  }

  const { keyDifference, easyCommonExample } = buildAutoDifference(leftInfo, rightInfo);

  return {
    ok: true,
    pair: {
      id: `custom-${leftInfo.word.toLowerCase()}-${rightInfo.word.toLowerCase()}`,
      left: leftInfo.word,
      right: rightInfo.word,
      leftPhonetic: leftInfo.pronunciation,
      rightPhonetic: rightInfo.pronunciation,
      leftMeaning: leftInfo.english,
      rightMeaning: rightInfo.english,
      leftHindi: leftInfo.hindi,
      rightHindi: rightInfo.hindi,
      leftExample: leftInfo.example || `Try using "${leftInfo.word}" in a short sentence today.`,
      rightExample: rightInfo.example || `Try using "${rightInfo.word}" in a short sentence today.`,
      keyDifference,
      easyCommonExample,
      isCustom: true,
    },
  };
}
