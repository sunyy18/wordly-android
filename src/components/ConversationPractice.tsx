import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  ChevronLeft,
  History,
  MessageCircle,
  RotateCcw,
  Send,
  SlidersHorizontal,
  Square,
  Trash2,
} from "lucide-react";
import type { VocabularyWord } from "@/lib/worldly-data";
import { evaluateConversationReply, type ReplyEvaluation } from "@/lib/conversation-practice";
import { AutoGrowTextarea } from "@/components/AutoGrowTextarea";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import {
  BOT_NATURES,
  BOT_PLACES,
  BOT_ROLE_GROUPS,
  BOT_SITUATIONS,
  evaluateUserChatReply,
  generateBotReply,
  makeBotGreeting,
  readChatHistory,
  saveChatHistory,
  type BotConfig,
  type BotRoleCategory,
  type ChatMessage,
  type SavedChatSession,
} from "@/lib/chatbot-engine";

type Turn = {
  prompt: string;
  intent: string;
  keywords: string[];
  contextHints: string[];
  turnKind: "context" | "example" | "related";
  modelAnswer: string;
  naturalTip: string;
};
type Scenario = { id: string; title: string; setting: string; level: VocabularyWord["difficulty"]; word: VocabularyWord; turns: Turn[] };
type SavedProgress = { completed: string[]; bestScores: Record<string, number> };
type ScenarioTemplate = { id: string; title: string; setting: string; prompt: string; hints: string[] };
const STORAGE_KEY = "worldly-conversation-progress-v3";

const SCENARIO_TEMPLATES: ScenarioTemplate[] = [
  { id: "new-friend", title: "Meeting someone new", setting: "College · Friendly", prompt: "You just met a new classmate. Say something friendly and natural.", hints: ["hi", "hey", "nice", "meet", "class", "glad", "friend", "hello"] },
  { id: "classroom", title: "Talking to a teacher", setting: "Study · Question", prompt: "Your teacher asks you to explain your idea during class.", hints: ["think", "point", "idea", "mean", "because", "feel", "class", "question"] },
  { id: "group-project", title: "Group project", setting: "College · Teamwork", prompt: "Your group is stuck. Suggest a simple next step.", hints: ["let", "we", "should", "can", "try", "step", "plan", "help", "start"] },
  { id: "interview", title: "Job interview", setting: "Career · Interview", prompt: "An interviewer asks how you handle tough situations.", hints: ["i", "calm", "problem", "work", "stay", "handle", "focus", "team", "solution"] },
  { id: "phone-call", title: "Polite phone call", setting: "Daily · Call", prompt: "Explain a small issue politely over the phone.", hints: ["hi", "hello", "calling", "help", "issue", "problem", "please", "could", "check"] },
  { id: "customer", title: "Helping someone", setting: "Work · Support", prompt: "Someone looks confused. Explain the next step calmly.", hints: ["don't", "worry", "can", "let", "help", "step", "just", "here", "easy"] },
  { id: "feedback", title: "Giving feedback", setting: "Daily · Honest", prompt: "A friend asks for your honest opinion on their work.", hints: ["like", "good", "work", "really", "think", "nice", "better", "love", "great"] },
  { id: "apology", title: "Saying sorry", setting: "Daily · Care", prompt: "You made a small mistake. Apologise honestly without excuses.", hints: ["sorry", "apologise", "fault", "mistake", "won't", "next", "forgive", "wrong"] },
  { id: "weekend", title: "Weekend plans", setting: "Friends · Plans", prompt: "Your friends are deciding what to do this weekend.", hints: ["let", "we", "weekend", "go", "plan", "fun", "should", "sounds", "time"] },
  { id: "travel", title: "Travel help", setting: "Travel · Quick help", prompt: "You are at a station and need quick help from staff.", hints: ["excuse", "please", "could", "help", "train", "platform", "where", "tell"] },
  { id: "restaurant", title: "Ordering food", setting: "Daily · Café", prompt: "Make a clear, polite order to the server.", hints: ["could", "please", "like", "have", "get", "order", "would", "can"] },
  { id: "shopping", title: "While shopping", setting: "Daily · Store", prompt: "Ask a shop assistant which option is better.", hints: ["which", "better", "think", "recommend", "prefer", "looking", "help", "between"] },
  { id: "team-update", title: "Team update", setting: "Work · Update", prompt: "Share what you finished and what is left.", hints: ["finished", "done", "working", "next", "today", "completed", "almost", "ready"] },
  { id: "misunderstanding", title: "Clearing confusion", setting: "Daily · Calm", prompt: "Someone misunderstood you. Clarify calmly.", hints: ["meant", "sorry", "actually", "clear", "point", "understand", "not", "didn't"] },
  { id: "presentation", title: "Opening a talk", setting: "Study · Speaking", prompt: "Open a short talk and introduce your topic.", hints: ["today", "talk", "share", "hello", "everyone", "topic", "main", "start"] },
  { id: "social", title: "Joining a chat", setting: "Friends · Social", prompt: "Politely join a group talking about a topic you like.", hints: ["agree", "interesting", "think", "also", "really", "point", "heard", "mind"] },
  { id: "study-partner", title: "Studying together", setting: "Study · Tips", prompt: "Your study partner is stuck. Share how you study it.", hints: ["try", "start", "way", "helps", "easier", "break", "practice", "first"] },
  { id: "deadline", title: "Discussing a deadline", setting: "Work · Time", prompt: "Reply honestly on whether a task can finish on time.", hints: ["can", "will", "finish", "time", "need", "by", "ready", "schedule", "today"] },
  { id: "disagreement", title: "Polite disagreement", setting: "Daily · Respect", prompt: "Disagree politely while keeping the mood positive.", hints: ["see", "point", "but", "however", "think", "another", "way", "respect"] },
  { id: "asking-help", title: "Asking for help", setting: "Daily · Polite", prompt: "Ask someone for a quick favour politely.", hints: ["could", "please", "help", "mind", "minute", "favour", "favor", "would"] },
  { id: "compliment", title: "Giving a compliment", setting: "Friends · Kind", prompt: "Praise someone naturally for doing a great job.", hints: ["great", "really", "amazing", "loved", "well", "job", "impressed", "good"] },
  { id: "plans-change", title: "Changing plans", setting: "Daily · Update", prompt: "Explain politely why you need to shift a plan.", hints: ["sorry", "move", "later", "came", "instead", "change", "reschedule", "can"] },
  { id: "photo-story", title: "Describing a photo", setting: "Creative · Visual", prompt: "Tell a friend what stands out in their photo.", hints: ["looks", "love", "light", "photo", "shot", "really", "feels", "stands"] },
  { id: "goal", title: "Personal goal", setting: "Growth · Daily", prompt: "Share one skill you are improving and how.", hints: ["trying", "every", "day", "practice", "goal", "learn", "better", "improve"] },
];

function readProgress(): SavedProgress {
  if (typeof window === "undefined") return { completed: [], bestScores: {} };
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
    return { completed: Array.isArray(value.completed) ? value.completed : [], bestScores: value.bestScores && typeof value.bestScores === "object" ? value.bestScores : {} };
  } catch { return { completed: [], bestScores: {} }; }
}
function saveProgress(progress: SavedProgress) { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); } catch { /* storage optional */ } }

export function makeDailyScenarios(words: VocabularyWord[], dailySeed: string): Scenario[] {
  if (!words.length) return [];
  return SCENARIO_TEMPLATES.map((template, index) => {
    const word = words[index % words.length]!;
    const similar = word.synonyms[0] ?? "clear";
    const opposite = word.antonyms[0] ?? "unclear";
    const example = word.example || `I stayed ${word.word.toLowerCase()} during the talk.`;
    return {
      id: `daily-${dailySeed}-${template.id}-${word.id}`,
      title: `${template.title} · ${word.word}`,
      setting: template.setting,
      level: word.difficulty,
      word,
      turns: [
        {
          prompt: `${template.prompt} Use “${word.word}” in a full reply.`,
          intent: `Reply naturally using “${word.word}”`,
          keywords: [word.word.toLowerCase(), ...word.synonyms.slice(0, 1).map((item) => item.toLowerCase())],
          contextHints: template.hints,
          turnKind: "context",
          modelAnswer: example,
          naturalTip: "Answer the person directly first, then fit the word into a real sentence.",
        },
        {
          prompt: `They ask: “Can you give me a quick everyday example with ${word.word}?”`,
          intent: `Write a short real-life sentence with “${word.word}”`,
          keywords: [word.word.toLowerCase()],
          contextHints: [],
          turnKind: "example",
          modelAnswer: example,
          naturalTip: "Keep it simple and personal, like something you'd actually text a friend.",
        },
        {
          prompt: `They ask: “What's another similar word — or an opposite one?”`,
          intent: `Mention a similar or opposite word in a sentence`,
          keywords: [similar.toLowerCase(), opposite.toLowerCase()],
          contextHints: [],
          turnKind: "related",
          modelAnswer: `A similar word is “${similar}”, and the opposite is “${opposite}”.`,
          naturalTip: "Linking a new word to a familiar synonym or opposite locks it in fast.",
        },
      ],
    };
  });
}

function makeChatId() {
  return `chat-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

const DEFAULT_BOT_CONFIG: BotConfig = {
  relation: "Best Friend",
  nature: "Warm & Kind",
  place: "Café",
  situation: "Daily catch-up",
  customNote: "",
};

const ROLE_CATEGORIES: readonly BotRoleCategory[] = ["Family & Friends", "Professions"];

// Isolated memoized chat composer so typing NEVER re-renders the message list (zero lag!).
const ChatComposer = memo(function ChatComposer({
  placeholder,
  disabled,
  onSend,
}: {
  placeholder: string;
  disabled: boolean;
  onSend: (text: string) => void;
}) {
  const [draft, setDraft] = useState("");

  const submit = () => {
    const clean = draft.trim();
    if (!clean || disabled) return;
    setDraft("");
    onSend(clean);
  };

  return (
    <div className="worldly-bot-composer" role="group" aria-label="Message composer">
      <AutoGrowTextarea
        minRows={1}
        maxHeight={120}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        placeholder={placeholder}
        maxLength={320}
        enterKeyHint="send"
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            event.stopPropagation();
            submit();
          }
        }}
      />
      <button
        type="button"
        className="worldly-bot-send-btn"
        disabled={!draft.trim() || disabled}
        aria-label="Send reply"
        onPointerDown={(event) => event.preventDefault()}
        onMouseDown={(event) => event.preventDefault()}
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          submit();
        }}
      >
        <Send size={17} />
      </button>
    </div>
  );
});

const ChatThread = memo(function ChatThread({
  messages,
  botTyping,
}: {
  messages: ChatMessage[];
  botTyping: boolean;
}) {
  return (
    <>
      {messages.map((msg) => (
        <div key={msg.id} className={`worldly-bot-msg-group is-${msg.sender}`}>
          <div className={`worldly-bot-bubble is-${msg.sender}`}>
            <p>{msg.text}</p>
          </div>
          {msg.sender === "user" && msg.feedback && (
            <div className={`worldly-reply-mini-box is-${msg.feedback.rating === "Great" ? "great" : msg.feedback.rating === "Good" ? "good" : "tip"}`}>
              <span className="worldly-reply-mini-badge">{msg.feedback.rating}</span>
              <div className="worldly-reply-mini-copy">
                <span>{msg.feedback.note}</span>
                {msg.feedback.suggestion && <small>{msg.feedback.suggestion}</small>}
              </div>
            </div>
          )}
        </div>
      ))}
      {botTyping && (
        <div className="worldly-bot-msg-group is-bot">
          <div className="worldly-bot-bubble is-bot is-typing">
            <span className="worldly-btn-pulse-loader is-muted" aria-label="Typing">
              <span /><span /><span />
            </span>
          </div>
        </div>
      )}
    </>
  );
});

export function ConversationPractice({
  words,
  dailySeed,
  onBack,
  onEarnXp,
}: {
  words: VocabularyWord[];
  dailySeed: string;
  onBack: () => void;
  onEarnXp?: (eventId: string, amount: number) => void;
}) {
  const [sectionMode, setSectionMode] = useState<"drills" | "chatbot">("drills");

  // --- Guided Drills state ---
  const scenarios = useMemo(() => makeDailyScenarios(words, dailySeed), [words, dailySeed]);
  const [progress, setProgress] = useState<SavedProgress>(readProgress);
  const [scenarioId, setScenarioId] = useState<string | null>(null);
  const [turnIndex, setTurnIndex] = useState(0);
  const [reply, setReply] = useState("");
  const [feedback, setFeedback] = useState<{ evalResult: ReplyEvaluation; modelAnswer: string; tip: string } | null>(null);
  const [sessionScore, setSessionScore] = useState(0);
  const scenario = useMemo(() => scenarios.find((item) => item.id === scenarioId) ?? null, [scenarioId, scenarios]);
  const turn = scenario?.turns[turnIndex];
  const completedToday = scenarios.filter((item) => progress.completed.includes(item.id)).length;

  // --- Chat Practice state ---
  const [roleCategory, setRoleCategory] = useState<BotRoleCategory>("Family & Friends");
  const [botConfig, setBotConfig] = useState<BotConfig>(DEFAULT_BOT_CONFIG);
  const [botView, setBotView] = useState<"setup" | "chat" | "history">("setup");
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [activeStartedAt, setActiveStartedAt] = useState<string>("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [botTyping, setBotTyping] = useState(false);
  const [chatHistory, setChatHistory] = useState<SavedChatSession[]>(readChatHistory);
  const [pendingDeleteChat, setPendingDeleteChat] = useState<SavedChatSession | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const chatThreadRef = useRef<HTMLDivElement | null>(null);
  const botTimerRef = useRef<number | null>(null);
  const chatMessagesRef = useRef<ChatMessage[]>(chatMessages);
  chatMessagesRef.current = chatMessages;
  const botConfigRef = useRef<BotConfig>(botConfig);
  botConfigRef.current = botConfig;
  const activeSessionRef = useRef<{ id: string | null; startedAt: string }>({ id: activeSessionId, startedAt: activeStartedAt });
  activeSessionRef.current = { id: activeSessionId, startedAt: activeStartedAt };
  const [chatFrameStyle, setChatFrameStyle] = useState<{ top: number; height: number } | null>(null);

  useEffect(() => () => {
    if (botTimerRef.current !== null) window.clearTimeout(botTimerRef.current);
  }, []);

  // Gemini-style viewport tracking: keeps header, messages, and typing box ALL visible above keyboard.
  useEffect(() => {
    if (sectionMode !== "chatbot" || botView !== "chat" || typeof window === "undefined") {
      setChatFrameStyle(null);
      return;
    }
    let rafId: number | null = null;
    const syncViewport = () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        const vv = window.visualViewport;
        const innerH = window.innerHeight;
        const nativeIme = Number((window as unknown as { __wordlyImeHeight?: number }).__wordlyImeHeight ?? 0) || 0;
        let top = 0;
        let height = innerH;
        if (vv && vv.height > 180 && vv.height < innerH - 40) {
          top = Math.max(0, Math.round(vv.offsetTop));
          height = Math.round(vv.height);
        } else if (nativeIme > 40 && innerH - nativeIme > 220) {
          top = 0;
          height = Math.round(innerH - nativeIme);
        } else if (vv && vv.height > 180) {
          top = Math.max(0, Math.round(vv.offsetTop));
          height = Math.round(vv.height);
        }
        setChatFrameStyle((prev) => (prev && prev.top === top && prev.height === height ? prev : { top, height }));
        const thread = chatThreadRef.current;
        if (thread) thread.scrollTop = thread.scrollHeight;
      });
    };
    syncViewport();
    window.visualViewport?.addEventListener("resize", syncViewport);
    window.visualViewport?.addEventListener("scroll", syncViewport);
    window.addEventListener("resize", syncViewport);
    window.addEventListener("wordly-ime-change", syncViewport);
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.visualViewport?.removeEventListener("resize", syncViewport);
      window.visualViewport?.removeEventListener("scroll", syncViewport);
      window.removeEventListener("resize", syncViewport);
      window.removeEventListener("wordly-ime-change", syncViewport);
    };
  }, [sectionMode, botView]);

  useEffect(() => {
    if (sectionMode === "chatbot" && botView === "chat") {
      const thread = chatThreadRef.current;
      if (thread) thread.scrollTo({ top: thread.scrollHeight, behavior: "smooth" });
      else chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [chatMessages, botTyping, botView, sectionMode]);

  const startScenario = (id: string) => { setScenarioId(id); setTurnIndex(0); setReply(""); setFeedback(null); setSessionScore(0); };

  const submitReply = () => {
    if (!turn || !scenario || feedback || !reply.trim()) return;
    const evalResult = evaluateConversationReply(reply, {
      targetWord: scenario.word.word,
      keywords: turn.keywords,
      prompt: turn.prompt,
      contextHints: turn.contextHints,
      turnKind: turn.turnKind,
    });
    if (evalResult.passed) setSessionScore((score) => score + 1);
    setFeedback({ evalResult, modelAnswer: turn.modelAnswer, tip: turn.naturalTip });
  };

  const retryTurn = () => setFeedback(null);

  const continueScenario = () => {
    if (!scenario || !feedback) return;
    if (turnIndex < scenario.turns.length - 1) { setTurnIndex((index) => index + 1); setReply(""); setFeedback(null); return; }
    const nextProgress = {
      completed: progress.completed.includes(scenario.id) ? progress.completed : [...progress.completed, scenario.id],
      bestScores: { ...progress.bestScores, [scenario.id]: Math.max(progress.bestScores[scenario.id] ?? 0, sessionScore) },
    };
    onEarnXp?.(`conversation:${scenario.id}`, 20);
    setProgress(nextProgress); saveProgress(nextProgress); setScenarioId(null); setFeedback(null);
  };

  const persistSession = useCallback((sessionId: string, cfg: BotConfig, msgs: ChatMessage[], started: string) => {
    const userMsgs = msgs.filter((m) => m.sender === "user");
    if (userMsgs.length === 0) return;
    const record: SavedChatSession = {
      id: sessionId,
      config: cfg,
      messages: msgs,
      startedAt: started,
      endedAt: new Date().toISOString(),
      userTurns: userMsgs.length,
      summary: userMsgs[userMsgs.length - 1]?.text.slice(0, 76) ?? cfg.situation,
    };
    setChatHistory((prev) => {
      const next = [record, ...prev.filter((s) => s.id !== sessionId)].slice(0, 40);
      saveChatHistory(next);
      return next;
    });
  }, []);

  const startNewBotChat = () => {
    const id = makeChatId();
    const now = new Date().toISOString();
    const firstMsg: ChatMessage = {
      id: `m-${Date.now()}`,
      sender: "bot",
      text: makeBotGreeting(botConfig),
      timestamp: now,
    };
    chatMessagesRef.current = [firstMsg];
    setActiveSessionId(id);
    setActiveStartedAt(now);
    setChatMessages([firstMsg]);
    setBotTyping(false);
    setBotView("chat");
  };

  const sendBotMessage = useCallback((text: string) => {
    const { id: sessionId, startedAt } = activeSessionRef.current;
    if (!text || !sessionId) return;
    const prior = chatMessagesRef.current;
    let lastBotText = "";
    for (let i = prior.length - 1; i >= 0; i -= 1) {
      if (prior[i]?.sender === "bot") { lastBotText = prior[i]!.text; break; }
    }
    const now = new Date().toISOString();
    const fb = evaluateUserChatReply(text, lastBotText);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      sender: "user",
      text,
      timestamp: now,
      feedback: fb,
    };
    const nextWithUser = [...prior, userMsg];
    chatMessagesRef.current = nextWithUser;
    setChatMessages(nextWithUser);
    setBotTyping(true);

    const userTurnCount = nextWithUser.filter((m) => m.sender === "user").length;
    const cfg = botConfigRef.current;
    if (botTimerRef.current !== null) window.clearTimeout(botTimerRef.current);
    botTimerRef.current = window.setTimeout(() => {
      const botText = generateBotReply(text, cfg, nextWithUser);
      const botMsg: ChatMessage = {
        id: `b-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        sender: "bot",
        text: botText,
        timestamp: new Date().toISOString(),
      };
      const updated = [...nextWithUser, botMsg];
      chatMessagesRef.current = updated;
      setChatMessages(updated);
      setBotTyping(false);
      persistSession(sessionId, cfg, updated, startedAt);
      if (userTurnCount === 3) {
        onEarnXp?.(`botchat:${sessionId}`, 15);
      }
      botTimerRef.current = null;
    }, 320);
  }, [onEarnXp, persistSession]);

  const endBotChat = () => {
    if (botTimerRef.current !== null) {
      window.clearTimeout(botTimerRef.current);
      botTimerRef.current = null;
    }
    setBotTyping(false);
    if (activeSessionId && chatMessagesRef.current.some((m) => m.sender === "user")) {
      persistSession(activeSessionId, botConfig, chatMessagesRef.current, activeStartedAt);
    }
    setActiveSessionId(null);
    chatMessagesRef.current = [];
    setChatMessages([]);
    setBotView("history");
  };

  const reopenSavedChat = (session: SavedChatSession) => {
    setBotConfig({ ...DEFAULT_BOT_CONFIG, ...session.config });
    setActiveSessionId(session.id);
    setActiveStartedAt(session.startedAt);
    chatMessagesRef.current = session.messages;
    setChatMessages(session.messages);
    setBotTyping(false);
    setBotView("chat");
  };

  const deleteSavedChat = (id: string) => {
    setChatHistory((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveChatHistory(next);
      return next;
    });
  };

  // --- Active Guided Drill ---
  if (sectionMode === "drills" && scenario && turn) {
    return (
      <div className="worldly-section worldly-conversation-page">
        <button type="button" className="worldly-conversation-back" onClick={() => { setScenarioId(null); setFeedback(null); }}>
          <ChevronLeft size={17} strokeWidth={2.1} /> Scenarios
        </button>
        <div className="worldly-conversation-session-head">
          <span className="worldly-kicker">{scenario.title.toUpperCase()}</span>
          <span>{turnIndex + 1} / {scenario.turns.length}</span>
        </div>
        <div className="worldly-conversation-progress-track">
          <span style={{ width: `${((turnIndex + 1) / scenario.turns.length) * 100}%` }} />
        </div>
        <div className="worldly-conversation-chat">
          <div className="worldly-conversation-bubble worldly-conversation-other">
            <small>PROMPT</small>
            <p>{turn.prompt}</p>
          </div>
          {feedback && (
            <div className="worldly-conversation-bubble worldly-conversation-you">
              <small>YOU</small>
              <p>{reply}</p>
            </div>
          )}
        </div>
        {!feedback ? (
          <form className="worldly-conversation-compose" onSubmit={(event) => { event.preventDefault(); submitReply(); }}>
            <label htmlFor="worldly-conversation-reply">{turn.intent}</label>
            <AutoGrowTextarea
              id="worldly-conversation-reply"
              minRows={2}
              maxHeight={180}
              value={reply}
              onChange={(event) => setReply(event.target.value)}
              placeholder="Write a full, natural reply…"
              maxLength={280}
            />
            <button type="submit" disabled={!reply.trim()}>
              <span>Check reply</span>
              <Send size={16} />
            </button>
          </form>
        ) : (
          <section className={`worldly-conversation-feedback ${feedback.evalResult.passed ? "is-good" : "is-coach"}`}>
            <div className="worldly-conversation-feedback-title">
              <CheckCircle2 size={18} />
              <strong>{feedback.evalResult.headline}</strong>
            </div>
            <p>{feedback.evalResult.reason}</p>
            <p className="worldly-conversation-model-label">Natural example</p>
            <blockquote>“{feedback.modelAnswer}”</blockquote>
            <div className="worldly-conv-fb-actions">
              {!feedback.evalResult.passed && (
                <button type="button" className="worldly-conv-edit-btn" onClick={retryTurn}>
                  Edit reply
                </button>
              )}
              <button type="button" className="worldly-conv-next-btn" onClick={continueScenario}>
                <span>{turnIndex === scenario.turns.length - 1 ? "Finish" : "Next"}</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </section>
        )}
        <div className="worldly-conversation-session-foot">
          <span>{sessionScore} / {scenario.turns.length} strong</span>
          <button type="button" onClick={() => startScenario(scenario.id)}>
            <RotateCcw size={14} /> Restart
          </button>
        </div>
      </div>
    );
  }

  // --- Active Live Chat (fixed Gemini-style viewport above bottom nav & keyboard) ---
  if (sectionMode === "chatbot" && botView === "chat") {
    return (
      <div
        className="worldly-bot-chat-screen"
        style={chatFrameStyle ? { top: `${chatFrameStyle.top}px`, height: `${chatFrameStyle.height}px` } : undefined}
      >
        <header className="worldly-bot-chat-topbar">
          <button type="button" className="worldly-bot-back-pill" onClick={() => setBotView("setup")}>
            <ChevronLeft size={16} /> Setup
          </button>
          <div className="worldly-bot-chat-persona">
            <strong>{botConfig.relation}</strong>
            <small>{botConfig.place ?? "Home"} · {botConfig.nature}</small>
          </div>
          <button type="button" className="worldly-bot-end-btn" onClick={endBotChat}>
            <Square size={12} fill="currentColor" /> End chat
          </button>
        </header>

        <div className="worldly-bot-thread" ref={chatThreadRef} aria-live="polite">
          <ChatThread messages={chatMessages} botTyping={botTyping} />
          <div ref={chatEndRef} />
        </div>

        <ChatComposer
          placeholder={`Reply to ${botConfig.relation.toLowerCase()}…`}
          disabled={botTyping}
          onSend={sendBotMessage}
        />
      </div>
    );
  }

  return (
    <div className="worldly-section worldly-conversation-page">
      <button type="button" className="worldly-conversation-back" onClick={onBack}>
        <ChevronLeft size={17} strokeWidth={2.1} /> Practice
      </button>

      <div className="worldly-conversation-intro">
        <span className="worldly-conversation-mark">
          {sectionMode === "chatbot" ? <Bot size={23} /> : <MessageCircle size={23} />}
        </span>
        <h1 className="worldly-page-heading">Conversations</h1>
        <p>{sectionMode === "chatbot" ? "Chat freely in real everyday situations." : "Use today's words in short replies."}</p>
      </div>

      <div className="worldly-seg-control is-cols-2 worldly-conv-mode-tabs" role="tablist" aria-label="Conversation mode">
        <span
          className="worldly-seg-indicator"
          aria-hidden="true"
          style={{ transform: `translate3d(${sectionMode === "chatbot" ? 100 : 0}%, 0, 0)` }}
        />
        <button type="button" role="tab" aria-selected={sectionMode === "drills"} className={sectionMode === "drills" ? "is-active" : ""} onClick={() => setSectionMode("drills")}>
          <MessageCircle size={15} /> Guided drills
        </button>
        <button type="button" role="tab" aria-selected={sectionMode === "chatbot"} className={sectionMode === "chatbot" ? "is-active" : ""} onClick={() => setSectionMode("chatbot")}>
          <Bot size={15} /> Chat practice
        </button>
      </div>

      {sectionMode === "drills" ? (
        scenarios.length ? (
          <>
            <div className="worldly-conversation-progress">
              <strong>{completedToday} / {scenarios.length}</strong>
              <span>completed today</span>
            </div>
            <div className="worldly-conversation-scenarios">
              {scenarios.map((item, index) => (
                <button type="button" key={item.id} className="worldly-conversation-scenario" onClick={() => startScenario(item.id)}>
                  <span className="worldly-conversation-scenario-number">{String(index + 1).padStart(2, "0")}</span>
                  <span className="worldly-conversation-scenario-copy">
                    <strong>{item.title}</strong>
                    <small>{item.setting} · {item.level}</small>
                    {progress.completed.includes(item.id) && (
                      <em><CheckCircle2 size={13} /> Done · {progress.bestScores[item.id] ?? 0}/{item.turns.length}</em>
                    )}
                  </span>
                  <ArrowRight size={19} />
                </button>
              ))}
            </div>
          </>
        ) : (
          <div className="worldly-empty">Open Home first to load today's words.</div>
        )
      ) : (
        <div className="worldly-bot-hub" key={`bot-${botView}`}>
          <div className="worldly-seg-control is-cols-2 worldly-bot-subtabs" role="tablist" aria-label="Chat view">
            <span
              className="worldly-seg-indicator"
              aria-hidden="true"
              style={{ transform: `translate3d(${botView === "history" ? 100 : 0}%, 0, 0)` }}
            />
            <button type="button" role="tab" aria-selected={botView !== "history"} className={botView !== "history" ? "is-active" : ""} onClick={() => setBotView("setup")}>
              <SlidersHorizontal size={14} /> Setup
            </button>
            <button type="button" role="tab" aria-selected={botView === "history"} className={botView === "history" ? "is-active" : ""} onClick={() => setBotView("history")}>
              <History size={14} /> History ({chatHistory.length})
            </button>
          </div>

          {botView === "history" ? (
            chatHistory.length > 0 ? (
              <div className="worldly-bot-history-list">
                {chatHistory.map((session) => (
                  <article key={session.id} className="worldly-bot-history-card">
                    <button type="button" className="worldly-bot-history-main" onClick={() => reopenSavedChat(session)}>
                      <div className="worldly-bot-history-top">
                        <strong>{session.config.relation}</strong>
                        <small>{new Date(session.endedAt).toLocaleDateString(undefined, { day: "numeric", month: "short" })}</small>
                      </div>
                      <span className="worldly-bot-history-meta">
                        {session.config.place ? `${session.config.place} · ` : ""}{session.config.nature} · {session.userTurns} replies
                      </span>
                      <p>“{session.summary}”</p>
                    </button>
                    <button type="button" className="worldly-bot-history-del" aria-label="Delete chat" onClick={() => setPendingDeleteChat(session)}>
                      <Trash2 size={15} />
                    </button>
                  </article>
                ))}
              </div>
            ) : (
              <div className="worldly-empty">No saved chats yet. Tap End chat anytime to save a session here.</div>
            )
          ) : (
            <div className="worldly-bot-setup">
              <section className="worldly-bot-setup-card">
                <span className="worldly-subtle-label">Who are you talking to?</span>
                <div className="worldly-seg-control is-cols-2 worldly-role-cat-tabs" role="tablist" aria-label="Role category">
                  <span
                    className="worldly-seg-indicator"
                    aria-hidden="true"
                    style={{ transform: `translate3d(${roleCategory === "Professions" ? 100 : 0}%, 0, 0)` }}
                  />
                  {ROLE_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={roleCategory === cat}
                      className={roleCategory === cat ? "is-active" : ""}
                      onClick={() => setRoleCategory(cat)}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <div className="worldly-bot-chip-wrap" key={roleCategory}>
                  {BOT_ROLE_GROUPS[roleCategory].map((rel) => (
                    <button
                      key={rel}
                      type="button"
                      className={`worldly-bot-chip ${botConfig.relation === rel ? "is-active" : ""}`}
                      aria-pressed={botConfig.relation === rel}
                      onClick={() => {
                        setBotConfig((prev) => ({
                          ...prev,
                          relation: rel,
                          place:
                            rel === "Doctor" ? "Clinic"
                            : rel === "Teacher" ? "College"
                            : rel === "Boss" || rel === "Interviewer" ? "Office"
                            : rel === "Chef" ? "Restaurant"
                            : rel === "Shopkeeper" ? "Market"
                            : prev.place,
                          situation:
                            rel === "Doctor" ? "Health checkup"
                            : rel === "Teacher" ? "Study help"
                            : rel === "Interviewer" ? "Job interview"
                            : prev.situation,
                        }));
                      }}
                    >
                      {rel}
                    </button>
                  ))}
                </div>
              </section>

              <section className="worldly-bot-setup-card">
                <span className="worldly-subtle-label">Nature</span>
                <div className="worldly-bot-chip-wrap">
                  {BOT_NATURES.map((nat) => (
                    <button
                      key={nat}
                      type="button"
                      className={`worldly-bot-chip ${botConfig.nature === nat ? "is-active" : ""}`}
                      aria-pressed={botConfig.nature === nat}
                      onClick={() => setBotConfig((prev) => ({ ...prev, nature: nat }))}
                    >
                      {nat}
                    </button>
                  ))}
                </div>
              </section>

              <section className="worldly-bot-setup-card">
                <span className="worldly-subtle-label">Place</span>
                <div className="worldly-bot-chip-wrap">
                  {BOT_PLACES.map((pl) => (
                    <button
                      key={pl}
                      type="button"
                      className={`worldly-bot-chip ${botConfig.place === pl ? "is-active" : ""}`}
                      aria-pressed={botConfig.place === pl}
                      onClick={() => setBotConfig((prev) => ({ ...prev, place: pl }))}
                    >
                      {pl}
                    </button>
                  ))}
                </div>
              </section>

              <section className="worldly-bot-setup-card">
                <span className="worldly-subtle-label">Situation</span>
                <div className="worldly-bot-chip-wrap">
                  {BOT_SITUATIONS.map((sit) => (
                    <button
                      key={sit}
                      type="button"
                      className={`worldly-bot-chip ${botConfig.situation === sit ? "is-active" : ""}`}
                      aria-pressed={botConfig.situation === sit}
                      onClick={() => setBotConfig((prev) => ({ ...prev, situation: sit }))}
                    >
                      {sit}
                    </button>
                  ))}
                </div>
              </section>

              <section className="worldly-bot-setup-card">
                <span className="worldly-subtle-label">Extra detail (optional)</span>
                <AutoGrowTextarea
                  minRows={1}
                  maxHeight={110}
                  value={botConfig.customNote}
                  onChange={(event) => setBotConfig((prev) => ({ ...prev, customNote: event.target.value }))}
                  placeholder="e.g. Fever since morning, or preparing for an interview…"
                  maxLength={140}
                />
              </section>

              <button type="button" className="worldly-ink-cta worldly-full-cta" onClick={startNewBotChat}>
                <span>Start chat with {botConfig.relation}</span>
                <ArrowRight size={17} />
              </button>
            </div>
          )}
        </div>
      )}
      <ConfirmDialog
        open={Boolean(pendingDeleteChat)}
        title="Delete chat?"
        message={pendingDeleteChat ? `Delete your ${pendingDeleteChat.config.relation} chat from history?` : ""}
        onCancel={() => setPendingDeleteChat(null)}
        onConfirm={() => {
          if (pendingDeleteChat) deleteSavedChat(pendingDeleteChat.id);
          setPendingDeleteChat(null);
        }}
      />
    </div>
  );
}
