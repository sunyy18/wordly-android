export type BotRoleCategory = "Family & Friends" | "Professions";

export type BotRelation =
  | "Best Friend"
  | "Father"
  | "Mother"
  | "Brother / Sister"
  | "Girlfriend"
  | "Boyfriend"
  | "Teacher"
  | "Doctor"
  | "Mentor"
  | "Interviewer"
  | "Boss"
  | "Software Dev"
  | "Fitness Coach"
  | "Chef"
  | "Shopkeeper"
  | "Travel Guide";

export type BotNature =
  | "Warm & Kind"
  | "Funny & Chill"
  | "Strict & Honest"
  | "Calm & Wise"
  | "Sweet & Caring"
  | "Direct & Simple"
  | "Curious & Energetic";

export type BotPlace =
  | "Home"
  | "Café"
  | "College"
  | "Clinic"
  | "Office"
  | "Park"
  | "Station"
  | "Market"
  | "Restaurant"
  | "Phone Call";

export type BotSituation =
  | "Daily catch-up"
  | "Health checkup"
  | "Study help"
  | "Job interview"
  | "Asking for advice"
  | "Sharing good news"
  | "Saying sorry"
  | "Planning a trip"
  | "First meeting"
  | "Late-night talk";

export interface BotConfig {
  relation: BotRelation;
  nature: BotNature;
  place?: BotPlace;
  situation: BotSituation;
  customNote: string;
}

export interface ReplyFeedback {
  rating: "Great" | "Good" | "Can improve";
  note: string;
  suggestion?: string;
}

export interface ChatMessage {
  id: string;
  sender: "bot" | "user";
  text: string;
  timestamp: string;
  feedback?: ReplyFeedback;
}

export interface SavedChatSession {
  id: string;
  config: BotConfig;
  messages: ChatMessage[];
  startedAt: string;
  endedAt: string;
  userTurns: number;
  summary: string;
}

export const BOT_ROLE_GROUPS: Record<BotRoleCategory, readonly BotRelation[]> = {
  "Family & Friends": ["Best Friend", "Father", "Mother", "Brother / Sister", "Girlfriend", "Boyfriend"],
  "Professions": ["Teacher", "Doctor", "Mentor", "Interviewer", "Boss", "Software Dev", "Fitness Coach", "Chef", "Shopkeeper", "Travel Guide"],
};

export const BOT_RELATIONS: readonly BotRelation[] = [
  ...BOT_ROLE_GROUPS["Family & Friends"],
  ...BOT_ROLE_GROUPS["Professions"],
];

export const BOT_NATURES: readonly BotNature[] = [
  "Warm & Kind",
  "Funny & Chill",
  "Strict & Honest",
  "Calm & Wise",
  "Sweet & Caring",
  "Direct & Simple",
  "Curious & Energetic",
];

export const BOT_PLACES: readonly BotPlace[] = [
  "Home",
  "Café",
  "College",
  "Clinic",
  "Office",
  "Park",
  "Station",
  "Market",
  "Restaurant",
  "Phone Call",
];

export const BOT_SITUATIONS: readonly BotSituation[] = [
  "Daily catch-up",
  "Health checkup",
  "Study help",
  "Job interview",
  "Asking for advice",
  "Sharing good news",
  "Saying sorry",
  "Planning a trip",
  "First meeting",
  "Late-night talk",
];

const CHAT_HISTORY_KEY = "worldly-ai-chat-history-v1";

export function readChatHistory(): SavedChatSession[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = JSON.parse(window.localStorage.getItem(CHAT_HISTORY_KEY) ?? "[]");
    return Array.isArray(raw) ? raw.filter((item) => item && typeof item.id === "string" && Array.isArray(item.messages)) : [];
  } catch {
    return [];
  }
}

export function saveChatHistory(list: SavedChatSession[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CHAT_HISTORY_KEY, JSON.stringify(list.slice(0, 40)));
  } catch {
    // storage optional
  }
}

export function makeBotGreeting(config: BotConfig): string {
  const { relation, nature, situation, customNote } = config;
  const place = config.place ?? "Home";
  const note = customNote.trim();
  const atPlace = place === "Phone Call" ? "on the call" : `at ${place.toLowerCase()}`;

  if (note && (relation === "Doctor" || situation === "Health checkup")) {
    return `Please sit down and relax. I read your note about ${note.toLowerCase()} — tell me how it feels right now.`;
  }
  if (note && (relation === "Teacher" || situation === "Study help")) {
    return `Good to see you! Let's sort out ${note.toLowerCase()} step by step. Tell me where you got stuck.`;
  }
  if (note && (relation === "Interviewer" || situation === "Job interview")) {
    return `Welcome! Glad you came in for ${note.toLowerCase()}. Start by telling me a little about yourself.`;
  }
  if (note) {
    return `Hey! Glad we met ${atPlace}. Tell me what's going on with ${note.toLowerCase()}.`;
  }

  if (relation === "Doctor" || situation === "Health checkup") {
    return `Hello, please have a seat. Tell me what's been bothering you lately.`;
  }
  if (relation === "Teacher" || situation === "Study help") {
    return `Hi! Pull up a chair. Which topic feels tricky today?`;
  }
  if (relation === "Interviewer" || situation === "Job interview") {
    return nature === "Strict & Honest"
      ? `Thanks for coming on time. Give me a quick intro about yourself and your best work.`
      : `Welcome! Take a breath and get comfortable. Tell me a little about yourself.`;
  }
  if (relation === "Boss") {
    return nature === "Strict & Honest"
      ? `Hey, let's do a quick sync. Where are we on today's task?`
      : `Hey! Glad we caught up ${atPlace}. How is your week shaping up?`;
  }
  if (relation === "Software Dev") {
    return `Hey! Just pushed a fix and grabbed a break. What are you working on today?`;
  }
  if (relation === "Fitness Coach") {
    return `Good to see you! Shake off the tiredness — how's your energy feeling today?`;
  }
  if (relation === "Chef") {
    return `Welcome in! Everything's hot and fresh today. Tell me what you're craving.`;
  }
  if (relation === "Shopkeeper") {
    return `Hello, welcome! Take your time looking around — tell me what you need today.`;
  }
  if (relation === "Travel Guide") {
    return `Hey! Great weather to explore today. Tell me if you prefer calm spots, local food, or famous landmarks.`;
  }
  if (situation === "Saying sorry") {
    if (relation === "Girlfriend" || relation === "Boyfriend") {
      return nature === "Strict & Honest"
        ? `Hey. I was genuinely hurt earlier, so just be honest with me.`
        : `Hey… I'm glad you came to talk. I was a bit upset earlier.`;
    }
    return `Hey, I'm here and listening. Tell me straight what happened.`;
  }
  if (situation === "Sharing good news") {
    return `You've got a huge smile today — spill the good news already!`;
  }
  if (situation === "Planning a trip") {
    return nature === "Funny & Chill"
      ? `Alright, bags are mentally packed! Tell me where we're going.`
      : `Nice that we're finally planning this trip. Tell me what kind of place you're picturing.`;
  }
  if (situation === "First meeting") {
    return place === "Café"
      ? `Hi! Nice to finally meet you. I just grabbed a table here — grab whatever you feel like drinking.`
      : `Hi! Really nice meeting you ${atPlace}. Glad we both made it.`;
  }
  if (situation === "Late-night talk") {
    return `Everything gets so quiet after midnight. Tell me what's still on your mind.`;
  }
  if (relation === "Father") {
    return nature === "Strict & Honest"
      ? `Hey, sit down for a minute. Tell me how your day went.`
      : `Hey beta, good to talk! Hope you had a good day and ate on time.`;
  }
  if (relation === "Mother") {
    return `Hey! I was just thinking about you. Tell me how your day went — and whether you ate properly.`;
  }
  if (relation === "Brother / Sister") {
    return `Yo! Finally off your phone? Tell me what happened today.`;
  }
  if (relation === "Girlfriend" || relation === "Boyfriend") {
    return nature === "Sweet & Caring"
      ? `Hey you, missed talking to you today. Tell me everything about your day.`
      : `Hey! Finally free to chill and talk. How was today?`;
  }
  if (relation === "Best Friend") {
    return nature === "Funny & Chill"
      ? `Bro! Survived today or barely alive? Tell me what went down.`
      : `Hey! Good to catch up ${atPlace}. How's everything going?`;
  }
  return `Hey! Good to talk with you ${atPlace}. What's been going on?`;
}

// --- Accurate, Honest, Non-Nagging Reply Evaluator ---
export function evaluateUserChatReply(text: string, lastBotText = ""): ReplyFeedback {
  const trimmed = text.trim();
  const words = trimmed.split(/\s+/).filter(Boolean);
  const lower = trimmed.toLowerCase();

  // Check real common English grammar slips first
  const grammarFixes: Array<[RegExp, string]> = [
    [/\bi\s+(is|are)\b/i, "Use “I am” instead of “I is / I are”."],
    [/\b(he|she|it)\s+(don't|dont|do not|have)\b/i, "Use “doesn't” or “has” with he/she/it."],
    [/\bdidn't\s+(went|did|saw|ate|came|told|bought|took|got|slept)\b/i, "Use the base verb after “didn't” (like “didn't go” or “didn't see”)."],
    [/\bmore\s+(better|easier|faster|harder|worse)\b/i, "Drop “more” — just say “much better / easier / faster”."],
    [/\bi\s+am\s+agree\b/i, "Say simply “I agree” (no “am” needed)."],
    [/\bcan\s+able\s+to\b/i, "Use either “can” or “am able to”, not both together."],
    [/\bdiscuss\s+about\b/i, "Say “discuss it” directly without “about”."],
    [/\brevert\s+back\b|\breturn\s+back\b|\breply\s+back\b/i, "Drop “back” — “reply” or “return” already includes it."],
    [/\bvery\s+much\s+(good|nice|happy|tired|sad)\b/i, "Say “really good” or “very happy” instead of “very much”."],
    [/\byesterday\s+i\s+(go|come|eat|see|meet|buy)\b/i, "Use past tense for yesterday (went, came, ate, saw, met)."],
  ];

  for (const [pattern, tip] of grammarFixes) {
    if (pattern.test(lower)) {
      return {
        rating: "Can improve",
        note: "Clear meaning, quick grammar fix:",
        suggestion: tip,
      };
    }
  }

  // Context-aware check: short yes/no/time answers ARE totally natural when the bot asked a direct question!
  const botAskedQuestion = lastBotText.includes("?");
  const isNaturalShortAnswer =
    words.length <= 2 &&
    botAskedQuestion &&
    /^(yes|yeah|yep|no|nope|nah|maybe|sure|fine|good|great|spicy|sweet|light|coffee|tea|chai|home|hills|beach|morning|evening|yesterday|today)\b/i.test(lower);

  if (isNaturalShortAnswer) {
    return {
      rating: "Good",
      note: "Natural quick answer.",
    };
  }

  if (words.length <= 2) {
    return {
      rating: "Can improve",
      note: "A bit short — try replying in a full sentence.",
      suggestion: `Add a quick detail after “${trimmed}” so it sounds more complete.`,
    };
  }

  const hasConnector = /\b(because|so|but|although|when|while|after|before|actually|honestly|probably|maybe|since|though|really|feel|think|want|need|plan|hope)\b/i.test(lower);
  const startsUpper = /^[A-Z]/.test(trimmed);

  if (words.length >= 6 && hasConnector) {
    return {
      rating: "Great",
      note: "Smooth, natural sentence with clear context.",
    };
  }

  if (words.length >= 4) {
    return {
      rating: "Great",
      note: startsUpper ? "Clear and natural reply." : "Clear, natural everyday English.",
    };
  }

  return {
    rating: "Good",
    note: "Simple and easy to understand.",
  };
}

// --- Natural Real-World Reply Generator (No Stupid Repeated Questions!) ---
const IGNORE_WORDS = new Set([
  "i", "me", "my", "mine", "myself", "you", "your", "yours", "we", "our", "us", "they", "them", "their",
  "he", "him", "his", "she", "her", "it", "its", "this", "that", "these", "those", "am", "is", "are",
  "was", "were", "be", "been", "being", "have", "has", "had", "do", "does", "did", "done", "will", "would",
  "can", "could", "should", "shall", "may", "might", "must", "not", "no", "yes", "yeah", "yep", "nope",
  "ok", "okay", "sure", "fine", "good", "bad", "great", "nice", "really", "very", "just", "so", "too",
  "also", "then", "now", "here", "there", "about", "with", "for", "from", "into", "over", "under", "some",
  "any", "all", "much", "many", "more", "most", "less", "like", "want", "need", "know", "think", "feel",
  "feeling", "today", "yesterday", "tomorrow", "tonight", "because", "when", "what", "where", "why", "how",
  "going", "doing", "getting", "having", "making", "saying", "telling", "dont", "cant", "wont", "didnt",
  "im", "ive", "id", "thats", "whats", "lot", "bit", "little", "thing", "things", "something", "nothing",
  "actually", "honestly", "maybe", "always", "never", "still", "already", "please", "thanks", "thank",
  "hey", "hi", "hello", "bro", "dude", "sir", "mam", "maam", "time", "day", "night", "well", "better",
  "very", "much", "quite", "pretty", "kind", "sort", "tried", "trying", "went", "came", "made", "took",
]);

function extractTopic(text: string): string | null {
  const tokens = text
    .toLowerCase()
    .replace(/[^a-z\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !IGNORE_WORDS.has(w));
  if (!tokens.length) return null;
  return tokens[tokens.length - 1] ?? null;
}

function extractName(text: string): string | null {
  const m = text.match(/\b(?:my name is|i am|i'm|call me)\s+([A-Z]?[a-z]{2,18})\b/i);
  if (!m?.[1]) return null;
  const word = m[1];
  const skip = new Set([
    "good", "fine", "okay", "ok", "happy", "sad", "tired", "busy", "free", "here", "back", "done",
    "sorry", "ready", "hungry", "sleepy", "bored", "sick", "late", "early", "going", "doing", "working",
    "studying", "feeling", "looking", "trying", "getting", "from", "just", "very", "really", "not", "so",
    "great", "well", "angry", "upset", "stressed", "nervous", "excited", "alone", "home", "student",
    "having", "thinking", "planning", "waiting", "learning", "building", "making", "eating", "watching",
  ]);
  if (skip.has(word.toLowerCase())) return null;
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
}

function countConsecutiveBotQuestions(history: ChatMessage[]): number {
  let count = 0;
  for (let i = history.length - 1; i >= 0; i -= 1) {
    const m = history[i];
    if (!m || m.sender !== "bot") continue;
    if (m.text.trim().endsWith("?")) count += 1;
    else break;
  }
  return count;
}

function getLastBotText(history: ChatMessage[]): string {
  for (let i = history.length - 1; i >= 0; i -= 1) {
    if (history[i]?.sender === "bot") return history[i]!.text.toLowerCase();
  }
  return "";
}

function pickBest(
  options: Array<{ text: string; isQuestion?: boolean }>,
  used: Set<string>,
  avoidQuestion: boolean,
  seed: number,
): string {
  let pool = options.filter((o) => !used.has(o.text.trim().toLowerCase()));
  if (!pool.length) pool = options;
  if (avoidQuestion) {
    const statements = pool.filter((o) => !o.isQuestion && !o.text.trim().endsWith("?"));
    if (statements.length) pool = statements;
  }
  return pool[Math.abs(seed) % pool.length]!.text;
}

function applyNatureFlavor(reply: string, nature: BotNature, relation: BotRelation): string {
  // Subtle natural character coloring without breaking meaning
  if (relation === "Father" && nature !== "Strict & Honest" && !reply.toLowerCase().includes("beta") && reply.length < 72 && !reply.startsWith("Good") && !reply.startsWith("Beta")) {
    return reply;
  }
  return reply;
}

export function generateBotReply(
  userText: string,
  config: BotConfig,
  history: ChatMessage[] = [],
): string {
  const { relation, nature, situation } = config;
  const place = config.place ?? "Home";
  const trimmed = userText.trim();
  const lower = trimmed.toLowerCase();
  const words = lower.replace(/[^a-z0-9'\s]/g, " ").split(/\s+/).filter(Boolean);
  const used = new Set(history.filter((m) => m.sender === "bot").map((m) => m.text.trim().toLowerCase()));
  const lastBot = getLastBotText(history);
  // Real people don't ask a question in every single reply — if last bot turn asked a question, prefer a natural statement/reaction!
  const avoidQuestion = countConsecutiveBotQuestions(history) >= 1;
  const turnCount = history.filter((m) => m.sender === "user").length;
  const seed = trimmed.length * 7 + turnCount * 17 + relation.length;
  const topic = extractTopic(trimmed);

  // 1. GOODBYE / SLEEP
  if (/\b(bye|goodbye|good night|goodnight|see you|talk later|gotta go|ttyl|going to sleep|im going to sleep|i am going to sleep)\b/.test(lower)) {
    const opts =
      relation === "Mother" || relation === "Father"
        ? [
            { text: "Okay, get proper sleep and put the phone aside. We'll talk tomorrow." },
            { text: "Good night, take care of yourself." },
          ]
        : relation === "Girlfriend" || relation === "Boyfriend"
          ? [
              { text: "Good night! Get good rest, text me whenever you're up." },
              { text: "Okay, take care! Talk to you tomorrow." },
            ]
          : relation === "Doctor"
            ? [
                { text: "Take care, stay hydrated, and rest well. Come back if you don't feel better in two days." },
                { text: "Good talking to you. Follow your rest routine and look after yourself." },
              ]
            : [
                { text: "Alright, catch you later! Take care." },
                { text: "Good talking with you today. See you soon!" },
              ];
    return pickBest(opts, used, true, seed);
  }

  // 2. USER INTRODUCES NAME
  const name = extractName(trimmed);
  if (name && words.length <= 8) {
    const opts =
      relation === "Interviewer"
        ? [
            { text: `Nice to meet you, ${name}. Tell me about a project or skill you feel proud of.` },
            { text: `Welcome, ${name}. Walk me through what you've been working on lately.` },
          ]
        : relation === "Doctor"
          ? [{ text: `Nice to meet you, ${name}. Take your time and tell me what symptoms you're having.` }]
          : relation === "Teacher"
            ? [{ text: `Glad to have you here, ${name}. Show me the topic you want to clear up today.` }]
            : [
                { text: `Nice to meet you, ${name}! Really good talking to you.` },
                { text: `Hey ${name}, good to know you! Feel free to talk about whatever's on your mind.` },
              ];
    return pickBest(opts, used, avoidQuestion, seed);
  }

  // 3. USER ASKS ABOUT BOT'S IDENTITY OR ROLE
  if (/\b(who are you|what is your name|what's your name|whats your name|your name)\b/.test(lower)) {
    if (relation === "Best Friend") return "I'm your best friend, don't act like you forgot me already.";
    if (relation === "Girlfriend") return "Your girlfriend! Nice try acting forgetful.";
    if (relation === "Boyfriend") return "Your boyfriend, obviously. Don't tease me.";
    return `I'm your ${relation.toLowerCase()} here ${place === "Phone Call" ? "on the call" : `at ${place.toLowerCase()}`}.`;
  }

  // 4. USER DIRECTLY ANSWERS BOT'S PREVIOUS QUESTION (short yes/no/choice/duration)
  const isYes = /^(yes|yeah|yep|yup|ya|haan|sure|of course|definitely|i did|i do|i am|ok|okay|alright|right|true)\b/.test(lower) && words.length <= 5;
  const isNo = /^(no|nope|nah|not yet|not really|never|nothing|nothing much|i didn't|i don't|i haven't)\b/.test(lower) && words.length <= 5;
  const isDuration = /\b(\d+|one|two|three|four|five|few|couple)\s*(hour|hours|day|days|week|weeks|month|months|min|mins)\b|\bsince\s+(morning|yesterday|last night|evening)\b/.test(lower);

  if (isYes || isNo || isDuration) {
    if (/eat|ate|hungry|food|meal|lunch|dinner/.test(lastBot)) {
      if (isYes) return pickBest([{ text: "Good, I'm glad you ate properly. Skipping meals ruins your focus." }, { text: "Nice, good food always keeps your energy steady." }], used, true, seed);
      if (isNo) return pickBest([{ text: "Don't stay hungry — grab something quick right after this. Even fruit or toast helps." }, { text: "You really shouldn't skip meals. Go eat something warm soon." }], used, true, seed);
    }
    if (/sleep|slept|rest/.test(lastBot)) {
      if (isYes) return pickBest([{ text: "That's great. Good sleep fixes half the stress before the day even starts." }, { text: "Nice! You can really feel the difference when you rest well." }], used, true, seed);
      if (isNo) return pickBest([{ text: "No wonder you're feeling drained. Try shutting off screens 30 minutes early tonight." }, { text: "Late nights catch up fast. Take it a bit easy today so you don't burn out." }], used, true, seed);
    }
    if (/how long|since when|days|symptoms|fever|pain/.test(lastBot) && (isDuration || /\d+/.test(lower))) {
      return relation === "Doctor"
        ? pickBest([
            { text: "Okay, that helps me understand it clearly. Keep drinking warm water and avoid cold drinks or heavy oily food for two days." },
            { text: "Got it — that's still early enough to recover quickly with proper rest, fluids, and light home meals." },
          ], used, true, seed)
        : pickBest([{ text: "That's been going on for a bit. Take care of it early so it doesn't drag on." }], used, true, seed);
    }
    if (isYes) {
      return pickBest([
        { text: "Good to hear! That sounds like you're on the right track." },
        { text: "Nice, I'm glad that worked out well." },
        { text: "Awesome. Keep that momentum going." },
      ], used, true, seed);
    }
    if (isNo) {
      return pickBest([
        { text: "Totally fair, no rush at all." },
        { text: "That's completely okay. Take things at your own pace." },
        { text: "Got it. Sometimes keeping it simple is the best move anyway." },
      ], used, true, seed);
    }
  }

  // 5. SIMPLE GREETING
  if (words.length <= 3 && /^(hi+|hey+|hello+|yo+|namaste|good morning|good afternoon|good evening)\b/.test(lower)) {
    const opts =
      relation === "Best Friend"
        ? [{ text: "Hey! Good timing, I just got free." }, { text: "Yo! Good to hear from you." }]
        : relation === "Girlfriend" || relation === "Boyfriend"
          ? [{ text: "Hey you! Glad you messaged." }, { text: "Hi! Always makes my mood better hearing from you." }]
          : relation === "Doctor"
            ? [{ text: "Hello! Have a seat and tell me how you're feeling today." }]
            : relation === "Teacher"
              ? [{ text: "Hi! Good to see you. Tell me what we're working on today." }]
              : [{ text: "Hey! Good to talk with you today." }];
    return pickBest(opts, used, true, seed);
  }

  // 6. USER ASKS "HOW ARE YOU" / "WHAT ABOUT YOU"
  if (/\b(how are you|how r u|how's it going|how is your day|how was your day|what about you|and you\??|wbu|hbu)\b/.test(lower)) {
    const opts =
      relation === "Mother"
        ? [{ text: "I'm doing completely fine, don't worry about me. Just finished chores at home." }]
        : relation === "Father"
          ? [{ text: "I'm doing well! Quiet day here, everything's smooth." }]
          : relation === "Best Friend"
            ? [{ text: "Pretty chill today — honestly just relaxing and grabbing some chai." }, { text: "Doing good! Busy morning, finally free now." }]
            : relation === "Girlfriend" || relation === "Boyfriend"
              ? [{ text: "Much better now that we're talking. Today felt a little slow until now." }]
              : relation === "Chef"
                ? [{ text: "Busy in the kitchen, smells amazing in here! Always love cooking rush hour." }]
                : [{ text: "Doing really well today, thanks for asking!" }];
    return pickBest(opts, used, true, seed);
  }

  // 7. USER ASKS FOR A JOKE
  if (/\b(joke|make me laugh|something funny)\b/.test(lower)) {
    return pickBest([
      { text: "Why did the phone go to the eye doctor? Because it lost all its contacts." },
      { text: "Why was the math book always stressed? Because it had way too many problems." },
      { text: "Why don't skeletons fight each other? They don't have the guts." },
    ], used, true, seed);
  }

  // 8. USER APOLOGISES
  if (/\b(sorry|apologise|apologize|my fault|forgive|my mistake|messed up)\b/.test(lower)) {
    if (relation === "Girlfriend" || relation === "Boyfriend") {
      return pickBest([
        { text: "Thank you for saying that honestly. I'm not upset anymore — I just care that we talk things out." },
        { text: "I appreciate you owning up to it. We're totally fine, let's leave it behind us." },
      ], used, true, seed);
    }
    if (relation === "Father" || relation === "Mother") {
      return pickBest([
        { text: "Admitting a mistake takes courage. Don't feel bad now, just learn from it and move forward." },
      ], used, true, seed);
    }
    return pickBest([
      { text: "No hard feelings at all. Everyone slips up — what matters is you said it straight." },
      { text: "All good! Don't overthink it, we're completely fine." },
    ], used, true, seed);
  }

  // 9. USER SAYS THANKS / COMPLIMENT
  if (/\b(thank|thanks|thx|appreciate|grateful)\b/.test(lower)) {
    return pickBest([
      { text: "Anytime! Always happy to help." },
      { text: "No need to thank me — glad I could be here." },
      { text: "You're very welcome!" },
    ], used, true, seed);
  }

  // 10. USER ASKS A DIRECT QUESTION — GIVE A REAL, HELPFUL ANSWER!
  if (trimmed.endsWith("?") || /^(what|how|why|when|where|who|which|do you|are you|can you|will you|did you|should i|is it)\b/.test(lower)) {
    if (/\b(should i|what should i do|what do you suggest|advice|help me decide)\b/.test(lower)) {
      if (nature === "Strict & Honest" || relation === "Father" || relation === "Mentor") {
        return pickBest([
          { text: "Pick the option that helps your future self, not the easiest one for today. You already know which one that is." },
          { text: "Don't wait for the perfect moment — start small today and adjust as you go." },
        ], used, true, seed);
      }
      return pickBest([
        { text: "Go with the choice that gives you peace of mind. Even a small step forward beats staying stuck overthinking." },
        { text: "Try the simpler path first for a week. If it feels right, keep going; if not, you can always switch." },
      ], used, true, seed);
    }
    if (/\b(do you like|do you love|your favourite|your favorite)\b/.test(lower)) {
      return pickBest([
        { text: topic ? `Yeah, I really like ${topic} — always puts me in a good mood.` : "Yeah, I'm a big fan! Simple things like that make the day better." },
        { text: topic ? `Honestly, ${topic} is one of my favourites too.` : "Definitely, I enjoy it a lot." },
      ], used, true, seed);
    }
    if (/\b(can you help|help me)\b/.test(lower)) {
      return pickBest([
        { text: "Of course, I've got you. Tell me the exact part you need help with." },
        { text: "Sure thing! Explain what's going on and we'll figure it out together." },
      ], used, true, seed);
    }
    if (relation === "Doctor") {
      return pickBest([
        { text: "Yes, staying hydrated, eating light meals, and getting 7–8 hours of sleep help most mild issues settle quickly. If it doesn't improve in two days, get a proper checkup in person." },
        { text: "Rest is usually the best first step, along with warm water and avoiding stress or late-night screens." },
      ], used, true, seed);
    }
    if (relation === "Teacher") {
      return pickBest([
        { text: "The easiest trick is to explain the idea out loud in two simple lines. Once you can explain it simply, you really understand it." },
        { text: "Start with one small solved example first, then try a similar one on your own without looking." },
      ], used, true, seed);
    }
    if (relation === "Fitness Coach") {
      return pickBest([
        { text: "Keep it simple: 30 minutes of movement, good protein, plenty of water, and real sleep beat extreme routines every time." },
      ], used, true, seed);
    }
    return pickBest([
      { text: topic ? `Honestly, when it comes to ${topic}, keeping it simple and steady always works best.` : "Honestly, keeping things simple and trusting your own pace usually works best." },
      { text: "From my side, it sounds totally doable if you take it one step at a time." },
      { text: "I'd say go for it — you learn way more by trying than by worrying about it." },
    ], used, true, seed);
  }

  // 11. REAL-WORLD TOPIC + CHARACTER RESPONSES (Matched strictly to user's actual words!)
  // Health
  if (/\b(fever|headache|cold|cough|pain|sick|stomach|dizzy|medicine|doctor|hospital|throat|migraine|hurt|ache|weak|ill)\b/.test(lower)) {
    if (relation === "Doctor") {
      return pickBest([
        { text: topic ? `I hear you on the ${topic}. Drink warm water, eat light food, and rest your eyes today.` : "Drink plenty of fluids, take proper rest, and avoid heavy or spicy food today." },
        { text: "How many days has this been going on, and do you have any fever with it?", isQuestion: true },
        { text: "Give your body two calm days to recover. If it gets worse, please get an in-person checkup." },
      ], used, avoidQuestion, seed);
    }
    if (relation === "Mother") {
      return pickBest([
        { text: "Oh no, please stop everything and lie down for a bit. Drink warm water and don't skip your meal." },
        { text: "You don't take care of yourself properly. Rest well today and take medicine if it still hurts." },
      ], used, true, seed);
    }
    return pickBest([
      { text: "Oh man, that sounds really rough. Put your phone down for a bit, drink warm water, and get some rest." },
      { text: "Take care of yourself first — work and study can wait until you feel better." },
    ], used, true, seed);
  }

  // Studies / Exams
  if (/\b(exam|exams|study|studying|class|college|school|teacher|math|maths|physics|chemistry|english|homework|marks|result|test|jee|neet|notes|chapter|board|assignment)\b/.test(lower)) {
    if (relation === "Teacher") {
      return pickBest([
        { text: topic ? `Good focus on ${topic}. Break it into three small points and master one before moving to the next.` : "Break the chapter into short 25-minute blocks with a 5-minute break. Your memory holds way more that way." },
        { text: "Don't just read passively — close the book and write down two key lines from memory." },
        { text: "Which part of that topic still feels unclear to you?", isQuestion: true },
      ], used, avoidQuestion, seed);
    }
    if (relation === "Father" || relation === "Mentor") {
      return pickBest([
        { text: "Consistency beats last-night cramming every single time. Even two focused hours a day changes everything." },
        { text: "Good that you're taking it seriously. Stay steady and don't compare your pace with anyone else." },
      ], used, true, seed);
    }
    return pickBest([
      { text: topic ? `Man, ${topic} takes real focus, but you're putting in the hours and it'll pay off.` : "Exam season always feels intense, but taking short breaks keeps your head clear." },
      { text: "You've got this — finish one small target today and reward yourself with a proper break." },
    ], used, true, seed);
  }

  // Coding / Tech / App Building
  if (/\b(app|code|coding|bug|build|android|github|design|ui|feature|website|phone|laptop|project|update|error|fix)\b/.test(lower)) {
    if (relation === "Software Dev" || relation === "Mentor") {
      return pickBest([
        { text: "That's the real dev life — test one small piece at a time, fix the root cause, and keep the UI clean." },
        { text: topic ? `Working on ${topic} is super rewarding once it clicks. Keep it fast and simple for users.` : "Clean, fast apps always win over bloated ones. You're building real skill here." },
      ], used, true, seed);
    }
    return pickBest([
      { text: "That's genuinely cool that you're building that yourself. Most people only talk about ideas." },
      { text: "Fixing tricky bugs is annoying in the moment, but feels awesome once it runs smooth." },
    ], used, true, seed);
  }

  // Food & Drinks
  if (/\b(food|eat|eating|ate|hungry|chai|tea|coffee|lunch|dinner|breakfast|pizza|biryani|cook|cooking|dish|spicy|sweet|snack|maggi|momos|burger)\b/.test(lower)) {
    if (relation === "Chef") {
      return pickBest([
        { text: topic ? `${topic.charAt(0).toUpperCase() + topic.slice(1)} is a classic! A pinch of fresh spice at the end makes it unforgettable.` : "Simple fresh ingredients always beat complicated recipes. Good taste!" },
        { text: "Nothing lifts the mood faster than a hot plate of your favourite comfort food." },
      ], used, true, seed);
    }
    return pickBest([
      { text: topic ? `Okay, now you literally made me crave ${topic} too.` : "Good food and hot chai fix almost any rough day." },
      { text: "Solid choice! Enjoy it properly without rushing." },
    ], used, true, seed);
  }

  // Work / Interview / Career
  if (/\b(job|work|office|boss|salary|interview|resume|career|client|meeting|deadline|manager|company|placement|internship)\b/.test(lower)) {
    if (relation === "Interviewer" || situation === "Job interview") {
      return pickBest([
        { text: "That's a clear, grounded answer. I like how you explained the practical side." },
        { text: "Good point. Next, tell me how you handle a sudden change or pressure right before a deadline." },
        { text: "Strong clarity there. Real examples always stand out more than memorized lines." },
      ], used, true, seed);
    }
    if (relation === "Boss") {
      return pickBest([
        { text: "Got it — focus on finishing the core deliverable first, and flag me early if anything blocks you." },
        { text: "Appreciate the clear update. Keep things moving steadily." },
      ], used, true, seed);
    }
    return pickBest([
      { text: "Work pressure gets real sometimes, so make sure you switch off once your tasks are done." },
      { text: "Sounds like you're handling it smartly. Step by step gets the job done." },
    ], used, true, seed);
  }

  // Travel / Outing
  if (/\b(trip|travel|train|flight|hills|beach|goa|manali|hotel|ticket|visit|tour|journey|outing|weekend|park)\b/.test(lower)) {
    if (relation === "Travel Guide") {
      return pickBest([
        { text: "Great choice! Start early in the morning for the best views, pack light, and always try the local street food." },
        { text: "Leaving one free evening with zero plans usually ends up being the best memory of the whole trip." },
      ], used, true, seed);
    }
    return pickBest([
      { text: "A change of scenery resets your whole mind. That trip is going to feel amazing." },
      { text: "Sounds like a solid plan! Good company and good music on the way make it unforgettable." },
    ], used, true, seed);
  }

  // Fitness / Gym / Sports / Movies / Music / Games
  if (/\b(gym|workout|run|running|walk|fitness|exercise|cricket|football|match|movie|movies|song|songs|music|game|games|anime|book|read)\b/.test(lower)) {
    if (relation === "Fitness Coach") {
      return pickBest([
        { text: "Love that energy! Consistency beats intensity — showing up even on lazy days builds real strength." },
        { text: "Don't forget to stretch and drink water after. Your future self will thank you." },
      ], used, true, seed);
    }
    return pickBest([
      { text: topic ? `Honestly, ${topic} is one of the best ways to unwind after a long day.` : "That's a great way to recharge your brain." },
      { text: "Good taste! Everyone needs something fun like that to balance out daily grind." },
    ], used, true, seed);
  }

  // 12. EMOTIONS & FEELINGS
  if (/\b(love you|miss you|missed you|crush|hug|cute|date)\b/.test(lower)) {
    if (relation === "Girlfriend" || relation === "Boyfriend") {
      return pickBest([
        { text: "Aww, you literally just made my whole day. Missed you too." },
        { text: "You always know the exact right thing to say. Can't wait to hang out soon." },
      ], used, true, seed);
    }
    return pickBest([
      { text: "That's really sweet of you to say. Always glad we have this bond." },
    ], used, true, seed);
  }

  if (/\b(angry|mad|annoyed|irritated|hate|unfair|rude|fight|argued|argument|frustrated)\b/.test(lower)) {
    return pickBest([
      { text: "I totally get why that made you angry — that sounds genuinely unfair." },
      { text: "Vent it out here instead of holding it in. Take a minute to cool off before reacting to them." },
      { text: "Anyone would be frustrated in that situation. Don't let it ruin the rest of your evening." },
    ], used, true, seed);
  }

  if (/\b(sad|lonely|crying|cry|upset|down|depressed|heartbroken|miss home|alone|bad day|not good|hurting)\b/.test(lower)) {
    if (relation === "Mother" || relation === "Father") {
      return pickBest([
        { text: "You're never alone, beta. Rough days pass — take a deep breath and talk to me whenever it feels heavy." },
        { text: "It's okay to feel low sometimes. You don't have to pretend to be strong all the time with me." },
      ], used, true, seed);
    }
    return pickBest([
      { text: "I'm really sorry you're feeling that way right now. You don't have to fix everything today — I'm right here with you." },
      { text: "That sounds genuinely heavy. Take it slow tonight, drink some water, and let yourself breathe." },
      { text: "Rough days happen to all of us, and it doesn't erase how far you've come. I'm listening." },
    ], used, true, seed);
  }

  if (/\b(tired|exhausted|stressed|stress|overwhelmed|anxious|nervous|worried|busy|pressure|scared|stuck|tough|hard day)\b/.test(lower)) {
    return pickBest([
      { text: "You've been carrying a lot lately. Step away for 15 minutes, stretch, and let your mind reset." },
      { text: "One step at a time — looking at everything together makes it feel twice as heavy as it really is." },
      { text: "It's totally fine to pause when you're tired. Rest is part of getting things done." },
    ], used, true, seed);
  }

  if (/\b(bored|boring|nothing much|free|lazy|scrolling|timepass)\b/.test(lower)) {
    return pickBest([
      { text: "Slow days can actually be nice! Put on a good playlist, grab a snack, or step outside for ten minutes." },
      { text: "Haha, classic lazy day vibe. Honestly, doing nothing for a bit feels great sometimes." },
    ], used, true, seed);
  }

  if (/\b(happy|excited|awesome|amazing|great|won|passed|proud|good news|yay|super|glad|best day|cleared|selected|nice day|feeling good)\b/.test(lower)) {
    return pickBest([
      { text: "Yes!! I'm genuinely so happy for you — you worked hard and completely deserved that." },
      { text: "That's awesome news! Enjoy this moment properly, you earned it." },
      { text: "Love hearing you this upbeat! Days like this make all the effort worth it." },
    ], used, true, seed);
  }

  // 13. GROUNDED NATURAL CONTINUATION (Honors Nature + Relation + User's Topic, mostly natural statements!)
  const pool: Array<{ text: string; isQuestion?: boolean }> = [];
  if (topic) {
    pool.push(
      { text: `That actually makes a lot of sense about ${topic}. Glad you shared that.` },
      { text: `I hear you on ${topic} — sounds like it's been on your mind a fair bit.` },
      { text: `Honestly, you're handling the ${topic} part pretty well.` },
    );
    if (!avoidQuestion) {
      pool.push({ text: `How do you feel about how ${topic} is turning out?`, isQuestion: true });
    }
  }

  if (nature === "Funny & Chill") {
    pool.push(
      { text: "Haha, fair enough — honestly I respect that vibe." },
      { text: "Okay, that's actually pretty relatable. Life really keeps throwing plot twists." },
    );
  } else if (nature === "Strict & Honest") {
    pool.push(
      { text: "Fair point. Just stay focused on the main goal and don't get distracted." },
      { text: "Good. Clear thinking and small daily actions always beat overthinking." },
    );
  } else if (nature === "Calm & Wise") {
    pool.push(
      { text: "That's a very balanced way to look at it. Things always get clearer when you stay calm." },
      { text: "Everything falls into place when you stop rushing and focus on what you can control." },
    );
  } else if (nature === "Sweet & Caring") {
    pool.push(
      { text: "I really like talking with you like this. You always make things feel easy." },
      { text: "I'm always rooting for you — remember to be kind to yourself too." },
    );
  } else {
    pool.push(
      { text: "That makes total sense. Sounds like you have a good handle on it." },
      { text: "I get what you mean completely. Glad we're talking this through." },
      { text: "True, that's a solid point. Keep going at a pace that feels right for you." },
    );
    if (!avoidQuestion) {
      pool.push({ text: "What are you thinking of doing next?", isQuestion: true });
    }
  }

  return applyNatureFlavor(pickBest(pool, used, avoidQuestion, seed), nature, relation);
}
