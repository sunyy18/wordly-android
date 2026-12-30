import { memo, useEffect, useRef, useState } from "react";
import {
  Check,
  Share2,
  Volume2,
  X,
} from "lucide-react";
import { BackpackIcon, type BackpackMood } from "@/components/BackpackIcon";
import type { VocabularyWord } from "@/lib/worldly-data";
import { getWordUsageDetails } from "@/lib/word-learning-details";

export const WordDetailCard = memo(function WordDetailCard({
  word,
  masteryLabel,
  isSaved,
  isLearned,
  isCustom,
  isPlayingAudio,
  showHindi,
  showExamples,
  onClose,
  onSpeak,
  onToggleSave,
  onToggleLearned,
  onShare,
  onOpenBackpack,
  onDeleteCustom,
  onOpenRelated,
}: {
  word: VocabularyWord | null;
  masteryLabel: string;
  isSaved: boolean;
  isLearned: boolean;
  isCustom: boolean;
  isPlayingAudio: boolean;
  showHindi: boolean;
  showExamples: boolean;
  onClose: () => void;
  onSpeak: (word: VocabularyWord, rate: number) => void;
  onToggleSave: (word: VocabularyWord) => void;
  onToggleLearned: (word: VocabularyWord) => void;
  onShare: (word: VocabularyWord) => void;
  onOpenBackpack: () => void;
  onDeleteCustom: (word: VocabularyWord) => void;
  onOpenRelated: (term: string) => void;
}) {
  const openedAtRef = useRef<number>(0);
  const [bpMood, setBpMood] = useState<BackpackMood>("idle");
  const [bpPulseKey, setBpPulseKey] = useState<number>(0);
  const moodTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!word) return;
    openedAtRef.current = Date.now();
    setBpMood("idle");
  }, [word?.id]);

  useEffect(() => () => {
    if (moodTimerRef.current !== null) window.clearTimeout(moodTimerRef.current);
  }, []);

  if (!word) return null;

  const safeSyns = Array.isArray(word.synonyms)
    ? word.synonyms.filter((item): item is string => typeof item === "string" && item.trim().length > 0)
    : [];
  const safeAnts = Array.isArray(word.antonyms)
    ? word.antonyms.filter((item): item is string => typeof item === "string" && item.trim().length > 0)
    : [];

  let usageDetails: ReturnType<typeof getWordUsageDetails> = null;
  try {
    usageDetails = getWordUsageDetails(word.id);
  } catch {
    usageDetails = null;
  }
  const collocations = usageDetails && Array.isArray(usageDetails.collocations) ? usageDetails.collocations : [];
  const wordForms = usageDetails && Array.isArray(usageDetails.forms) ? usageDetails.forms : [];

  const handleBackdropTap = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    if (Date.now() - openedAtRef.current < 280) return;
    onClose();
  };

  return (
    <div
      key={`wdc-${word.id}`}
      className="worldly-wdc-backdrop"
      role="presentation"
      onClick={handleBackdropTap}
    >
      <section
        className="worldly-wdc-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="worldly-wdc-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="worldly-wdc-header">
          <h2 id="worldly-wdc-title" className="worldly-wdc-title">
            {word.word}
          </h2>
          <button
            type="button"
            className="worldly-wdc-close"
            aria-label="Close word details"
            onClick={onClose}
          >
            <X size={18} strokeWidth={2.2} />
          </button>
        </header>

        <div className="worldly-wdc-body">
          <div className="worldly-tag-row">
            {word.difficulty && <span className="worldly-tag">{word.difficulty}</span>}
            {word.category && <span className="worldly-tag">{word.category}</span>}
            <span className="worldly-tag">Mastery · {masteryLabel}</span>
          </div>

          <div className="worldly-modal-pron-row">
            {word.pronunciation && <span className="worldly-pronounce">{word.pronunciation}</span>}
            <button
              type="button"
              className={`worldly-inline-listen ${isPlayingAudio ? "is-playing" : ""}`}
              title="Listen"
              aria-label={`Play pronunciation for ${word.word}`}
              onClick={() => onSpeak(word, 1)}
            >
              {isPlayingAudio ? (
                <span className="worldly-eq-bars" aria-hidden="true"><i /><i /><i /></span>
              ) : (
                <Volume2 size={17} strokeWidth={2.1} />
              )}
            </button>
            <button
              type="button"
              className="worldly-inline-slow"
              title="Slow pronunciation"
              aria-label={`Play slow pronunciation for ${word.word}`}
              onClick={() => onSpeak(word, 0.7)}
            >
              0.7×
            </button>
          </div>

          <div className="worldly-dive-meaning-card">
            <p className="worldly-modal-meaning">{word.english || "Meaning loading…"}</p>
            {showHindi && (
              <p className="worldly-modal-hindi" lang="hi">
                {word.hindi || "हिंदी अर्थ अभी उपलब्ध नहीं है।"}
              </p>
            )}
          </div>

          {showExamples && (
            word.example ? (
              <blockquote className="worldly-example">“{word.example}”</blockquote>
            ) : (
              <p className="worldly-modal-body">No example is available yet.</p>
            )
          )}

          {(safeSyns.length > 0 || safeAnts.length > 0) && (
            <div className="worldly-modal-relations">
              {safeSyns.length > 0 && (
                <div className="worldly-modal-rel-group">
                  <p className="worldly-subtle-label">Similar words</p>
                  <div className="worldly-tag-row">
                    {safeSyns.map((syn) => (
                      <button
                        type="button"
                        key={syn}
                        className="worldly-rel-token"
                        onClick={() => onOpenRelated(syn)}
                      >
                        {syn}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {safeAnts.length > 0 && (
                <div className="worldly-modal-rel-group">
                  <p className="worldly-subtle-label">Opposite words</p>
                  <div className="worldly-tag-row">
                    {safeAnts.map((ant) => (
                      <button
                        type="button"
                        key={ant}
                        className="worldly-rel-token"
                        onClick={() => onOpenRelated(ant)}
                      >
                        {ant}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {usageDetails && (
            <section className="worldly-usage-details">
              <h3>Real-life usage</h3>
              {usageDetails.memoryHook && (
                <div className="worldly-memory-hook-box">
                  <strong>Memory hook & root</strong>
                  <p>{usageDetails.memoryHook}</p>
                </div>
              )}
              {collocations.length > 0 && (
                <div>
                  <strong>Common combinations</strong>
                  <div className="worldly-tag-row">
                    {collocations.map((item) => (
                      <span className="worldly-tag" key={item}>{item}</span>
                    ))}
                  </div>
                </div>
              )}
              {wordForms.length > 0 && (
                <div>
                  <strong>Word forms</strong>
                  <p>{wordForms.join(" · ")}</p>
                </div>
              )}
              {usageDetails.register && (
                <div>
                  <strong>Where it fits</strong>
                  <p>{usageDetails.register}</p>
                </div>
              )}
              {usageDetails.commonMistake && (
                <div className="worldly-usage-mistake">
                  <strong>Common mistake</strong>
                  <p>{usageDetails.commonMistake}</p>
                </div>
              )}
            </section>
          )}

          <div className="worldly-word-action-row">
            <button
              type="button"
              className={`worldly-wdc-icon-btn worldly-wdc-bp-btn is-primary ${isSaved ? "is-active" : ""} ${bpMood !== "idle" ? `is-mood-${bpMood}` : ""}`}
              aria-label={isSaved ? "Take out of backpack" : "Add to backpack"}
              title={isSaved ? "Take out of backpack" : "Add to backpack"}
              onClick={() => {
                const nextMood: BackpackMood = isSaved ? "sad" : "happy";
                setBpMood(nextMood);
                setBpPulseKey((k) => k + 1);
                if (moodTimerRef.current !== null) window.clearTimeout(moodTimerRef.current);
                moodTimerRef.current = window.setTimeout(() => {
                  setBpMood("idle");
                  moodTimerRef.current = null;
                }, 1150);
                onToggleSave(word);
              }}
            >
              {bpMood !== "idle" && (
                <span key={bpPulseKey} className={`worldly-bp-mini-token is-${bpMood}`} aria-hidden="true" />
              )}
              <BackpackIcon size={27} mood={bpMood} packed={isSaved} variant="minimal" />
            </button>
            <button
              type="button"
              className="worldly-wdc-icon-btn"
              aria-label="Hear pronunciation"
              title="Hear pronunciation"
              onClick={() => onSpeak(word, 1)}
            >
              <Volume2 size={20} />
            </button>
            <button
              type="button"
              className="worldly-wdc-icon-btn worldly-word-slow-icon"
              aria-label="0.7x slow pronunciation"
              title="0.7x slow pronunciation"
              onClick={() => onSpeak(word, 0.7)}
            >
              0.7×
            </button>
            <button
              type="button"
              className={`worldly-wdc-icon-btn ${isLearned ? "is-active" : ""}`}
              aria-label={isLearned ? "Move to revision" : "Mark as learned"}
              title={isLearned ? "Move to revision" : "Mark as learned"}
              onClick={() => onToggleLearned(word)}
            >
              <Check size={20} />
            </button>
            <button
              type="button"
              className="worldly-wdc-icon-btn"
              aria-label="Share this word"
              title="Share this word"
              onClick={() => onShare(word)}
            >
              <Share2 size={20} />
            </button>
          </div>

          <button
            type="button"
            className="worldly-wdc-collection-btn"
            onClick={onOpenBackpack}
          >
            <BackpackIcon size={24} mood="idle" packed={true} variant="minimal" />
            <span>Open backpack</span>
          </button>

          {isCustom && (
            <button
              type="button"
              className="worldly-wdc-delete-btn"
              onClick={() => onDeleteCustom(word)}
            >
              Remove custom word
            </button>
          )}
        </div>
      </section>
    </div>
  );
});
