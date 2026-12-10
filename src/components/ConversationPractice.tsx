import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, MessageCircle, RotateCcw, Send } from "lucide-react";
import type { VocabularyWord } from "@/lib/worldly-data";
import { assessConversationReply } from "@/lib/conversation-practice";

type Turn = { prompt: string; intent: string; keywords: string[]; modelAnswer: string; naturalTip: string };
type Scenario = { id: string; title: string; setting: string; level: VocabularyWord["difficulty"]; word: VocabularyWord; turns: Turn[] };
type SavedProgress = { completed: string[]; bestScores: Record<string, number> };
type ScenarioTemplate = { id: string; title: string; setting: string; prompt: string };
const STORAGE_KEY = "worldly-conversation-progress-v3";

const SCENARIO_TEMPLATES: ScenarioTemplate[] = [
  { id: "new-friend", title: "Meeting someone new", setting: "College · Making connections", prompt: "You have just met a new classmate. Introduce the idea in a friendly, natural way." },
  { id: "classroom", title: "Speaking with a teacher", setting: "Education · Asking a question", prompt: "Your teacher asks you to explain your point during a class discussion." },
  { id: "group-project", title: "Working on a group project", setting: "College · Teamwork", prompt: "Your group is stuck and you want to suggest a useful next step." },
  { id: "interview", title: "Answering an interview question", setting: "Career · Interview practice", prompt: "An interviewer asks how you would handle a difficult situation at work." },
  { id: "phone-call", title: "Making a polite phone call", setting: "Everyday English · Phone etiquette", prompt: "You need to explain a small problem clearly over the phone." },
  { id: "customer", title: "Helping a customer", setting: "Workplace · Customer service", prompt: "A customer is confused and you need to explain the next step calmly." },
  { id: "feedback", title: "Giving constructive feedback", setting: "Communication · Feedback", prompt: "A friend asks for your honest opinion about something they created." },
  { id: "apology", title: "Apologising naturally", setting: "Everyday English · Relationships", prompt: "You made a small mistake and want to take responsibility without making excuses." },
  { id: "weekend", title: "Planning the weekend", setting: "Social English · Making plans", prompt: "Your friends are choosing what to do together this weekend." },
  { id: "travel", title: "Asking for travel help", setting: "Travel · Getting information", prompt: "You are at a station and need help understanding a travel announcement." },
  { id: "restaurant", title: "Ordering at a restaurant", setting: "Everyday English · Dining", prompt: "You are speaking to a server and need to make a clear, polite request." },
  { id: "shopping", title: "Talking while shopping", setting: "Everyday English · Shopping", prompt: "You are comparing two products and asking a shop assistant for advice." },
  { id: "team-update", title: "Sharing a team update", setting: "Workplace · Clear updates", prompt: "Your team lead asks what you have completed and what still needs attention." },
  { id: "misunderstanding", title: "Resolving a misunderstanding", setting: "Communication · Conflict resolution", prompt: "Someone has misunderstood what you meant. Clarify your point respectfully." },
  { id: "presentation", title: "Starting a presentation", setting: "Academic · Public speaking", prompt: "You are opening a short presentation and want to introduce your main point." },
  { id: "social", title: "Joining a group conversation", setting: "Social English · Confidence", prompt: "A few people are discussing a topic you know something about. Join in politely." },
  { id: "study-partner", title: "Studying with a partner", setting: "Academic · Study skills", prompt: "Your study partner is finding a topic difficult. Explain your approach." },
  { id: "deadline", title: "Discussing a deadline", setting: "Professional English · Planning", prompt: "A colleague asks whether a task can be completed by the planned date." },
  { id: "disagreement", title: "Disagreeing respectfully", setting: "Communication · Expressing opinions", prompt: "You disagree with an idea in a meeting but want to keep the discussion positive." },
  { id: "asking-help", title: "Asking someone for help", setting: "Everyday English · Asking clearly", prompt: "You need a little help and want to ask without sounding demanding." },
  { id: "compliment", title: "Giving a genuine compliment", setting: "Social English · Positive communication", prompt: "Someone has done something well and you want to acknowledge it naturally." },
  { id: "plans-change", title: "Changing a plan", setting: "Everyday English · Flexibility", prompt: "You need to change a plan at the last moment and explain why." },
  { id: "photo-story", title: "Describing a photograph", setting: "Creative English · Describing details", prompt: "A friend shows you a photograph and asks what stands out to you." },
  { id: "goal", title: "Talking about a personal goal", setting: "Personal growth · Motivation", prompt: "Someone asks what skill you are trying to improve and how you practise it." },
];

function readProgress(): SavedProgress {
  if (typeof window === "undefined") return { completed: [], bestScores: {} };
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
    return { completed: Array.isArray(value.completed) ? value.completed : [], bestScores: value.bestScores && typeof value.bestScores === "object" ? value.bestScores : {} };
  } catch { return { completed: [], bestScores: {} }; }
}
function saveProgress(progress: SavedProgress) { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); } catch { /* local storage may be unavailable */ } }

export function makeDailyScenarios(words: VocabularyWord[], dailySeed: string): Scenario[] {
  if (!words.length) return [];
  return SCENARIO_TEMPLATES.map((template, index) => {
    const word = words[index % words.length]!;
    const similar = word.synonyms[0] ?? "a related expression";
    const opposite = word.antonyms[0] ?? "an opposite idea";
    const example = word.example || `I used “${word.word}” to describe a situation that matched its meaning.`;
    return {
      id: `daily-${dailySeed}-${template.id}-${word.id}`,
      title: `${template.title} · ${word.word}`,
      setting: template.setting,
      level: word.difficulty,
      word,
      turns: [
        {
          prompt: `${template.prompt} Try to include “${word.word}” naturally.`,
          intent: `Explain or use “${word.word}” in your reply`,
          keywords: [word.word.toLowerCase(), ...word.synonyms.slice(0, 1).map((item) => item.toLowerCase())],
          modelAnswer: `I would use “${word.word}” here because it means ${word.english.toLowerCase()}`,
          naturalTip: "Answer the situation first. Then use the new word only where it fits naturally.",
        },
        {
          prompt: `The other person asks: “Can you give me a real example of ${word.word}?”`,
          intent: `Write a natural sentence with “${word.word}”`,
          keywords: [word.word.toLowerCase()],
          modelAnswer: example,
          naturalTip: "Make the sentence sound like something you would genuinely say, not a memorised definition.",
        },
        {
          prompt: `The conversation continues: “Is there another word that expresses a similar idea, or an opposite one?”`,
          intent: "Suggest a similar or opposite word",
          keywords: [similar.toLowerCase(), opposite.toLowerCase()],
          modelAnswer: `A similar word is “${similar}”. An opposite is “${opposite}”.`,
          naturalTip: "Choose a synonym for a close meaning or an antonym when you want to show a clear contrast.",
        },
      ],
    };
  });
}

/** This checker is a simple target-word rubric, not an AI grammar evaluator. */
export function ConversationPractice({ words, dailySeed, onBack, onEarnXp }: { words: VocabularyWord[]; dailySeed: string; onBack: () => void; onEarnXp?: (eventId: string, amount: number) => void }) {
  const scenarios = useMemo(() => makeDailyScenarios(words, dailySeed), [words, dailySeed]);
  const [progress, setProgress] = useState<SavedProgress>(readProgress);
  const [scenarioId, setScenarioId] = useState<string | null>(null);
  const [turnIndex, setTurnIndex] = useState(0);
  const [reply, setReply] = useState("");
  const [feedback, setFeedback] = useState<{ passed: boolean; modelAnswer: string; tip: string } | null>(null);
  const [sessionScore, setSessionScore] = useState(0);
  const scenario = useMemo(() => scenarios.find((item) => item.id === scenarioId) ?? null, [scenarioId, scenarios]);
  const turn = scenario?.turns[turnIndex];
  const completedToday = scenarios.filter((item) => progress.completed.includes(item.id)).length;
  const startScenario = (id: string) => { setScenarioId(id); setTurnIndex(0); setReply(""); setFeedback(null); setSessionScore(0); };
  const submitReply = () => {
    if (!turn || feedback || !reply.trim()) return;
    const passed = assessConversationReply(reply, turn.keywords);
    setSessionScore((score) => score + Number(passed));
    setFeedback({ passed, modelAnswer: turn.modelAnswer, tip: turn.naturalTip });
  };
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

  if (!scenarios.length) return <div className="worldly-section worldly-conversation-page"><button type="button" className="worldly-conversation-back" onClick={onBack}><ArrowLeft size={17} /> Back to Practice</button><h1 className="worldly-page-heading">Today's words are getting ready.</h1><p>Open Home to view today's words, then return here for conversation practice.</p></div>;

  if (!scenario) return <div className="worldly-section worldly-conversation-page">
    <button type="button" className="worldly-conversation-back" onClick={onBack}><ArrowLeft size={17} /> Back to Practice</button>
    <div className="worldly-conversation-intro"><span className="worldly-conversation-mark"><MessageCircle size={24} /></span><p className="worldly-kicker">TODAY'S WORD CONVERSATIONS</p><h1 className="worldly-page-heading">Use today's words.<br />Speak more naturally.</h1><p>Choose from 24 short role-play situations built around the words selected for your learning interests and level.</p></div>
    <div className="worldly-conversation-progress"><strong>{completedToday} / {scenarios.length}</strong><span>today's conversation options completed</span></div>
    <div className="worldly-conversation-scenarios">{scenarios.map((item, index) => <button type="button" key={item.id} className="worldly-conversation-scenario" onClick={() => startScenario(item.id)}><span className="worldly-conversation-scenario-number">{String(index + 1).padStart(2, "0")}</span><span className="worldly-conversation-scenario-copy"><strong>{item.title}</strong><small>{item.setting} · {item.level}</small>{progress.completed.includes(item.id) && <em><CheckCircle2 size={13} /> Completed · best {progress.bestScores[item.id] ?? 0}/{item.turns.length}</em>}</span><ArrowRight size={19} /></button>)}</div>
    <p className="worldly-conversation-footnote">Your replies are checked for target vocabulary. This is a word-use check, not an AI grammar or accent evaluator.</p>
  </div>;

  if (!turn) return null;
  return <div className="worldly-section worldly-conversation-page">
    <button type="button" className="worldly-conversation-back" onClick={() => { setScenarioId(null); setFeedback(null); }}><ArrowLeft size={17} /> Today's word missions</button>
    <div className="worldly-conversation-session-head"><span className="worldly-kicker">{scenario.title.toUpperCase()}</span><span>{turnIndex + 1} / {scenario.turns.length}</span></div>
    <div className="worldly-conversation-progress-track"><span style={{ width: `${((turnIndex + 1) / scenario.turns.length) * 100}%` }} /></div>
    <div className="worldly-conversation-chat"><div className="worldly-conversation-bubble worldly-conversation-other"><small>THE OTHER PERSON</small><p>{turn.prompt}</p></div>{feedback && <div className="worldly-conversation-bubble worldly-conversation-you"><small>YOUR REPLY</small><p>{reply}</p></div>}</div>
    {!feedback ? <form className="worldly-conversation-compose" onSubmit={(event) => { event.preventDefault(); submitReply(); }}><label htmlFor="worldly-conversation-reply">{turn.intent}</label><textarea id="worldly-conversation-reply" rows={3} value={reply} onChange={(event) => setReply(event.target.value)} placeholder="Write what you would naturally say…" maxLength={280} /><button type="submit" disabled={!reply.trim()}><span>Check my reply</span><Send size={16} /></button></form> : <section className={`worldly-conversation-feedback ${feedback.passed ? "is-good" : "is-coach"}`}><div className="worldly-conversation-feedback-title"><CheckCircle2 size={18} /><strong>{feedback.passed ? "Good response" : "Let's make it more natural"}</strong></div><p className="worldly-conversation-model-label">A natural way to say it</p><blockquote>“{feedback.modelAnswer}”</blockquote><p>{feedback.tip}</p><button type="button" onClick={continueScenario}>{turnIndex === scenario.turns.length - 1 ? "Finish conversation" : "Next reply"}<ArrowRight size={16} /></button></section>}
    <div className="worldly-conversation-session-foot"><span>{sessionScore} / {scenario.turns.length} strong replies so far</span><button type="button" onClick={() => startScenario(scenario.id)}><RotateCcw size={14} /> Restart</button></div>
  </div>;
}
