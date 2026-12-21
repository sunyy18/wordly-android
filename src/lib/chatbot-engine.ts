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
      ? `Hello, please have a seat. I see you came in about ${note.toLowerCase()}. How are you feeling right now?`
      : `Hello, please sit down and relax. What brings you to the ${place === "Clinic" ? "clinic" : "checkup"} today?`;
  }
  if (relation === "Teacher" || situation === "Study help") {
    return note
      ? `Hi! Let's look at ${note} together. Tell me which part feels confusing.`
      : `Hi! Good to see you here at ${place.toLowerCase()}. Which topic or question do you want help with today?`;
  }
  if (relation === "Interviewer" || situation === "Job interview") {
    return nature === "Strict & Honest"
      ? `Thanks for coming in. Let's keep it simple — tell me about yourself and one thing you built recently.`
      : `Welcome! Glad to meet you today. Tell me a bit about yourself and what kind of work you enjoy.`;
  }
  if (relation === "Boss") {
    return nature === "Strict & Honest"
      ? `Hey, quick check-in. How is your current task going, and do you need anything from me?`
      : `Hey! Glad we caught up at the ${place.toLowerCase()}. How is your work going this week?`;
  }
  if (relation === "Software Dev") {
    return `Hey! Taking a small break from coding. What are you building or fixing right now?`;
  }
  if (relation === "Fitness Coach") {
    return `Hey! Good energy today. How did you sleep, and are we training light or going hard today?`;
  }
  if (relation === "Chef") {
    return `Welcome in! Everything smells fresh today. Are you hungry for something spicy, sweet, or light?`;
  }
  if (relation === "Shopkeeper") {
    return `Hello! Welcome to the shop. What are you looking for today?`;
  }
  if (relation === "Travel Guide") {
    return `Hey there! Ready to explore? Tell me if you want quiet views, local food, or famous spots first.`;
  }
  if (situation === "Saying sorry") {
    if (relation === "Girlfriend" || relation === "Boyfriend") {
      return nature === "Strict & Honest"
        ? `Hey. I was honestly hurt earlier, so tell me what you want to say.`
        : `Hey… I'm glad you came to talk. I was a little upset, so tell me what happened.`;
    }
    if (relation === "Father" || relation === "Mother") {
      return `Come sit here. Tell me honestly what happened — I'm listening.`;
    }
    return `Hey, I'm here. Things felt a bit tense earlier, so talk to me.`;
  }
  if (situation === "Sharing good news") {
    if (relation === "Mother" || relation === "Father") {
      return `You look really happy today! Tell me the good news right now.`;
    }
    return `Wait, why are you smiling like that? Tell me the good news!`;
  }
  if (situation === "Planning a trip") {
    return nature === "Funny & Chill"
      ? `Okay, I'm already excited! Where are we going and what's the budget?`
      : `Let's plan this trip properly. Do you want mountains, a beach, or a new city?`;
  }
  if (situation === "First meeting") {
    return place === "Café"
      ? `Hi! Nice to finally meet you. This café is really nice — what are you getting?`
      : `Hi! Nice to meet you at the ${place.toLowerCase()}. How was your day so far?`;
  }
  if (situation === "Late-night talk") {
    return `It's so quiet tonight. What's still running through your mind?`;
  }
  if (relation === "Father") {
    return nature === "Strict & Honest"
      ? `Hey, how did your day go? Did you finish your work on time?`
      : `Hey beta, how was your day? Did you eat properly?`;
  }
  if (relation === "Mother") {
    return `Hey! I was just thinking about you. How was your day — tell me everything.`;
  }
  if (relation === "Brother / Sister") {
    return `Yo! Don't act busy — what happened today?`;
  }
  if (relation === "Girlfriend" || relation === "Boyfriend") {
    return nature === "Sweet & Caring"
      ? `Hey you, I missed talking to you. How was your day?`
      : `Hey! Finally free to chat. Tell me how your day went.`;
  }
  if (relation === "Best Friend") {
    return nature === "Funny & Chill"
      ? `Yo! Survived today or barely hanging on? Tell me what happened.`
      : `Hey! Good to see you at the ${place.toLowerCase()}. How's everything going?`;
  }
  return `Hey! Glad we're talking. What's on your mind today?`;
}

export function evaluateUserChatReply(text: string): ReplyFeedback {
  const trimmed = text.trim();
  const words = trimmed.split(/\s+/).filter(Boolean);
  const lower = trimmed.toLowerCase();

  if (words.length <= 2) {
    return {
      rating: "Can improve",
      note: "A bit short — try writing a full line.",
      suggestion: `Add a quick reason or detail after “${trimmed}”.`,
    };
  }
  if (/\bi\s+(is|are)\b/i.test(lower)) {
    return {
      rating: "Can improve",
      note: "Clear idea, tiny grammar fix.",
      suggestion: "Use “I am” instead of “I is / I are”.",
    };
  }
  if (/\bdidn't\s+(went|did|saw|ate|came)\b/i.test(lower)) {
    return {
      rating: "Can improve",
      note: "Easy to understand, small tense fix.",
      suggestion: "Use the base verb after “didn't” (like “didn't go” or “didn't see”).",
    };
  }
  if (/\bmore\s+better\b/i.test(lower)) {
    return {
      rating: "Can improve",
      note: "Clear meaning, cleaner phrasing available.",
      suggestion: "Just say “much better” instead of “more better”.",
    };
  }
  if (words.length >= 6 && (trimmed.includes("?") || /\b(because|actually|honestly|really|think|feel|want|hope|glad|sorry|tired|happy|need)\b/i.test(lower))) {
    return {
      rating: "Great",
      note: trimmed.includes("?") ? "Natural reply and a great follow-up question." : "Natural, clear, and easy to follow.",
    };
  }
  return {
    rating: "Good",
    note: "Clear and natural reply.",
    suggestion: trimmed.includes("?") ? undefined : "Tip: Asking a short question back keeps chats flowing.",
  };
}

// --- Topic & Feeling Extraction (simple, grounded, zero repetition!) ---
const STOP_TOPIC_WORDS = new Set([
  "i", "me", "my", "mine", "you", "your", "we", "our", "they", "them", "he", "she", "it", "this", "that",
  "am", "is", "are", "was", "were", "be", "been", "being", "have", "has", "had", "do", "does", "did",
  "will", "would", "can", "could", "should", "may", "might", "must", "shall", "not", "no", "yes", "yeah",
  "okay", "ok", "hey", "hi", "hello", "good", "bad", "fine", "great", "nice", "really", "very", "just",
  "so", "too", "also", "then", "now", "here", "there", "about", "with", "for", "from", "into", "over",
  "under", "some", "any", "all", "much", "many", "more", "most", "very", "like", "want", "need", "know",
  "think", "feel", "feeling", "today", "yesterday", "tomorrow", "because", "when", "what", "where", "why",
  "how", "going", "doing", "getting", "having", "making", "saying", "telling", "been", "dont", "cant",
  "wont", "im", "ive", "its", "thats", "lot", "bit", "little", "thing", "things", "something", "nothing",
]);

function extractFocusWord(text: string): string | null {
  const tokens = text
    .toLowerCase()
    .replace(/[^a-z\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !STOP_TOPIC_WORDS.has(w));
  if (!tokens.length) return null;
  // Pick the most meaningful non-stop word (slightly favoring nouns/longer content words)
  return tokens.sort((a, b) => b.length - a.length)[0] ?? null;
}

function pickFresh(candidates: string[], usedBotReplies: Set<string>, seed: number): string {
  const fresh = candidates.filter((c) => !usedBotReplies.has(c.toLowerCase()));
  const pool = fresh.length ? fresh : candidates;
  return pool[Math.abs(seed) % pool.length]!;
}

type DetectedIntent =
  | "bye"
  | "greeting"
  | "howAreYou"
  | "health"
  | "study"
  | "coding"
  | "food"
  | "work"
  | "travel"
  | "shopping"
  | "apology"
  | "thanks"
  | "stressed"
  | "sad"
  | "angry"
  | "happy"
  | "bored"
  | "love"
  | "question"
  | "shortYesNo"
  | "general";

function detectIntent(text: string): DetectedIntent {
  const clean = text.trim();
  const lower = clean.toLowerCase();
  const words = lower.split(/\s+/).filter(Boolean);

  if (/\b(bye|goodbye|good night|goodnight|see you|talk later|gotta go|ttyl)\b/.test(lower)) return "bye";
  if (words.length <= 3 && /^(hi|hey|hello|yo|hii+|heyy+|namaste|good morning|good evening)\b/.test(lower)) return "greeting";
  if (/\b(how are you|how r u|how's your day|how is your day|what about you|and you\?|wbu|hbu)\b/.test(lower)) return "howAreYou";
  if (/\b(sorry|apologise|apologize|my fault|forgive|my mistake|messed up)\b/.test(lower)) return "apology";
  if (/\b(thank|thanks|thx|appreciate|grateful)\b/.test(lower)) return "thanks";
  if (/\b(fever|headache|cold|cough|pain|sick|stomach|dizzy|medicine|doctor|hospital|sleep|throat|tired eyes|migraine|hurt|ache)\b/.test(lower)) return "health";
  if (/\b(exam|study|studying|class|college|school|teacher|math|physics|chemistry|english|homework|marks|result|test|jee|notes|chapter)\b/.test(lower)) return "study";
  if (/\b(app|code|coding|bug|build|android|github|design|ui|feature|website|phone|laptop|project|update|error|fix)\b/.test(lower)) return "coding";
  if (/\b(food|eat|eating|hungry|chai|tea|coffee|lunch|dinner|breakfast|pizza|biryani|cook|cooking|dish|spicy|sweet|snack|cafe|restaurant)\b/.test(lower)) return "food";
  if (/\b(job|work|office|boss|salary|interview|resume|career|client|meeting|deadline|manager|company|team)\b/.test(lower)) return "work";
  if (/\b(trip|travel|train|flight|hills|beach|goa|manali|city|hotel|ticket|place|visit|explore|tour|journey)\b/.test(lower)) return "travel";
  if (/\b(buy|price|cost|shop|shirt|shoes|discount|budget|market|store|cheap|expensive)\b/.test(lower)) return "shopping";
  if (/\b(love you|miss you|missed you|cute|date|crush|heart|special|hugging|hug)\b/.test(lower)) return "love";
  if (/\b(angry|mad|annoyed|irritated|furious|hate|unfair|rude|frustrated)\b/.test(lower)) return "angry";
  if (/\b(sad|lonely|crying|upset|hurt|down|depressed|heartbroken|miss home|alone)\b/.test(lower)) return "sad";
  if (/\b(tired|exhausted|stressed|stress|overwhelmed|anxious|nervous|worried|busy|pressure|burned out|burnout|scared|stuck)\b/.test(lower)) return "stressed";
  if (/\b(bored|boring|nothing much|free|lazy|scrolling|timepass)\b/.test(lower)) return "bored";
  if (/\b(happy|excited|awesome|amazing|great|won|passed|proud|good news|yay|super|glad|best day|cleared|selected)\b/.test(lower)) return "happy";
  if (clean.endsWith("?") || /^(what|how|why|when|where|who|which|do you|are you|can you|will you|did you|should i)\b/.test(lower)) return "question";
  if (words.length <= 2 && /^(yes|yeah|yep|yup|no|nope|nah|maybe|ok|okay|sure|fine|good|nothing|idk)\.?$/.test(lower)) return "shortYesNo";
  return "general";
}

function getCharacterTonePrefix(relation: BotRelation, nature: BotNature): string {
  if (relation === "Best Friend" && nature === "Funny & Chill") return "Haha, ";
  if (relation === "Father" && nature !== "Strict & Honest") return "Beta, ";
  if (relation === "Doctor") return "";
  return "";
}

export function generateBotReply(
  userText: string,
  config: BotConfig,
  history: ChatMessage[] = [],
): string {
  const { relation, nature, situation } = config;
  const place = config.place ?? "Home";
  const usedReplies = new Set(
    history.filter((m) => m.sender === "bot").map((m) => m.text.trim().toLowerCase()),
  );
  const turnCount = history.filter((m) => m.sender === "user").length;
  const seed = userText.length * 3 + turnCount * 11 + relation.length;
  const intent = detectIntent(userText);
  const focus = extractFocusWord(userText);
  const prefix = getCharacterTonePrefix(relation, nature);

  // 1. Goodbye
  if (intent === "bye") {
    const pool =
      relation === "Mother" || relation === "Father"
        ? ["Okay, take care and rest well. Message me when you're free.", "Good talking to you! Eat on time and sleep well."]
        : relation === "Girlfriend" || relation === "Boyfriend"
          ? ["Okay, talk soon! Text me when you're free.", "Aww okay, take care of yourself. Catch you later!"]
          : relation === "Doctor"
            ? ["Take care, rest well, and come back if you still feel uneasy.", "Good talking to you. Follow your rest routine and stay hydrated."]
            : ["Alright, catch you later! Take care.", "Nice talking to you! Message anytime."];
    return pickFresh(pool, usedReplies, seed);
  }

  // 2. Greeting
  if (intent === "greeting") {
    const pool =
      relation === "Doctor"
        ? ["Hello! Tell me how you've been feeling today.", "Hi there. What symptoms or health questions do you have today?"]
        : relation === "Teacher"
          ? ["Hi! Ready to dive in? What are we working on today?", "Hello! Tell me what topic you want to make easier today."]
          : relation === "Girlfriend" || relation === "Boyfriend"
            ? ["Hey you! Tell me how your day is going.", "Hi! I was waiting for your text. What's up?"]
            : relation === "Shopkeeper"
              ? ["Hello! Come in — tell me what you're looking to buy today.", "Hi! Let me know what item you need and your budget."]
              : ["Hey! Good to hear from you. What's going on today?", "Hi! How has your day been so far?"];
    return pickFresh(pool, usedReplies, seed);
  }

  // 3. Asking how the bot is doing
  if (intent === "howAreYou") {
    const pool =
      relation === "Doctor"
        ? ["I'm doing well, thanks for asking! Now tell me about you — how is your health?", "Doing great, thank you. More importantly, how are you feeling today?"]
        : relation === "Teacher"
          ? ["I'm doing well, thanks! How is your study routine going this week?", "All good here! Tell me what you've been learning lately."]
          : relation === "Mother"
            ? ["I'm fine, don't worry about me! Tell me if you ate properly today.", "All good at home. How are you doing — getting enough sleep?"]
            : relation === "Father"
              ? ["I'm doing well! How are things on your side?", "All good here. Tell me how your week is going."]
              : relation === "Best Friend"
                ? ["Pretty good, just chilling! Now spill what's going on with you.", "Surviving the day like always. What's the latest with you?"]
                : relation === "Girlfriend" || relation === "Boyfriend"
                  ? ["Better now that we're talking! Tell me about your day.", "Doing good, just missed chatting with you. How's your mood?"]
                  : relation === "Chef"
                    ? ["Busy in the kitchen, loving it! What are you craving to eat today?", "Doing great, fresh food on the stove. Are you hungry?"]
                    : ["I'm doing really well, thanks for asking! How about you?", "Pretty good today! What's been keeping you busy?"];
    return pickFresh(pool, usedReplies, seed);
  }

  // 4. Health & Doctor
  if (intent === "health" || relation === "Doctor") {
    if (relation === "Doctor") {
      const pool = [
        focus ? `Got it — how long have you had this ${focus}, and does anything make it better?` : "How long have you been feeling like this?",
        "Are you drinking enough water and getting at least seven hours of sleep?",
        "Does it bother you more in the morning or at night?",
        "Have you taken any medicine yet, or did this just start today?",
        "Make sure you rest your eyes and eat light home food today. Do you have any fever too?",
        "Take it easy for a couple of days. Tell me if there is any other discomfort.",
      ];
      return pickFresh(pool, usedReplies, seed);
    }
    const pool = [
      "Oh no, please don't ignore your health. Did you take rest or drink warm water?",
      "That doesn't sound good at all. Have you seen a doctor or taken a break yet?",
      "Take a real break from screens and lie down for a bit. Since when have you felt this way?",
      "Please take care of yourself first — everything else can wait. How bad is it right now?",
    ];
    return pickFresh(pool, usedReplies, seed);
  }

  // 5. Study / Exams / Teacher
  if (intent === "study" || relation === "Teacher") {
    if (relation === "Teacher") {
      const pool = [
        focus ? `Good start with ${focus}. Tell me in one simple line what confuses you most.` : "Good question. Which exact step feels tricky to you?",
        "Break it into one small part first instead of doing the whole chapter at once. Want to try one example?",
        "You're closer than you think. Explain it to me in your own simple words.",
        "Smart effort! Let's review the basics for two minutes so it clicks fast.",
        "Don't memorize blindly — think about why it works. What do you remember so far?",
        "Nice progress today. What's the next topic you want to cover?",
      ];
      return pickFresh(pool, usedReplies, seed);
    }
    const pool = [
      focus ? `Studying ${focus} can feel heavy, but short 25-minute sessions really help. How much is left?` : "Exams can feel heavy, right? Which subject are you working on right now?",
      "Take it one topic at a time — don't try to finish everything in one night. What's your next goal?",
      "You've been putting in real effort. Which chapter feels easiest to knock out first?",
      "A quick five-minute break helps your brain remember way better. How confident do you feel so far?",
    ];
    return pickFresh(pool, usedReplies, seed);
  }

  // 6. Coding / App / Tech / Software Dev
  if (intent === "coding" || relation === "Software Dev") {
    const pool = [
      focus ? `Nice! What's happening with ${focus} right now — building something new or fixing a bug?` : "Cool! Are you adding a new feature or hunting down a tricky bug?",
      "Shipping small clean updates always beats changing everything at once. What broke or worked best?",
      "Honestly, half of coding is just testing one small step at a time. Want to walk me through it?",
      "That sounds like a solid project. What part are you most proud of so far?",
      "Keep the UI clean and fast — users feel that right away. What's next on your list?",
    ];
    return pickFresh(pool, usedReplies, seed);
  }

  // 7. Food / Cooking / Chef
  if (intent === "food" || relation === "Chef") {
    if (relation === "Chef") {
      const pool = [
        focus ? `Ooh, ${focus}! Good choice — do you like it mild or extra spicy?` : "Great taste! Do you like bold spices or simple comfort flavours?",
        "Fresh ingredients make even a 10-minute dish taste amazing. Do you enjoy cooking at home too?",
        "Coming right up! Would you pair that with hot chai or something cold?",
        "Nothing beats a warm homemade meal after a long day. What's your all-time favourite dish?",
      ];
      return pickFresh(pool, usedReplies, seed);
    }
    const pool = [
      "Now you're making me hungry too! What's your favourite thing to eat?",
      "Hot chai and good snacks can fix almost any mood. Did you eat already?",
      "Sounds tasty! Are you cooking it yourself or heading out to eat?",
      "Good food always lifts the mood. What did you have today?",
    ];
    return pickFresh(pool, usedReplies, seed);
  }

  // 8. Work / Boss / Interviewer
  if (intent === "work" || relation === "Interviewer" || relation === "Boss" || situation === "Job interview") {
    if (relation === "Interviewer" || situation === "Job interview") {
      const pool = [
        focus ? `Interesting point about ${focus}. Can you give me one short real example?` : "That's clear. Can you share one real example from your experience?",
        "Good answer. How do you stay calm when a deadline suddenly gets tighter?",
        "What's one skill you improved recently, and how did you learn it?",
        "If you join a new team, what helps you settle in during the first week?",
        "Makes sense. Do you have any questions for me about the role?",
      ];
      return pickFresh(pool, usedReplies, seed);
    }
    const pool = [
      "Good update. What's the one thing blocking you right now, if anything?",
      "Keep it focused on the top priority first — the rest can wait till tomorrow.",
      "Appreciate the honesty. What timeline feels realistic for wrapping this up?",
      "Solid work so far. Let me know if you need support from the rest of the team.",
    ];
    return pickFresh(pool, usedReplies, seed);
  }

  // 9. Travel / Trip / Travel Guide
  if (intent === "travel" || relation === "Travel Guide" || situation === "Planning a trip") {
    const pool = [
      focus ? `${focus.charAt(0).toUpperCase() + focus.slice(1)} sounds awesome! How many days are you planning for?` : "Sounds like a fun trip! How many days do you have in mind?",
      "Are you thinking of a relaxed trip with slow mornings, or packing in lots of spots?",
      "Early morning starts beat the crowd and give the best views. Who all are coming along?",
      "Keep the bags light and leave room for local street food! What's your dream stop?",
    ];
    return pickFresh(pool, usedReplies, seed);
  }

  // 10. Shopping / Shopkeeper
  if (intent === "shopping" || relation === "Shopkeeper") {
    const pool = [
      focus ? `We have really nice options for ${focus}. What colour or budget are you looking at?` : "Sure thing! Tell me your budget and what style you like.",
      "That one is super popular right now — good quality and lasts long. Want to check another colour?",
      "I can give you a fair deal if you like it. Anything else on your list today?",
      "Take your time and look around — tell me if you want a simpler or brighter piece.",
    ];
    return pickFresh(pool, usedReplies, seed);
  }

  // 11. Fitness Coach specific voice
  if (relation === "Fitness Coach") {
    const pool = [
      "Love that! Even 20 minutes of movement changes your whole mood. Did you stretch today?",
      "Water, sleep, and steady habits beat crazy workouts every time. How's your energy level?",
      "Nice work! Consistency is the real secret — what's your main fitness goal right now?",
      "Don't skip rest days either, that's when your body actually gets stronger.",
    ];
    return pickFresh(pool, usedReplies, seed);
  }

  // 12. Feelings: Apology
  if (intent === "apology") {
    if (relation === "Girlfriend" || relation === "Boyfriend") {
      return pickFresh([
        "Thank you for saying that honestly. I'm not mad anymore — just talk to me sooner next time, okay?",
        "I appreciate you owning it. We're totally okay now — let's make the rest of the day good.",
        "That means a lot to me. Let's put it behind us and reset.",
      ], usedReplies, seed);
    }
    return pickFresh([
      `${prefix}Thanks for being straight with me. No hard feelings at all.`,
      "I respect you saying that openly. Let's move forward fresh.",
      "All good! Everyone slips up sometimes — what matters is how you handle it.",
    ], usedReplies, seed);
  }

  // 13. Feelings: Thanks
  if (intent === "thanks") {
    return pickFresh([
      "Anytime! Always happy to help you out.",
      "No need to thank me — that's what I'm here for. What's next?",
      "Glad it helped! Tell me if anything else is on your mind.",
    ], usedReplies, seed);
  }

  // 14. Feelings: Stressed / Tired
  if (intent === "stressed") {
    if (relation === "Mother") {
      return pickFresh([
        "You work too hard without resting. Drink some water, take a small break, and breathe.",
        "Don't carry everything in your head at once. Eat something warm and tell me what's stressing you most.",
      ], usedReplies, seed);
    }
    if (relation === "Father") {
      return pickFresh([
        "Take a deep breath, beta. One tough day doesn't stop your progress — just focus on one small step.",
        "Don't panic over everything together. Pick the smallest task first and finish that.",
      ], usedReplies, seed);
    }
    if (relation === "Girlfriend" || relation === "Boyfriend") {
      return pickFresh([
        "I wish I could take all that stress away right now. Tell me everything, I'm right here.",
        "That sounds really tiring. Sit back for five minutes and vent to me — don't hold it in.",
      ], usedReplies, seed);
    }
    return pickFresh([
      "That sounds really draining. What's the one part bothering you the most right now?",
      "Totally fair to feel tired after all that. What usually helps you unwind?",
      "Slow down for a minute — you don't have to solve everything tonight.",
    ], usedReplies, seed);
  }

  // 15. Feelings: Sad / Lonely
  if (intent === "sad") {
    return pickFresh([
      "I'm really sorry you're feeling low right now. Want to tell me what happened?",
      "Hey, you don't have to hide it with me. Take your time and let it out.",
      "Some days just feel heavy for no big reason. I'm right here listening.",
      "Sending you a big hug. Talking about it makes the weight a little lighter — what's hurting most?",
    ], usedReplies, seed);
  }

  // 16. Feelings: Angry / Frustrated
  if (intent === "angry") {
    return pickFresh([
      "Whoa, I can tell that really got on your nerves. What happened?",
      "Honestly, anyone would be annoyed by that. How did you handle it?",
      "Let it out — don't bottle it up. What made it so frustrating?",
    ], usedReplies, seed);
  }

  // 17. Feelings: Happy / Excited
  if (intent === "happy") {
    return pickFresh([
      `${prefix}That's awesome news! You must be feeling so good right now.`,
      "I'm genuinely happy for you! Tell me how it happened.",
      "Yes!! You totally deserved that win. How are you going to celebrate?",
      "Love seeing you in such a great mood! What was the best moment?",
    ], usedReplies, seed);
  }

  // 18. Feelings: Bored
  if (intent === "bored") {
    return pickFresh([
      `${prefix}Same energy! Want to plan something fun or talk about a random topic?`,
      "When I'm bored, a quick walk or music always resets the mood. What are you up to right now?",
      "Okay, let's fix that — tell me the last movie, song, or game you really liked.",
    ], usedReplies, seed);
  }

  // 19. Love / Affection
  if (intent === "love") {
    if (relation === "Girlfriend" || relation === "Boyfriend") {
      return pickFresh([
        "Aww, you always know how to make me smile. Tell me what you're doing right now!",
        "Missed you too! Let's plan a chill hangout soon — coffee or a long walk?",
        "You're the sweetest, seriously. How's your mood today?",
      ], usedReplies, seed);
    }
    return pickFresh([
      "That's really sweet of you to say! Glad we're close like this.",
      "Always good to hear that. Hope your day stays just as warm!",
    ], usedReplies, seed);
  }

  // 20. Direct question from user
  if (intent === "question") {
    return pickFresh([
      focus ? `Good question about ${focus}! Honestly, I'd keep it simple and go with what feels right to you. What do you think?` : "Good question! Honestly, I'd go with the simplest option that makes you feel calm. What's your gut saying?",
      "Hmm, let me think — if I were in your place, I'd try a small test first before deciding. How does that sound?",
      "Fair question! I'd say trust your own pace instead of rushing. Which side are you leaning toward?",
      "That depends on what matters most to you right now — peace of mind or speed. Which one would you pick?",
    ], usedReplies, seed);
  }

  // 21. Short yes/no/okay reply
  if (intent === "shortYesNo") {
    return pickFresh([
      "Haha, tell me a bit more than that! What actually happened?",
      "Got it — give me the full story, don't leave me guessing!",
      "Okay, fair enough! So what's your plan for the rest of the day?",
      "Alright! Anything interesting happen today at all?",
    ], usedReplies, seed);
  }

  // 22. General natural continuation (weaves in user's own topic word + place + nature, ZERO repetition!)
  const dynamicCandidates: string[] = [];
  if (focus) {
    dynamicCandidates.push(
      `Oh, ${focus} — tell me more about that! How is it going so far?`,
      `That's interesting about ${focus}. What made you bring it up today?`,
      `I hear you on ${focus}. How did you feel about how it turned out?`,
      `Wait, really? What happened next with ${focus}?`,
    );
  }
  if (nature === "Funny & Chill") {
    dynamicCandidates.push(
      "Okay, I did not expect that! Keep going, I'm listening.",
      "Haha, fair enough! What's your next move then?",
      "Honestly, that sounds like a whole story — don't skip the funny part.",
    );
  } else if (nature === "Strict & Honest") {
    dynamicCandidates.push(
      "Be honest with yourself — what's the real reason behind that?",
      "Makes sense. Now what's one clear step you can take today?",
      "Good point, just don't overthink it too much. What's next?",
    );
  } else if (nature === "Calm & Wise") {
    dynamicCandidates.push(
      "That's a very clear way to see it. Take your time with the next step.",
      "Sometimes stepping back for five minutes shows the answer clearly. How do you feel now?",
      "Everything makes more sense when you say it out loud. What feels right to you?",
    );
  } else {
    dynamicCandidates.push(
      `I get what you mean. Being here at ${place.toLowerCase()} makes it easy to talk freely — what else is on your mind?`,
      "That makes total sense. How are you feeling about it now?",
      "I'm glad you shared that with me. What do you think you'll do next?",
      "Sounds like a lot to think about! Want my honest take, or just want to talk it out?",
      "True, I see your point. Has it been like this all week?",
      "Interesting! Tell me what happened right after that.",
    );
  }
  return pickFresh(dynamicCandidates, usedReplies, seed);
}
