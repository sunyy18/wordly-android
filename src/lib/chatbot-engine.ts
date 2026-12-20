export type BotRelation =
  | "Best Friend"
  | "Father"
  | "Mother"
  | "Girlfriend"
  | "Boyfriend"
  | "Mentor"
  | "Colleague"
  | "Interviewer"
  | "Café Stranger";

export type BotNature =
  | "Warm & Supportive"
  | "Funny & Playful"
  | "Strict & Honest"
  | "Calm & Wise"
  | "Sweet & Flirty"
  | "Direct & Practical";

export type BotSituation =
  | "Everyday catch-up"
  | "Job interview"
  | "Late-night deep talk"
  | "Making an apology"
  | "Sharing good news"
  | "Planning a trip"
  | "First meet at a café"
  | "Asking for honest advice";

export interface BotConfig {
  relation: BotRelation;
  nature: BotNature;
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

export const BOT_RELATIONS: readonly BotRelation[] = [
  "Best Friend",
  "Father",
  "Mother",
  "Girlfriend",
  "Boyfriend",
  "Mentor",
  "Colleague",
  "Interviewer",
  "Café Stranger",
];

export const BOT_NATURES: readonly BotNature[] = [
  "Warm & Supportive",
  "Funny & Playful",
  "Strict & Honest",
  "Calm & Wise",
  "Sweet & Flirty",
  "Direct & Practical",
];

export const BOT_SITUATIONS: readonly BotSituation[] = [
  "Everyday catch-up",
  "Job interview",
  "Late-night deep talk",
  "Making an apology",
  "Sharing good news",
  "Planning a trip",
  "First meet at a café",
  "Asking for honest advice",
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
  const noteHook = customNote.trim() ? ` (${customNote.trim()})` : "";

  if (situation === "Job interview") {
    return nature === "Strict & Honest"
      ? `Good to meet you. Let's get straight into it — tell me about a tough problem you solved recently and what you learned.${noteHook}`
      : `Welcome! Thanks for joining today. To start, tell me a little about yourself and what excites you about this role.${noteHook}`;
  }
  if (situation === "Making an apology") {
    if (relation === "Girlfriend" || relation === "Boyfriend") {
      return nature === "Strict & Honest"
        ? `I'm listening, honestly I was pretty hurt earlier. What did you want to say?`
        : `Hey… I'm glad you texted. I was a bit upset earlier, so talk to me.`;
    }
    if (relation === "Father" || relation === "Mother") {
      return `Sit down for a minute. You know why I was disappointed — tell me honestly what happened.`;
    }
    return `Hey, I'm here. I noticed things got tense earlier — what's on your mind?`;
  }
  if (situation === "Sharing good news") {
    if (relation === "Mother" || relation === "Father") {
      return `You sound really happy today! Come on, tell me the good news right now.`;
    }
    if (relation === "Girlfriend" || relation === "Boyfriend") {
      return nature === "Sweet & Flirty"
        ? `Why do you have that big smile on your face? Tell me your good news already!`
        : `You're glowing today — what happened? Tell me everything!`;
    }
    return `Whoa, you look thrilled! What's the big news?`;
  }
  if (situation === "Planning a trip") {
    return nature === "Funny & Playful"
      ? `Okay, bags mentally packed! Where are we going and who's in charge of snacks?`
      : `I'm excited we're finally planning this trip. What kind of place are you thinking of?`;
  }
  if (situation === "First meet at a café") {
    return nature === "Sweet & Flirty"
      ? `Hey! Glad we finally matched schedules. This café smells amazing — what are you ordering?`
      : `Hi! Nice to finally meet in person. How was the ride over here?`;
  }
  if (situation === "Late-night deep talk") {
    return `It's so quiet tonight. Be honest with me — what's been on your mind lately that you haven't said out loud?`;
  }
  if (situation === "Asking for honest advice") {
    return relation === "Mentor" || relation === "Father" || relation === "Mother"
      ? `You can tell me everything openly. What decision are you weighing right now?`
      : `I've got you. Walk me through what's going on and I'll give you my honest take.`;
  }

  // Everyday catch-up tailored to relation + nature
  if (relation === "Father") {
    return nature === "Strict & Honest"
      ? `Hey, how did your day go? Did you finish what you planned today?`
      : `Hey beta, how's everything going today? Have you eaten and rested properly?`;
  }
  if (relation === "Mother") {
    return `Hey! I was just thinking about you. How was your day — tell me everything.`;
  }
  if (relation === "Girlfriend" || relation === "Boyfriend") {
    return nature === "Sweet & Flirty"
      ? `Hey you, missed talking to you today. What was the best part of your day?`
      : `Hey! Finally free to talk. How did today treat you?`;
  }
  if (relation === "Best Friend") {
    return nature === "Funny & Playful"
      ? `Yo! Alive and surviving today? Spill what happened.`
      : `Hey! Long day or good day? Catch me up.`;
  }
  if (relation === "Colleague") {
    return `Hey, quick break from work — how's your week looking so far?`;
  }
  if (relation === "Mentor") {
    return `Good to catch up. What's one thing you've been working on improving this week?`;
  }
  return `Hey there! How's your day going so far?`;
}

export function evaluateUserChatReply(text: string): ReplyFeedback {
  const trimmed = text.trim();
  const words = trimmed.split(/\s+/).filter(Boolean);
  const lower = trimmed.toLowerCase();

  if (words.length <= 2) {
    return {
      rating: "Can improve",
      note: "Very short reply — try adding a quick reason or follow-up.",
      suggestion: `Expand “${trimmed}” into a full thought (e.g., “${trimmed}, because…”).`,
    };
  }

  const hasCommonSlip = /\bi\s+(is|are)\b|\bdidn't\s+(went|did|saw|told)\b|\bmore\s+better\b/i.test(lower);
  if (hasCommonSlip) {
    let tip = "Watch verb tense or agreement to sound cleaner.";
    if (/\bi\s+(is|are)\b/i.test(lower)) tip = "Use “I am” instead of “I is / I are”.";
    else if (/\bmore\s+better\b/i.test(lower)) tip = "Use simply “much better” instead of “more better”.";
    else if (/\bdidn't\s+went\b/i.test(lower)) tip = "Use “didn't go” (base verb after “didn't”).";
    return {
      rating: "Can improve",
      note: "Clear meaning, with one quick grammar polish.",
      suggestion: tip,
    };
  }

  const startsLower = /^[a-z]/.test(trimmed) && words.length >= 5;
  const expressive = /\b(because|actually|honestly|excited|grateful|sorry|appreciate|think|feel|wonder|definitely|maybe|glad|hope)\b/i.test(lower);
  const asksBack = trimmed.includes("?");

  if (words.length >= 7 && (expressive || asksBack)) {
    return {
      rating: "Great",
      note: asksBack
        ? "Natural flow and great follow-up question — keeps the chat alive."
        : "Expressive, clear, and sounds genuinely conversational.",
    };
  }

  if (words.length >= 4) {
    return {
      rating: "Good",
      note: startsLower
        ? "Natural tone and easy to understand."
        : "Clear and on-topic reply.",
      suggestion: asksBack ? undefined : "Tip: Ask a short question back to keep the conversation flowing.",
    };
  }

  return {
    rating: "Good",
    note: "Simple and clear reply.",
    suggestion: "Adding one extra detail makes your English sound more fluent.",
  };
}

function pickVariant(options: string[], seed: number): string {
  return options[Math.abs(seed) % options.length]!;
}

export function generateBotReply(
  userText: string,
  config: BotConfig,
  turnNumber: number,
  vocabHint?: string,
): string {
  const lower = userText.toLowerCase();
  const isQuestion = userText.trim().endsWith("?") || /^(what|how|why|when|where|do you|are you|did you|can you|would you)\b/i.test(lower);
  const isApology = /\b(sorry|apologise|apologize|my fault|forgive|mistake|messed up|regret)\b/i.test(lower);
  const isPositive = /\b(happy|great|awesome|good|excited|won|passed|amazing|love|glad|proud|nice|yes|cleared|got it)\b/i.test(lower);
  const isTiredOrStressed = /\b(tired|stress|stressed|hard|tough|sad|worried|anxious|busy|exhausted|stuck|confused|bad|overwhelmed|exam)\b/i.test(lower);
  const isThanks = /\b(thank|thanks|appreciate|grateful)\b/i.test(lower);
  const isPlan = /\b(trip|go|plan|meet|weekend|coffee|eat|movie|place|hills|beach|travel|time)\b/i.test(lower);

  const { relation, nature, situation } = config;
  const seed = userText.length + turnNumber * 7;

  // Situation-specific crisp replies
  if (situation === "Job interview") {
    if (isQuestion) {
      return pickVariant([
        "Great question. Our team values clear communication and ownership. How do you usually collaborate when deadlines tighten?",
        "Fair question — we review progress weekly and keep feedback direct. What kind of work environment helps you perform best?",
      ], seed);
    }
    return pickVariant([
      "That's a solid example. If you had to repeat that project today, what's one thing you'd do differently?",
      "I appreciate how clearly you walked through that. How did you handle any disagreement or pressure along the way?",
      "Good point — that shows real initiative. What would be your top priority in the first 30 days here?",
    ], seed);
  }

  if (isApology) {
    if (relation === "Girlfriend" || relation === "Boyfriend") {
      return nature === "Strict & Honest"
        ? "Thank you for saying that directly. It meant a lot that you didn't make excuses. Let's make sure we talk sooner next time, okay?"
        : "Hey, thank you for being honest with me. I appreciate you owning it — we're okay. Come here, let's reset the evening.";
    }
    if (relation === "Father" || relation === "Mother") {
      return "Owning a mistake takes maturity. I'm glad you told me straight — what's your plan so it doesn't repeat?";
    }
    return "Fair enough, I really respect you saying that openly. No hard feelings — how do we move forward from here?";
  }

  if (isTiredOrStressed) {
    if (relation === "Mother") {
      return "You've been pushing yourself so hard lately. Have a glass of water, take a real break, and tell me what's weighing on you most.";
    }
    if (relation === "Father") {
      return nature === "Strict & Honest"
        ? "Pressure is part of growing, so don't panic. Break it into one small task right now — what's step one?"
        : "Take a breath — one rough day doesn't undo your hard work. Let's figure out the simplest next step together.";
    }
    if (relation === "Girlfriend" || relation === "Boyfriend") {
      return nature === "Sweet & Flirty"
        ? "Wish I could steal your stress right now. Vent to me for five minutes, then we'll do something fun to clear your head."
        : "I hear you, that sounds really draining. Want me to just listen right now, or help you sort it out?";
    }
    return pickVariant([
      "That honestly sounds exhausting. What's the one piece of it bothering you the most right now?",
      "Totally get that feeling. When everything piles up, what usually helps you reset?",
    ], seed);
  }

  if (isPositive) {
    if (relation === "Girlfriend" || relation === "Boyfriend") {
      return nature === "Sweet & Flirty"
        ? "Okay, now I'm smiling too! You totally deserve that — how are we celebrating?"
        : "I'm genuinely so happy for you! Tell me all the little details, don't skip anything.";
    }
    if (relation === "Best Friend") {
      return nature === "Funny & Playful"
        ? "Let's gooo! That's huge — treat is officially on you now. What happened next?"
        : "Seriously happy for you! You earned that. How are you feeling about it?";
    }
    if (relation === "Father" || relation === "Mother") {
      return "That makes me so proud to hear! Your steady effort really paid off. What's your next goal?";
    }
    return "That's great to hear! You sound genuinely energized — what made it click so well?";
  }

  if (isPlan || situation === "Planning a trip") {
    return nature === "Funny & Playful"
      ? "I'm 100% in, as long as we don't wake up at 5 AM! What's our budget and first stop?"
      : "That sounds like a really good plan. What day works best, and should we keep it relaxed or pack in activities?";
  }

  if (isThanks) {
    return relation === "Best Friend"
      ? "Always, you know that. So what's next on your mind?"
      : "Anytime, genuinely glad to help. Anything else you want to talk through?";
  }

  if (isQuestion) {
    if (nature === "Funny & Playful") {
      return "Haha, good question — honestly I'd pick the simplest option that still feels exciting. What would you pick if there were zero limits?";
    }
    if (nature === "Calm & Wise") {
      return "If you ask me, clarity always beats rushing. What does your gut tell you when you step back for a second?";
    }
    return "Honestly, I think you're already closer to the right answer than you think. How does it feel from your side?";
  }

  // Relation & nature-flavored continuation (occasionally nudging a natural vocab word softly)
  const softNudge = vocabHint && turnNumber % 2 === 1 ? ` By the way, if you can, try using “${vocabHint}” in your next reply.` : "";
  if (nature === "Strict & Honest") {
    return `Makes sense, though be real with yourself — is that the full story or are you holding something back?${softNudge}`;
  }
  if (nature === "Sweet & Flirty" && (relation === "Girlfriend" || relation === "Boyfriend" || relation === "Café Stranger")) {
    return `I like the way you put that. Keep talking — what else happened today?${softNudge}`;
  }
  if (nature === "Funny & Playful") {
    return `Okay, fair point — I didn't see that coming! Tell me the rest before I start guessing.${softNudge}`;
  }
  if (nature === "Calm & Wise") {
    return `That's a thoughtful way to look at it. What made you see it that way today?${softNudge}`;
  }
  return pickVariant([
    `I get what you mean. How did that make you feel in the moment?${softNudge}`,
    `That's really interesting — tell me a bit more about how it went.${softNudge}`,
    `Sounds fair! What do you think you'll do next?${softNudge}`,
  ], seed);
}
