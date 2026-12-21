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

  if (relation === "Doctor" || situation === "Health checkup") {
    return note
      ? `Hello, please sit down. I heard you came in about ${note.toLowerCase()}. How do you feel right now?`
      : `Hello, please sit down and relax. What brings you here today?`;
  }
  if (relation === "Teacher" || situation === "Study help") {
    return note
      ? `Hi! Let's look at ${note} together. Which part feels hard right now?`
      : `Hi! Good to see you. Which subject or topic do you need help with today?`;
  }
  if (relation === "Interviewer" || situation === "Job interview") {
    return nature === "Strict & Honest"
      ? `Thanks for coming. Tell me about yourself and one thing you made recently.`
      : `Welcome! Nice to meet you. Tell me a little about yourself first.`;
  }
  if (relation === "Boss") {
    return nature === "Strict & Honest"
      ? `Hey, quick check. How is your work going today?`
      : `Hey! Good to catch up. How is your work going this week?`;
  }
  if (relation === "Software Dev") {
    return `Hey! Taking a short break from coding. What are you working on today?`;
  }
  if (relation === "Fitness Coach") {
    return `Hey! Good to see you. How did you sleep last night?`;
  }
  if (relation === "Chef") {
    return `Welcome in! Are you hungry for something spicy, sweet, or light today?`;
  }
  if (relation === "Shopkeeper") {
    return `Hello! Welcome to the shop. What are you looking to buy today?`;
  }
  if (relation === "Travel Guide") {
    return `Hey! Ready to look around? Do you like quiet views, good food, or busy streets?`;
  }
  if (situation === "Saying sorry") {
    if (relation === "Girlfriend" || relation === "Boyfriend") {
      return `Hey… I was a bit hurt earlier. Tell me what you wanted to say.`;
    }
    return `Hey, I'm listening. Tell me honestly what happened.`;
  }
  if (situation === "Sharing good news") {
    return `You look really happy today! Tell me the good news!`;
  }
  if (situation === "Planning a trip") {
    return `Let's plan this trip! Do you want hills, a beach, or a new city?`;
  }
  if (situation === "First meeting") {
    return place === "Café"
      ? `Hi! Nice to finally meet you. What would you like to drink?`
      : `Hi! Nice to meet you here. How is your day going?`;
  }
  if (situation === "Late-night talk") {
    return `It's so quiet tonight. What are you thinking about?`;
  }
  if (relation === "Father") {
    return nature === "Strict & Honest"
      ? `Hey, how was your day? Did you finish your work today?`
      : `Hey beta, how was your day? Did you eat properly?`;
  }
  if (relation === "Mother") {
    return `Hey! I was just thinking about you. Did you eat properly today?`;
  }
  if (relation === "Brother / Sister") {
    return `Hey! What's up? Tell me what happened today.`;
  }
  if (relation === "Girlfriend" || relation === "Boyfriend") {
    return nature === "Sweet & Caring"
      ? `Hey you, I missed talking to you. How was your day?`
      : `Hey! Finally free to talk. How was your day?`;
  }
  if (relation === "Best Friend") {
    return nature === "Funny & Chill"
      ? `Hey! How was today — good or super tiring?`
      : `Hey! Good to talk. How is your day going?`;
  }
  return `Hey! Good to talk with you. What's on your mind today?`;
}

export function evaluateUserChatReply(text: string): ReplyFeedback {
  const trimmed = text.trim();
  const words = trimmed.split(/\s+/).filter(Boolean);
  const lower = trimmed.toLowerCase();

  if (words.length <= 2) {
    return {
      rating: "Can improve",
      note: "Very short reply — try writing a full line.",
      suggestion: `Add a few more words after “${trimmed}”.`,
    };
  }
  if (/\bi\s+(is|are)\b/i.test(lower)) {
    return {
      rating: "Can improve",
      note: "Clear meaning, small fix.",
      suggestion: "Say “I am” instead of “I is” or “I are”.",
    };
  }
  if (/\bdidn't\s+(went|did|saw|ate|came|told)\b/i.test(lower)) {
    return {
      rating: "Can improve",
      note: "Clear idea, small verb fix.",
      suggestion: "Use the simple verb after “didn't” (like “didn't go” or “didn't eat”).",
    };
  }
  if (/\bmore\s+better\b/i.test(lower)) {
    return {
      rating: "Can improve",
      note: "Easy to understand, cleaner way to say it.",
      suggestion: "Just say “much better” instead of “more better”.",
    };
  }
  if (words.length >= 6 && (trimmed.includes("?") || /\b(because|actually|really|think|feel|want|hope|glad|sorry|tired|happy|need|like)\b/i.test(lower))) {
    return {
      rating: "Great",
      note: trimmed.includes("?") ? "Very natural reply and a good question." : "Clear, simple, and natural English.",
    };
  }
  return {
    rating: "Good",
    note: "Clear and easy to understand.",
    suggestion: trimmed.includes("?") ? undefined : "Tip: Ask a short question back to keep the chat going.",
  };
}

// --- Helpers for accurate, simple, context-aware replies ---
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
]);

function pickFresh(candidates: string[], used: Set<string>, seed: number): string {
  const fresh = candidates.filter((c) => !used.has(c.trim().toLowerCase()));
  const pool = fresh.length ? fresh : candidates;
  return pool[Math.abs(seed) % pool.length]!;
}

function extractMainSubject(text: string): string | null {
  const clean = text.toLowerCase().replace(/[^a-z\s]/g, " ");
  const words = clean.split(/\s+/).filter((w) => w.length >= 3 && !IGNORE_WORDS.has(w));
  if (!words.length) return null;
  // Prefer the last meaningful word (usually the object in English: "I watched a movie", "I love cricket")
  return words[words.length - 1] ?? null;
}

function extractUserName(text: string): string | null {
  const m = text.match(/\b(?:my name is|i am|i'm|call me)\s+([A-Z]?[a-z]{2,18})\b/i);
  if (!m?.[1]) return null;
  const candidate = m[1];
  const bad = new Set([
    "good", "fine", "okay", "ok", "happy", "sad", "tired", "busy", "free", "here", "back", "done",
    "sorry", "ready", "hungry", "sleepy", "bored", "sick", "late", "early", "going", "doing", "working",
    "studying", "feeling", "looking", "trying", "getting", "from", "just", "very", "really", "not", "so",
    "great", "well", "angry", "upset", "stressed", "nervous", "excited", "alone", "home", "student",
  ]);
  if (bad.has(candidate.toLowerCase())) return null;
  return candidate.charAt(0).toUpperCase() + candidate.slice(1).toLowerCase();
}

function extractLocation(text: string): string | null {
  const m = text.match(/\b(?:i am from|i'm from|i live in|living in|staying in)\s+([A-Z]?[a-z]{3,20})\b/i);
  if (!m?.[1]) return null;
  const place = m[1];
  if (IGNORE_WORDS.has(place.toLowerCase())) return null;
  return place.charAt(0).toUpperCase() + place.slice(1);
}

function getLastBotMessage(history: ChatMessage[]): string {
  for (let i = history.length - 1; i >= 0; i -= 1) {
    if (history[i]?.sender === "bot") return history[i]!.text.toLowerCase();
  }
  return "";
}

function isSimpleYes(lower: string): boolean {
  return /^(yes|yeah|yep|yup|ya|haan|sure|of course|definitely|i did|i do|i am|ok|okay|alright|right|true)\b/.test(lower) && lower.split(/\s+/).length <= 5;
}

function isSimpleNo(lower: string): boolean {
  return /^(no|nope|nah|not yet|not really|never|nothing|nothing much|i didn't|i don't|i haven't|no not really)\b/.test(lower) && lower.split(/\s+/).length <= 5;
}

function isDurationReply(lower: string): boolean {
  return /\b(\d+|one|two|three|four|five|few|couple)\s*(hour|hours|day|days|week|weeks|month|months|min|mins|minute|minutes)\b|\bsince\s+(morning|yesterday|last night|evening|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/.test(lower);
}

/**
 * Generates a short, simple, human-sounding reply tailored directly to:
 * 1) What the user actually said right now
 * 2) What the bot just asked in the previous turn
 * 3) The chosen character (relation), nature, and place — without ever hijacking the user's message.
 */
export function generateBotReply(
  userText: string,
  config: BotConfig,
  history: ChatMessage[] = [],
): string {
  const { relation, nature } = config;
  const trimmed = userText.trim();
  const lower = trimmed.toLowerCase();
  const words = lower.replace(/[^a-z0-9'\s]/g, " ").split(/\s+/).filter(Boolean);
  const used = new Set(history.filter((m) => m.sender === "bot").map((m) => m.text.trim().toLowerCase()));
  const lastBot = getLastBotMessage(history);
  const turnCount = history.filter((m) => m.sender === "user").length;
  const seed = trimmed.length * 5 + turnCount * 13 + relation.length;
  const subject = extractMainSubject(trimmed);

  // --- 1. GOODBYE / GOING TO SLEEP ---
  if (/\b(bye|goodbye|good night|goodnight|see you|talk later|gotta go|ttyl|going to sleep|im going to sleep|i am going to sleep)\b/.test(lower)) {
    const pool =
      relation === "Mother" || relation === "Father"
        ? ["Okay, sleep well and take care! Talk tomorrow.", "Good night! Put your phone away and get good rest."]
        : relation === "Girlfriend" || relation === "Boyfriend"
          ? ["Good night! Text me when you wake up, okay?", "Okay, rest well! Talk to you soon."]
          : relation === "Doctor"
            ? ["Take care and get proper rest. Come back anytime if you need help.", "Good talking to you. Rest well and drink plenty of water."]
            : ["Okay, catch you later! Take care.", "Bye! Have a good rest and talk soon."];
    return pickFresh(pool, used, seed);
  }

  // --- 2. USER INTRODUCES THEIR NAME ---
  const userName = extractUserName(trimmed);
  if (userName && words.length <= 8) {
    const pool =
      relation === "Interviewer"
        ? [`Nice to meet you, ${userName}! Tell me what kind of work you enjoy doing.`, `Welcome, ${userName}. What is one thing you are really good at?`]
        : relation === "Teacher"
          ? [`Nice to meet you, ${userName}! Which topic do you want to work on today?`, `Glad to have you here, ${userName}. What should we study first?`]
          : relation === "Doctor"
            ? [`Nice to meet you, ${userName}. Tell me how you are feeling today.`, `Hello ${userName}, please relax. What problem are you having today?`]
            : [`Nice to meet you, ${userName}! How is your day going?`, `Hey ${userName}! Good to talk with you. What are you up to today?`];
    return pickFresh(pool, used, seed);
  }

  // --- 3. USER ASKS BOT'S NAME OR WHO THEY ARE ---
  if (/\b(what is your name|what's your name|whats your name|who are you|your name)\b/.test(lower)) {
    const roleLine =
      relation === "Best Friend"
        ? "I'm your best friend here to chat with you anytime! What's on your mind?"
        : relation === "Girlfriend"
          ? "I'm your girlfriend, obviously! Don't act like you forgot. How was your day?"
          : relation === "Boyfriend"
            ? "I'm your boyfriend! Did you really just ask me that? How are you doing?"
            : `I'm your ${relation.toLowerCase()} for today's chat. Tell me what you want to talk about!`;
    return roleLine;
  }

  // --- 4. USER SHARES WHERE THEY LIVE / ARE FROM ---
  const userPlace = extractLocation(trimmed);
  if (userPlace) {
    return pickFresh([
      `Oh nice, ${userPlace}! How is the weather there today?`,
      `${userPlace} sounds nice! What do you like most about living there?`,
      `Cool, ${userPlace}! Have you lived there for a long time?`,
    ], used, seed);
  }

  // --- 5. CONTEXTUAL FOLLOW-UP TO WHAT THE BOT JUST ASKED! ---
  if (isSimpleYes(lower) || isSimpleNo(lower) || isDurationReply(lower)) {
    const saidYes = isSimpleYes(lower);
    const saidNo = isSimpleNo(lower);

    if (/eat|ate|hungry|food|lunch|dinner|breakfast/.test(lastBot)) {
      if (saidYes) return pickFresh(["Nice! What did you eat?", "Good to hear! Was it home food or outside?"], used, seed);
      if (saidNo) return pickFresh(["Go eat something soon, don't stay hungry! What do you feel like eating?", "You shouldn't skip meals. Go grab a quick bite first!"], used, seed);
    }
    if (/sleep|slept|rest/.test(lastBot)) {
      if (saidYes) return pickFresh(["Nice! Good sleep makes the whole day better. What are your plans today?", "Glad you slept well! Feeling fresh today?"], used, seed);
      if (saidNo) return pickFresh(["Lack of sleep makes everything feel harder. Try to rest early tonight, okay?", "No wonder you feel tired. Did you stay up late on your phone or studying?"], used, seed);
    }
    if (/how long|since when|how many days/.test(lastBot) && (isDurationReply(lower) || /\d+/.test(lower))) {
      return relation === "Doctor"
        ? pickFresh(["Okay, thanks for telling me. Do you also have any fever, headache, or body pain?", "Got it. Have you taken any medicine for it yet?"], used, seed)
        : pickFresh(["That's quite a bit of time! Is it getting better now?", "Got it. What are you planning to do next about it?"], used, seed);
    }
    if (/medicine|doctor/.test(lastBot)) {
      if (saidYes) return pickFresh(["Good, keep taking rest and drink warm water. Do you feel any better now?", "Okay, give it a little time to work. Make sure you rest well."], used, seed);
      if (saidNo) return pickFresh(["If it still hurts tomorrow, please get it checked properly. Drink water and rest today.", "Okay, try taking some rest and warm water first. Tell me if it gets worse."], used, seed);
    }
    if (/water|stretch|workout|train/.test(lastBot)) {
      if (saidYes) return pickFresh(["Awesome! Keep that habit going. How does your body feel right now?", "Great job! Even small daily steps add up fast."], used, seed);
      if (saidNo) return pickFresh(["No worries, start with a quick 10-minute walk today. Ready to try?", "That's okay! Drink a glass of water right now and stretch your shoulders."], used, seed);
    }
    if (/finish|work|task|homework/.test(lastBot)) {
      if (saidYes) return pickFresh(["Nice work! Feels great to finish on time, right? What will you do now?", "Well done! Now you can relax without any stress."], used, seed);
      if (saidNo) return pickFresh(["No problem, just finish the easiest part first. How much is left?", "That's fine — take it one small step at a time. What's holding you up?"], used, seed);
    }
    if (/spicy|sweet|light|drink|order/.test(lastBot)) {
      return pickFresh(["Great choice! Coming right up. Do you want anything else with that?", "Nice pick! That always tastes good."], used, seed);
    }
    if (/hills|beach|mountain|city/.test(lastBot)) {
      if (saidYes || saidNo) return pickFresh(["Okay! Tell me one place you really want to visit this year.", "Fair enough! How many days off do you have for a trip?"], used, seed);
    }
    if (/joke|laugh/.test(lastBot) && saidYes) {
      return "Why did the student eat his homework? Because the teacher told him it was a piece of cake!";
    }
    if (saidYes) {
      return pickFresh([
        "Nice! Tell me a bit more about it.",
        "Good to hear! How did it go?",
        "Awesome! What happened next?",
        "Glad to hear that! What else is going on today?",
      ], used, seed);
    }
    if (saidNo) {
      return pickFresh([
        "That's totally okay! What do you want to talk about instead?",
        "No problem at all. How is the rest of your day going?",
        "Got it! Tell me what's on your mind right now.",
        "Fair enough. Anything fun happen today?",
      ], used, seed);
    }
  }

  // --- 6. GREETING ---
  if (words.length <= 3 && /^(hi+|hey+|hello+|yo+|namaste|good morning|good afternoon|good evening)\b/.test(lower)) {
    const pool =
      relation === "Doctor"
        ? ["Hello! Tell me how you are feeling today.", "Hi there! What health issue can I help you with?"]
        : relation === "Teacher"
          ? ["Hi! Good to see you. What do you want to study today?", "Hello! Do you have a question from class?"]
          : relation === "Girlfriend" || relation === "Boyfriend"
            ? ["Hey you! How is your day going?", "Hi! I'm happy you texted. What are you doing right now?"]
            : ["Hey! Good to hear from you. How's your day going?", "Hi! What's going on today?"];
    return pickFresh(pool, used, seed);
  }

  // --- 7. HOW ARE YOU / WHAT ABOUT YOU ---
  if (/\b(how are you|how r u|how's it going|how is your day|how was your day|what about you|and you\??|wbu|hbu)\b/.test(lower)) {
    const pool =
      relation === "Mother"
        ? ["I'm doing fine! Don't worry about me — how are you doing?", "All good at home. Tell me how your day went!"]
        : relation === "Father"
          ? ["I'm doing well! How is everything going on your side?", "All good here. Tell me how your week is going."]
          : relation === "Girlfriend" || relation === "Boyfriend"
            ? ["Much better now that we're talking! What are you up to?", "Doing good, just missed you a bit. How are you feeling?"]
            : relation === "Best Friend"
              ? ["Doing good, just chilling! Now tell me what's new with you.", "Pretty good today! What about you — busy or free?"]
              : relation === "Doctor"
                ? ["I'm doing well, thank you! Now tell me how you are feeling.", "Doing great, thanks. How is your health today?"]
                : ["I'm doing well, thanks for asking! How is your day going?", "Pretty good! What have you been doing today?"];
    return pickFresh(pool, used, seed);
  }

  // --- 8. JOKE REQUEST ---
  if (/\b(joke|make me laugh|something funny)\b/.test(lower)) {
    return pickFresh([
      "Why don't scientists trust atoms? Because they make up everything!",
      "Why did the phone wear glasses? Because it lost all its contacts!",
      "Why was the math book sad? Because it had too many problems!",
      "What do you call a bear with no teeth? A gummy bear!",
    ], used, seed);
  }

  // --- 9. APOLOGY ---
  if (/\b(sorry|apologise|apologize|my fault|forgive|my mistake|messed up)\b/.test(lower)) {
    if (relation === "Girlfriend" || relation === "Boyfriend") {
      return pickFresh([
        "Thank you for saying sorry. I'm not mad anymore — just tell me sooner next time, okay?",
        "It's okay, I appreciate you being honest with me. Let's forget it and smile.",
      ], used, seed);
    }
    return pickFresh([
      "It's okay, thanks for being honest. No hard feelings at all!",
      "Don't worry about it. Everyone makes mistakes — we're totally fine.",
      "Thanks for saying that. Let's move on and keep things good!",
    ], used, seed);
  }

  // --- 10. THANKS / COMPLIMENT ---
  if (/\b(thank|thanks|thx|appreciate|grateful)\b/.test(lower)) {
    return pickFresh([
      "You're welcome! Anytime you need me, just message.",
      "No problem at all! Glad I could help. What's next?",
      "Always happy to help! Anything else on your mind?",
    ], used, seed);
  }
  if (/\b(you are nice|you're nice|you are sweet|you're sweet|you are funny|you're funny|you are the best|good job|smart|helpful)\b/.test(lower)) {
    return pickFresh([
      "Aww, thank you! You're pretty nice yourself.",
      "Haha thanks! Glad you enjoy talking with me.",
      "That's really sweet of you to say!",
    ], used, seed);
  }

  // --- 11. ASKING FOR ADVICE / HELP ---
  if (/\b(what should i do|help me|give me advice|need advice|i don't know what to do|confused|can you help)\b/.test(lower)) {
    return pickFresh([
      subject ? `Tell me a bit more about ${subject}, and we'll find the easiest answer together.` : "Sure, I'm here to help! Tell me what's going on step by step.",
      "Take a deep breath first. What are your two main choices right now?",
      "Don't stress — tell me the full story and I'll give you my honest thought.",
    ], used, seed);
  }

  // --- 12. SPECIFIC TOPICS (ONLY when the USER actually mentions them!) ---
  if (/\b(fever|headache|cold|cough|pain|sick|stomach|dizzy|medicine|doctor|hospital|throat|migraine|hurt|ache|vomit|weak)\b/.test(lower)) {
    if (relation === "Doctor") {
      return pickFresh([
        subject ? `I see — how long have you had this ${subject}?` : "How long have you been feeling like this?",
        "Do you also have a fever or body ache along with this?",
        "Have you taken any medicine yet, or did it just start?",
        "Drink plenty of warm water and get proper rest today. Does it hurt more at night?",
      ], used, seed);
    }
    return pickFresh([
      "Oh no, please take care of yourself! Did you take any medicine or rest?",
      "That sounds really uncomfortable. Since when have you felt like this?",
      "Please rest and drink warm water. Have you seen a doctor yet?",
    ], used, seed);
  }

  if (/\b(exam|exams|study|studying|class|college|school|teacher|math|maths|physics|chemistry|english|homework|marks|result|test|jee|notes|chapter|board)\b/.test(lower)) {
    if (relation === "Teacher") {
      return pickFresh([
        subject ? `Good! Which part of ${subject} feels confusing to you?` : "Which part feels hardest right now?",
        "Don't try to finish everything at once. Pick one small topic and practice it for 20 minutes.",
        "You're doing well just by showing up. Tell me what you already understand about it.",
      ], used, seed);
    }
    return pickFresh([
      subject ? `Studying ${subject} takes patience, you've got this! How much is left?` : "Studies can get busy! Which subject are you working on right now?",
      "Take short breaks while studying so your brain stays fresh. When is your next test?",
      "You're working hard! Which topic feels easiest to finish today?",
    ], used, seed);
  }

  if (/\b(app|code|coding|bug|build|android|github|design|ui|feature|website|phone|laptop|project|update|error|fix)\b/.test(lower)) {
    return pickFresh([
      subject ? `Nice! How is your ${subject} going — almost ready?` : "Cool! What are you building or fixing right now?",
      "Fixing bugs takes patience, but it feels awesome once it works! What happened?",
      "Sounds like a fun project! What part are you working on right now?",
    ], used, seed);
  }

  if (/\b(food|eat|eating|ate|hungry|chai|tea|coffee|lunch|dinner|breakfast|pizza|biryani|cook|cooking|dish|spicy|sweet|snack|maggi|momos|burger)\b/.test(lower)) {
    if (relation === "Chef") {
      return pickFresh([
        subject ? `Great pick! Do you like your ${subject} mild or spicy?` : "Yum! Do you prefer spicy food or simple comfort food?",
        "Good food makes any day better! Do you like cooking at home too?",
      ], used, seed);
    }
    return pickFresh([
      subject ? `Ooh, ${subject} sounds so good! Now I'm hungry too.` : "That sounds tasty! Did you make it or order it?",
      "Good food and hot chai fix almost any mood! What's your favourite snack?",
      "Nice! Enjoy your food — don't eat too fast.",
    ], used, seed);
  }

  if (/\b(job|work|office|boss|salary|interview|resume|career|client|meeting|deadline|manager|company|money)\b/.test(lower)) {
    if (relation === "Interviewer") {
      return pickFresh([
        "That sounds good! Can you share one short real example?",
        "Nice answer. What is your biggest strength when working with a team?",
        "Makes sense! What do you hope to learn in this role?",
      ], used, seed);
    }
    return pickFresh([
      "Work can get busy fast! Is your workload okay this week?",
      "Hope everything goes smoothly with work! What's your main task today?",
      "Take it step by step and don't forget to take a breather.",
    ], used, seed);
  }

  if (/\b(trip|travel|train|flight|hills|beach|goa|manali|hotel|ticket|visit|tour|journey|outing|weekend|park)\b/.test(lower)) {
    return pickFresh([
      subject ? `${subject.charAt(0).toUpperCase() + subject.slice(1)} sounds super fun! When are you planning to go?` : "That sounds like a great trip! How many days are you planning?",
      "Going out for a change of air is the best! Who are you going with?",
      "Awesome! Are you keeping it chill or visiting lots of places?",
    ], used, seed);
  }

  if (/\b(buy|price|cost|shop|shirt|shoes|discount|budget|market|store|cheap|expensive)\b/.test(lower)) {
    return relation === "Shopkeeper"
      ? pickFresh(["We have great pieces in that range! What colour do you like?", "Good choice — solid quality too. Want to see one more option?"], used, seed)
      : pickFresh(["Sounds like a nice buy! Did you check a couple of options first?", "Nice! Was it within your budget?"], used, seed);
  }

  if (/\b(rain|raining|weather|cold|hot|winter|summer|sunny|heat)\b/.test(lower)) {
    return pickFresh([
      "The weather has been wild lately! Are you staying comfortable?",
      "Rainy or cool weather always makes chai taste even better, right?",
      "Hope the weather stays pleasant for you today!",
    ], used, seed);
  }

  if (/\b(sleep|sleepy|slept|nap|wake up|woke up|insomnia|late night)\b/.test(lower)) {
    return pickFresh([
      "Good sleep changes your whole mood! Did you get enough rest last night?",
      "If you feel sleepy, take a quick 20-minute nap — it really helps!",
      "Try putting your phone down a bit earlier tonight so you sleep deeply.",
    ], used, seed);
  }

  if (/\b(movie|movies|song|songs|music|cricket|football|match|game|games|minecraft|anime|book|books|read|reading|watch|watched)\b/.test(lower)) {
    return pickFresh([
      subject ? `Oh nice, I love ${subject}! Which one is your favourite?` : "Sounds fun! What have you been watching or listening to lately?",
      "That's a great way to relax! Would you recommend it?",
      "Nice taste! Tell me what you liked most about it.",
    ], used, seed);
  }

  // --- 13. EMOTIONS & FEELINGS ---
  if (/\b(love you|miss you|missed you|crush|hug|cute|date)\b/.test(lower)) {
    if (relation === "Girlfriend" || relation === "Boyfriend") {
      return pickFresh([
        "Aww, you just made me smile! I miss you too — what are you doing right now?",
        "You're the sweetest! Let's spend some good time together soon.",
        "Hearing that from you makes my whole day better!",
      ], used, seed);
    }
    return pickFresh([
      "That's really warm of you to say! Glad we can talk like this.",
      "Aww, that's so sweet! Hope you have a great day.",
    ], used, seed);
  }

  if (/\b(angry|mad|annoyed|irritated|hate|unfair|rude|fight|argued|argument|frustrated)\b/.test(lower)) {
    return pickFresh([
      "I can tell that really upset you. What happened?",
      "That does sound really frustrating. Take a breath and tell me the whole thing.",
      "Anyone would feel mad about that. Are you okay now?",
    ], used, seed);
  }

  if (/\b(sad|lonely|crying|cry|upset|down|depressed|heartbroken|miss home|alone|bad day|not good)\b/.test(lower)) {
    if (relation === "Mother" || relation === "Father") {
      return pickFresh([
        "I'm right here for you, don't feel alone. Tell me what's bothering you.",
        "Some days feel heavy, and that's okay. Talk to me — what happened?",
      ], used, seed);
    }
    return pickFresh([
      "I'm really sorry you're feeling down. Want to tell me what happened?",
      "Hey, it's okay to have a rough day. I'm right here listening.",
      "You don't have to keep it inside — tell me what's making you feel sad.",
    ], used, seed);
  }

  if (/\b(tired|exhausted|stressed|stress|overwhelmed|anxious|nervous|worried|busy|pressure|scared|stuck|tough|hard day)\b/.test(lower)) {
    return pickFresh([
      "Sounds like you had a really heavy day. Take a small break and breathe for a minute.",
      "Don't carry everything at once. What's the main thing worrying you right now?",
      "It's totally okay to feel tired. Rest for a bit — you don't have to do it all tonight.",
    ], used, seed);
  }

  if (/\b(bored|boring|nothing much|free|lazy|scrolling|timepass)\b/.test(lower)) {
    return pickFresh([
      "Same! Want to talk about movies, food, or plan something fun?",
      "When I'm bored, listening to music or going for a short walk helps a lot. What do you usually do?",
      "Let's fix that boredom — tell me one fun thing you want to do this week!",
    ], used, seed);
  }

  if (/\b(happy|excited|awesome|amazing|great|won|passed|proud|good news|yay|super|glad|best day|cleared|selected|nice day|feeling good)\b/.test(lower)) {
    return pickFresh([
      "That's awesome! I'm really happy for you — tell me more!",
      "Yay!! You earned that! How are you going to celebrate?",
      "Love seeing you so happy! What made today so good?",
    ], used, seed);
  }

  // --- 14. DIRECT USER QUESTIONS ---
  if (trimmed.endsWith("?") || /^(what|how|why|when|where|who|which|do you|are you|can you|will you|did you|should i)\b/.test(lower)) {
    if (/^why\b/.test(lower)) {
      return pickFresh([
        "Honestly, sometimes things just happen that way — what do you think the reason is?",
        "Good question! I think keeping things simple usually works best. What's your view?",
      ], used, seed);
    }
    if (/^(do you like|do you love|do you prefer)\b/.test(lower)) {
      return pickFresh([
        subject ? `Yes, I really like ${subject}! What about you?` : "Yes, definitely! Do you like it too?",
        subject ? `I'm a big fan of ${subject}! What's your favourite part?` : "Yeah, I enjoy it a lot! How about you?",
      ], used, seed);
    }
    if (/^(where|when)\b/.test(lower)) {
      return pickFresh([
        "Whenever you're free and relaxed — no rush! What time works best for you?",
        "Somewhere calm and comfortable sounds best to me. Any place you like?",
      ], used, seed);
    }
    return pickFresh([
      subject ? `Good question about ${subject}! I'd keep it simple and go with what feels right to you.` : "Good question! Honestly, go with whatever feels simplest and best for you.",
      "I think you already have a good sense of it — which option do you like more?",
      "If it were me, I'd try the easy step first and see how it goes. What do you think?",
    ], used, seed);
  }

  // --- 15. SMART, SIMPLE GENERAL REPLY (echoes user's own word naturally, never hijacks, never repeats!) ---
  const generalPool: string[] = [];
  if (subject) {
    generalPool.push(
      `Oh, ${subject}! Tell me a bit more about that.`,
      `Nice — how is ${subject} going for you?`,
      `I see what you mean about ${subject}. How do you feel about it?`,
      `Wait, really? What happened with ${subject}?`,
    );
  }
  if (nature === "Funny & Chill") {
    generalPool.push(
      "Haha, no way! Tell me the rest of the story.",
      "Okay, that's interesting! What happened after that?",
    );
  } else if (nature === "Strict & Honest") {
    generalPool.push(
      "Got it. So what is your next clear step?",
      "Makes sense. Are you happy with how it's going?",
    );
  } else if (nature === "Sweet & Caring") {
    generalPool.push(
      "I'm glad you told me that! How are you feeling now?",
      "I always love hearing about your day. Tell me more!",
    );
  } else {
    generalPool.push(
      "That makes sense! Tell me a little more.",
      "I get you. How do you feel about it now?",
      "Interesting! What are you planning to do next?",
      "Good to know! Anything else happen today?",
    );
  }
  return pickFresh(generalPool, used, seed);
}
