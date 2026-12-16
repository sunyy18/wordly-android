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
  {
    id: "accept-except",
    left: "Accept",
    right: "Except",
    leftPhonetic: "/\u0259k\u02c8sept/",
    rightPhonetic: "/\u026ak\u02c8sept/",
    leftMeaning: "To willingly receive, agree to, or say yes to something.",
    rightMeaning: "Not including; leaving someone or something out.",
    leftHindi: "स्वीकार करना",
    rightHindi: "को छोड़कर",
    leftExample: "I happily accept your invitation to dinner.",
    rightExample: "Everyone reached on time except Arjun.",
    keyDifference: "Accept is a verb meaning 'say yes/receive'; Except is a preposition meaning 'excluding'.",
    easyCommonExample: "I accept all your suggestions except the last one.",
  },
  {
    id: "loose-lose",
    left: "Loose",
    right: "Lose",
    leftPhonetic: "/lu\u02d0s/",
    rightPhonetic: "/lu\u02d0z/",
    leftMeaning: "Not tight, baggy, or not firmly fastened.",
    rightMeaning: "To misplace something or fail to win.",
    leftHindi: "ढीला",
    rightHindi: "खो देना / हारना",
    leftExample: "These running shoes feel a bit loose at the heel.",
    rightExample: "Double-check your pocket so you don't lose your keys.",
    keyDifference: "Loose (double 'o') = baggy/unfastened; Lose (single 'o') = misplace or get defeated.",
    easyCommonExample: "If your watch strap is too loose, you might lose your watch.",
  },
  {
    id: "then-than",
    left: "Then",
    right: "Than",
    leftPhonetic: "/\u00f0en/",
    rightPhonetic: "/\u00f0\u00e6n/",
    leftMeaning: "Refers to time, order, or what happens next.",
    rightMeaning: "Used to compare two things or choices.",
    leftHindi: "तब / उसके बाद",
    rightHindi: "की तुलना में (से)",
    leftExample: "Finish your revision first, then watch a movie.",
    rightExample: "Morning study feels calmer than late-night cramming.",
    keyDifference: "ThEn = TimE / sequence; ThAn = CompArison.",
    easyCommonExample: "I would rather walk than wait, and then grab a coffee.",
  },
  {
    id: "borrow-lend",
    left: "Borrow",
    right: "Lend",
    leftPhonetic: "/\u02c8b\u0251\u02d0r.o\u028a/",
    rightPhonetic: "/lend/",
    leftMeaning: "To take something temporarily with permission and return it later.",
    rightMeaning: "To give something to someone temporarily expecting it back.",
    leftHindi: "उधार लेना",
    rightHindi: "उधार देना",
    leftExample: "Can I borrow your charger for ten minutes?",
    rightExample: "Sure, I can lend you my spare cable.",
    keyDifference: "You borrow FROM someone (taking); you lend TO someone (giving).",
    easyCommonExample: "I asked to borrow his book, and he agreed to lend it for a week.",
  },
  {
    id: "advice-advise",
    left: "Advice",
    right: "Advise",
    leftPhonetic: "/\u0259d\u02c8va\u026as/",
    rightPhonetic: "/\u0259d\u02c8va\u026az/",
    leftMeaning: "A noun: helpful guidance or recommendations given to someone.",
    rightMeaning: "A verb: the act of giving guidance or recommending something.",
    leftHindi: "सलाह (संज्ञा)",
    rightHindi: "सलाह देना (क्रिया)",
    leftExample: "Her practical advice saved me hours of confusion.",
    rightExample: "Teachers advise students to solve past papers regularly.",
    keyDifference: "Advice (with 'c', soft 's' sound) is the thing you receive; Advise (with 's', 'z' sound) is the action.",
    easyCommonExample: "I advise you to listen to your mentor's advice.",
  },
  {
    id: "ensure-insure",
    left: "Ensure",
    right: "Insure",
    leftPhonetic: "/\u026an\u02c8\u0283\u028ar/",
    rightPhonetic: "/\u026an\u02c8\u0283\u028ar/",
    leftMeaning: "To make completely certain that something happens.",
    rightMeaning: "To protect financially with an insurance policy.",
    leftHindi: "सुनिश्चित करना",
    rightHindi: "बीमा कराना",
    leftExample: "Check the list twice to ensure nothing is missed.",
    rightExample: "They decided to insure the new car right away.",
    keyDifference: "Ensure = guarantee an outcome; Insure = financial protection against loss.",
    easyCommonExample: "Insure your laptop against theft to ensure peace of mind.",
  },
  {
    id: "farther-further",
    left: "Farther",
    right: "Further",
    leftPhonetic: "/\u02c8f\u0251\u02d0r.\u00f0\u0259r/",
    rightPhonetic: "/\u02c8f\u025c\u02d0r.\u00f0\u0259r/",
    leftMeaning: "A greater physical distance that can be measured.",
    rightMeaning: "More, deeper, or additional in a non-physical or figurative way.",
    leftHindi: "अधिक दूर (दूरी में)",
    rightHindi: "और आगे / अतिरिक्त",
    leftExample: "The new station is two kilometres farther down the road.",
    rightExample: "Let's discuss this topic further after class.",
    keyDifference: "FARther has 'far' in it (physical distance); Further means additional depth, time, or degree.",
    easyCommonExample: "She ran farther today and made further progress toward her goal.",
  },
  {
    id: "quiet-quite",
    left: "Quiet",
    right: "Quite",
    leftPhonetic: "/\u02c8kwa\u026a.\u0259t/",
    rightPhonetic: "/kwa\u026at/",
    leftMeaning: "Making very little noise; peaceful and calm.",
    rightMeaning: "Fairly, noticeably, or completely (an adverb of degree).",
    leftHindi: "शांत",
    rightHindi: "काफ़ी / बिल्कुल",
    leftExample: "The library is wonderfully quiet in the morning.",
    rightExample: "That math problem was quite tricky at first.",
    keyDifference: "Quiet = silence (2 syllables: qui-et); Quite = 'fairly/very' (1 syllable).",
    easyCommonExample: "The park is quite peaceful when the street turns quiet.",
  },
  {
    id: "principal-principle",
    left: "Principal",
    right: "Principle",
    leftPhonetic: "/\u02c8pr\u026an.s\u0259.p\u0259l/",
    rightPhonetic: "/\u02c8pr\u026an.s\u0259.p\u0259l/",
    leftMeaning: "The head of a school, or the most important / main part.",
    rightMeaning: "A core rule, moral belief, or scientific law.",
    leftHindi: "प्रधानाचार्य / मुख्य",
    rightHindi: "सिद्धांत / नियम",
    leftExample: "The school principal congratulated the winning team.",
    rightExample: "Honesty is a principle she refuses to compromise.",
    keyDifference: "PrinciPAL = head person or main item; PrincipLE = ruLE or moral value.",
    easyCommonExample: "Our principal always leads by clear ethical principles.",
  },
  {
    id: "stationary-stationery",
    left: "Stationary",
    right: "Stationery",
    leftPhonetic: "/\u02c8ste\u026a.\u0283\u0259.ner.i/",
    rightPhonetic: "/\u02c8ste\u026a.\u0283\u0259.ner.i/",
    leftMeaning: "Not moving; standing completely still.",
    rightMeaning: "Writing supplies like paper, notebooks, pens, and envelopes.",
    leftHindi: "स्थिर (रुका हुआ)",
    rightHindi: "लेखन सामग्री (कॉपी-पेन)",
    leftExample: "Traffic remained stationary for twenty minutes.",
    rightExample: "He bought fresh stationery before the new semester.",
    keyDifference: "StationAry = parked/At rest; StationEry = Envelopes and pEns.",
    easyCommonExample: "The stationary van outside the school sells neat stationery.",
  },
  {
    id: "imply-infer",
    left: "Imply",
    right: "Infer",
    leftPhonetic: "/\u026am\u02c8pla\u026a/",
    rightPhonetic: "/\u026an\u02c8f\u025c\u02d0r/",
    leftMeaning: "To hint or suggest something indirectly as the speaker or writer.",
    rightMeaning: "To figure out or conclude a hidden meaning as the listener or reader.",
    leftHindi: "संकेत करना",
    rightHindi: "अनुमान / निष्कर्ष निकालना",
    leftExample: "His calm smile seemed to imply he already knew the answer.",
    rightExample: "From her tired voice, I could infer she had worked all night.",
    keyDifference: "The speaker implies (sends a hint); the listener infers (reads between the lines).",
    easyCommonExample: "You implied the test was tough, so I inferred we should revise extra.",
  },
  {
    id: "disinterested-uninterested",
    left: "Disinterested",
    right: "Uninterested",
    leftPhonetic: "/d\u026as\u02c8\u026an.tr\u0259.st\u026ad/",
    rightPhonetic: "/\u028cn\u02c8\u026an.tr\u0259.st\u026ad/",
    leftMeaning: "Fair, neutral, and unbiased \u2014 having no personal gain at stake.",
    rightMeaning: "Bored or simply not caring about something.",
    leftHindi: "निष्पक्ष / तटस्थ",
    rightHindi: "उदासीन / रुचि न रखने वाला",
    leftExample: "A good referee stays completely disinterested during the match.",
    rightExample: "He looked uninterested in gossip and returned to his book.",
    keyDifference: "Disinterested = impartial and fair; Uninterested = bored or lacking interest.",
    easyCommonExample: "A judge must be disinterested in the winner, never uninterested in the case.",
  },
  {
    id: "mitigate-exacerbate",
    left: "Mitigate",
    right: "Exacerbate",
    leftPhonetic: "/\u02c8m\u026at.\u026a.\u0261e\u026at/",
    rightPhonetic: "/\u026a\u0261\u02c8z\u00e6s.\u0259r.be\u026at/",
    leftMeaning: "To make a problem, risk, or pain less severe.",
    rightMeaning: "To make an already bad situation even worse.",
    leftHindi: "गंभीरता कम करना",
    rightHindi: "स्थिति और बिगाड़ना",
    leftExample: "Short breaks help mitigate study fatigue.",
    rightExample: "Skipping sleep will only exacerbate exam stress.",
    keyDifference: "Mitigate calms or reduces harm; Exacerbate fuels and worsens it.",
    easyCommonExample: "Cool water can mitigate a mild burn, while rubbing it will exacerbate the pain.",
  },
  {
    id: "coherent-ambiguous",
    left: "Coherent",
    right: "Ambiguous",
    leftPhonetic: "/ko\u028a\u02c8h\u026ar.\u0259nt/",
    rightPhonetic: "/\u00e6m\u02c8b\u026a\u0261.ju.\u0259s/",
    leftMeaning: "Logical, well-structured, and easy to follow from start to finish.",
    rightMeaning: "Unclear because it can be understood in more than one way.",
    leftHindi: "तार्किक और स्पष्ट",
    rightHindi: "अस्पष्ट / दोहरे अर्थ वाला",
    leftExample: "She wrote a coherent essay with clear transitions.",
    rightExample: "The deadline notice was ambiguous, so students asked for exact dates.",
    keyDifference: "Coherent leaves zero confusion; Ambiguous leaves room for multiple guesses.",
    easyCommonExample: "A coherent map leads you straight home; an ambiguous sign makes you guess which turn to take.",
  },
  {
    id: "diligent-negligent",
    left: "Diligent",
    right: "Negligent",
    leftPhonetic: "/\u02c8d\u026al.\u026a.d\u0292\u0259nt/",
    rightPhonetic: "/\u02c8ne\u0261.l\u026a.d\u0292\u0259nt/",
    leftMeaning: "Showing steady, careful, and consistent effort in your work.",
    rightMeaning: "Careless and failing to give proper attention or responsibility.",
    leftHindi: "परिश्रमी / लगनशील",
    rightHindi: "लापरवाह",
    leftExample: "Diligent daily practice turns hard skills into habits.",
    rightExample: "A negligent inspection missed an obvious crack.",
    keyDifference: "Diligent pays steady attention to detail; Negligent ignores duties carelessly.",
    easyCommonExample: "A diligent coder tests every edge case; a negligent one skips testing before release.",
  },
  {
    id: "tranquil-turbulent",
    left: "Tranquil",
    right: "Turbulent",
    leftPhonetic: "/\u02c8tr\u00e6\u014b.kw\u026al/",
    rightPhonetic: "/\u02c8t\u025c\u02d0r.bj\u0259.l\u0259nt/",
    leftMeaning: "Quiet, peaceful, and undisturbed.",
    rightMeaning: "Stormy, chaotic, or full of sudden upheaval.",
    leftHindi: "शांत / निर्मल",
    rightHindi: "अशांत / उथल-पुथल भरा",
    leftExample: "Dawn by the river felt remarkably tranquil.",
    rightExample: "The flight crossed a brief turbulent patch above the clouds.",
    keyDifference: "Tranquil = still and peaceful; Turbulent = rough, noisy, and unsettled.",
    easyCommonExample: "The lake is tranquil at sunrise and turbulent during a monsoon storm.",
  },
  {
    id: "adaptable-rigid",
    left: "Adaptable",
    right: "Rigid",
    leftPhonetic: "/\u0259\u02c8d\u00e6p.t\u0259.b\u0259l/",
    rightPhonetic: "/\u02c8r\u026ad\u0292.\u026ad/",
    leftMeaning: "Able to adjust smoothly to new situations or changes.",
    rightMeaning: "Stiff, inflexible, and unwilling to change.",
    leftHindi: "लचीला / ढलने योग्य",
    rightHindi: "कठोर / अड़ियल",
    leftExample: "An adaptable team handles sudden requirement changes calmly.",
    rightExample: "A rigid schedule breaks the moment one bus runs late.",
    keyDifference: "Adaptable bends without breaking; Rigid refuses to flex.",
    easyCommonExample: "Bamboo is adaptable in high winds, while a rigid dry branch snaps.",
  },
  {
    id: "explicit-implicit",
    left: "Explicit",
    right: "Implicit",
    leftPhonetic: "/\u026ak\u02c8spl\u026as.\u026at/",
    rightPhonetic: "/\u026am\u02c8pl\u026as.\u026at/",
    leftMeaning: "Stated directly, clearly, and openly with zero doubt.",
    rightMeaning: "Understood or suggested without being directly spoken.",
    leftHindi: "स्पष्ट रूप से कहा गया",
    rightHindi: "निहित / बिना कहे समझा हुआ",
    leftExample: "The guide gave explicit step-by-step instructions.",
    rightExample: "There was an implicit understanding that everyone would pitch in.",
    keyDifference: "Explicit is spelled out openly; Implicit is quietly understood beneath the surface.",
    easyCommonExample: "A written rule is explicit; an unspoken agreement between best friends is implicit.",
  },
  {
    id: "optimistic-pessimistic",
    left: "Optimistic",
    right: "Pessimistic",
    leftPhonetic: "/\u02cc\u0251\u02d0p.t\u0259\u02c8m\u026as.t\u026ak/",
    rightPhonetic: "/\u02ccpes.\u0259\u02c8m\u026as.t\u026ak/",
    leftMeaning: "Expecting positive outcomes and looking for possibilities.",
    rightMeaning: "Expecting the worst and focusing on what could go wrong.",
    leftHindi: "आशावादी",
    rightHindi: "निराशावादी",
    leftExample: "She remained optimistic about improving her score.",
    rightExample: "Being overly pessimistic can stop you from even trying.",
    keyDifference: "Optimistic looks at what can go right; Pessimistic assumes things will fail.",
    easyCommonExample: "An optimistic learner sees a half-full glass; a pessimistic one only sees what's missing.",
  },
  {
    id: "humble-modest",
    left: "Humble",
    right: "Modest",
    leftPhonetic: "/\u02c8h\u028cm.b\u0259l/",
    rightPhonetic: "/\u02c8m\u0251\u02d0.d\u026ast/",
    leftMeaning: "Grounded and free from pride \u2014 valuing others equally regardless of status.",
    rightMeaning: "Not boasting or showing off about your achievements, or moderate in size.",
    leftHindi: "विनम्र / ज़मीन से जुड़ा",
    rightHindi: "शालीन / दिखावे से दूर",
    leftExample: "Even after winning the national award, he stayed genuinely humble.",
    rightExample: "She gave a modest smile when praised for topping the class.",
    keyDifference: "Humble is an inner attitude of low ego; Modest is how you present achievements without bragging.",
    easyCommonExample: "A humble champion credits the whole team; a modest house feels cosy without looking flashy.",
  },
  {
    id: "credible-credulous",
    left: "Credible",
    right: "Credulous",
    leftPhonetic: "/\u02c8kred.\u0259.b\u0259l/",
    rightPhonetic: "/\u02c8kred\u0292.\u0259.l\u0259s/",
    leftMeaning: "Believable, trustworthy, and backed by solid evidence.",
    rightMeaning: "Too quick to believe things without checking proof; gullible.",
    leftHindi: "विश्वसनीय",
    rightHindi: "आसानी से बहकावे में आने वाला",
    leftExample: "Always cite credible sources in your research paper.",
    rightExample: "Scam messages rely on credulous readers who click without checking.",
    keyDifference: "Credible = worthy of trust; Credulous = overly trusting and easy to fool.",
    easyCommonExample: "A credible reporter verifies facts; a credulous viewer forwards every viral rumour.",
  },
  {
    id: "desert-dessert",
    left: "Desert",
    right: "Dessert",
    leftPhonetic: "/\u02c8dez.\u0259rt/",
    rightPhonetic: "/d\u026a\u02c8z\u025c\u02d0rt/",
    leftMeaning: "A dry, sandy region \u2014 or (as a verb) to abandon someone.",
    rightMeaning: "A sweet dish served at the end of a meal.",
    leftHindi: "रेगिस्तान / छोड़ देना",
    rightHindi: "मीठा व्यंजन (मिठाई)",
    leftExample: "Camel caravans cross the Thar desert at dusk.",
    rightExample: "Warm gulab jamun was everyone's favourite dessert.",
    keyDifference: "DeSSert has two 's' letters because you always want 'Sweet Seconds'; Desert has one 's' like Sand.",
    easyCommonExample: "You'd love a cold dessert after walking across a hot desert.",
  },
  {
    id: "hear-listen",
    left: "Hear",
    right: "Listen",
    leftPhonetic: "/h\u026ar/",
    rightPhonetic: "/\u02c8l\u026as.\u0259n/",
    leftMeaning: "To notice sound passively with your ears without trying.",
    rightMeaning: "To pay active, focused attention to what you are hearing.",
    leftHindi: "सुनाई देना",
    rightHindi: "ध्यान से सुनना",
    leftExample: "I could hear rain tapping against the window.",
    rightExample: "Listen carefully to the pronunciation before repeating it.",
    keyDifference: "Hearing happens automatically; Listening is a deliberate choice to focus.",
    easyCommonExample: "You hear traffic outside, but you listen to your friend telling a story.",
  },
  {
    id: "remember-remind",
    left: "Remember",
    right: "Remind",
    leftPhonetic: "/r\u026a\u02c8mem.b\u0259r/",
    rightPhonetic: "/r\u026a\u02c8ma\u026and/",
    leftMeaning: "To recall something from your own memory.",
    rightMeaning: "To cause someone else (or yourself via an alert) not to forget.",
    leftHindi: "याद रखना / याद आना",
    rightHindi: "याद दिलाना",
    leftExample: "I still remember the first word I learned on Wordly.",
    rightExample: "Set a notification to remind you at 8 PM.",
    keyDifference: "You remember on your own; someone or something reminds you.",
    easyCommonExample: "Please remind me tomorrow so I remember to bring my notes.",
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
