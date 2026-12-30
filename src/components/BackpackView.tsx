import { memo, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, Layers, Plus, Search, X } from "lucide-react";
import type { VocabularyWord } from "@/lib/worldly-data";
import { getOneLineSimpleMeaning } from "@/lib/meaning-simplifier";
import { BackpackIcon, type BackpackMood } from "@/components/BackpackIcon";

const CATEGORY_POCKET_META: Record<string, { label: string; dot: string }> = {
  "Everyday English": { label: "Daily Talk", dot: "#6BB1AD" },
  "Modern Slang & Expressions": { label: "Slang & Vibes", dot: "#A7BCBD" },
  "Professional English": { label: "Career & Calls", dot: "#EDECDB" },
  "Advanced English": { label: "Cold & Sharp", dot: "#E5A9A9" },
  "IELTS Vocabulary": { label: "Exams & IELTS", dot: "#E6748E" },
  "Communication & Speaking": { label: "Debate & Speaking", dot: "#FFF2B2" },
  "Academic Vocabulary": { label: "Academic", dot: "#A8C6E7" },
  "Competitive Exams": { label: "Exam Prep", dot: "#FFE08A" },
  "Personality & Emotions": { label: "Mood & Mindset", dot: "#FFF7D6" },
  "Creative & Literary Words": { label: "Storytelling", dot: "#7FA8D6" },
};

function getPocketMeta(category: string, isCustom: boolean): { key: string; label: string; dot: string } {
  if (isCustom) return { key: "My Words", label: "My Words", dot: "#6BB1AD" };
  const mapped = CATEGORY_POCKET_META[category];
  if (mapped) return { key: mapped.label, label: mapped.label, dot: mapped.dot };
  return { key: category || "General", label: category || "General", dot: "#A7BCBD" };
}

export const BackpackView = memo(function BackpackView({
  backLabel,
  savedWords,
  customWords,
  onBack,
  onOpenWord,
  onTakeOutWord,
  onAddCustomWord,
  onStartFlashcards,
}: {
  backLabel: string;
  savedWords: readonly VocabularyWord[];
  customWords: readonly VocabularyWord[];
  onBack: () => void;
  onOpenWord: (word: VocabularyWord) => void;
  onTakeOutWord: (word: VocabularyWord) => void;
  onAddCustomWord: () => void;
  onStartFlashcards: () => void;
}) {
  const [selectedPocket, setSelectedPocket] = useState<string>("All");
  const [localQuery, setLocalQuery] = useState("");
  const [mascotMood, setMascotMood] = useState<BackpackMood>("idle");
  const [takingOutWord, setTakingOutWord] = useState<string | null>(null);
  const moodTimerRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (moodTimerRef.current !== null) window.clearTimeout(moodTimerRef.current);
  }, []);

  const customIdSet = useMemo(() => new Set(customWords.map((w) => w.id)), [customWords]);
  const savedIdSet = useMemo(() => new Set(savedWords.map((w) => w.id)), [savedWords]);

  const allPacked = useMemo(() => {
    const seen = new Set<string>();
    const list: VocabularyWord[] = [];
    for (const w of [...savedWords, ...customWords]) {
      if (seen.has(w.id)) continue;
      seen.add(w.id);
      list.push(w);
    }
    return list;
  }, [savedWords, customWords]);

  const pockets = useMemo(() => {
    const map = new Map<string, { key: string; label: string; dot: string; words: VocabularyWord[] }>();
    for (const w of allPacked) {
      const meta = getPocketMeta(w.category, customIdSet.has(w.id));
      let group = map.get(meta.key);
      if (!group) {
        group = { key: meta.key, label: meta.label, dot: meta.dot, words: [] };
        map.set(meta.key, group);
      }
      group.words.push(w);
    }
    return Array.from(map.values()).sort((a, b) => b.words.length - a.words.length);
  }, [allPacked, customIdSet]);

  const filteredPockets = useMemo(() => {
    const q = localQuery.trim().toLowerCase();
    return pockets
      .filter((p) => selectedPocket === "All" || p.key === selectedPocket)
      .map((p) => ({
        ...p,
        words: !q
          ? p.words
          : p.words.filter(
              (w) =>
                w.word.toLowerCase().includes(q) ||
                w.english.toLowerCase().includes(q) ||
                (w.hindi && w.hindi.toLowerCase().includes(q)),
            ),
      }))
      .filter((p) => p.words.length > 0);
  }, [pockets, selectedPocket, localQuery]);

  const handleTakeOut = (word: VocabularyWord) => {
    setMascotMood("sad");
    setTakingOutWord(word.word);
    if (moodTimerRef.current !== null) window.clearTimeout(moodTimerRef.current);
    moodTimerRef.current = window.setTimeout(() => {
      setMascotMood("idle");
      setTakingOutWord(null);
      moodTimerRef.current = null;
    }, 1150);
    onTakeOutWord(word);
  };

  return (
    <div className="worldly-section worldly-explore-page worldly-bp-screen">
      <button type="button" className="worldly-back-circle-row" onClick={onBack}>
        <span className="worldly-back-circle"><ChevronLeft size={20} strokeWidth={2.1} /></span>
        <span>{backLabel}</span>
      </button>

      {/* Backpack Hero Header with Living Blinking Doodle-Eye Mascot */}
      <header className="worldly-bp-hero-head">
        <div className="worldly-bp-hero-left">
          <span className={`worldly-bp-hero-mascot is-${mascotMood}`}>
            <BackpackIcon size={52} mood={mascotMood} packed={allPacked.length > 0} variant="mascot" />
          </span>
          <div className="worldly-bp-hero-copy">
            <h1 className="worldly-page-heading">Backpack</h1>
            <small>
              {takingOutWord
                ? `Taken “${takingOutWord}” out of backpack`
                : allPacked.length > 0
                  ? `${allPacked.length} ${allPacked.length === 1 ? "word" : "words"} · ${pockets.length} ${pockets.length === 1 ? "category" : "categories"}`
                  : "Double-tap words to pack them here"}
            </small>
          </div>
        </div>
        <button type="button" className="worldly-mywords-add-pill" onClick={onAddCustomWord}>
          <Plus size={16} strokeWidth={2.3} />
          <span>Add</span>
        </button>
      </header>

      {/* Category Filter Pills (Only Non-Empty Categories) */}
      {pockets.length > 1 && (
        <div className="worldly-pill-row worldly-explore-filters">
          <button
            type="button"
            className={`worldly-filter-pill ${selectedPocket === "All" ? "is-active" : ""}`}
            aria-pressed={selectedPocket === "All"}
            onClick={() => setSelectedPocket("All")}
          >
            All ({allPacked.length})
          </button>
          {pockets.map((p) => (
            <button
              key={p.key}
              type="button"
              className={`worldly-filter-pill ${selectedPocket === p.key ? "is-active" : ""}`}
              aria-pressed={selectedPocket === p.key}
              onClick={() => setSelectedPocket(p.key)}
            >
              {p.label} ({p.words.length})
            </button>
          ))}
        </div>
      )}

      {/* Search Filter inside Backpack */}
      {allPacked.length > 0 && (
        <label className="worldly-search">
          <Search size={17} />
          <input
            aria-label="Search words in your backpack"
            placeholder="Search your backpack…"
            value={localQuery}
            onChange={(e) => setLocalQuery(e.target.value)}
          />
          {localQuery && (
            <button
              type="button"
              className="worldly-search-clear-btn"
              aria-label="Clear filter"
              onClick={() => setLocalQuery("")}
            >
              <X size={15} />
            </button>
          )}
        </label>
      )}

      {/* Categorized Word Pockets */}
      {filteredPockets.length > 0 ? (
        <div className="worldly-bp-pockets">
          {filteredPockets.map((pocket) => (
            <section key={pocket.key} className="worldly-bp-pocket-group" aria-label={pocket.label}>
              <div className="worldly-bp-pocket-head">
                <span className="worldly-bp-pocket-title">
                  <span className="worldly-bp-pocket-dot" style={{ backgroundColor: pocket.dot }} aria-hidden="true" />
                  <strong>{pocket.label}</strong>
                </span>
                <span className="worldly-bp-pocket-count">{pocket.words.length}</span>
              </div>

              <div className="worldly-clean-word-list">
                {pocket.words.map((word) => (
                  <div key={word.id} className="worldly-word-row">
                    <button
                      type="button"
                      className="worldly-word-row-main"
                      onClick={() => onOpenWord(word)}
                    >
                      <span className="worldly-word-row-copy">
                        <strong className="worldly-word-row-name">{word.word}</strong>
                        <small className="worldly-word-row-meaning">{getOneLineSimpleMeaning(word)}</small>
                      </span>
                    </button>
                    {savedIdSet.has(word.id) && (
                      <button
                        type="button"
                        className="worldly-action-label"
                        title="Take out of backpack"
                        aria-label={`Take ${word.word} out of backpack`}
                        onClick={() => handleTakeOut(word)}
                      >
                        <X size={17} strokeWidth={2} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <div className="worldly-explore-empty-card worldly-bp-empty">
          <div className="worldly-bp-empty-icon">
            <BackpackIcon size={68} mood={allPacked.length === 0 ? "idle" : "sad"} variant="mascot" />
          </div>
          <strong>{localQuery.trim() ? "No matching words in backpack" : "Your backpack is empty"}</strong>
          <p>Double-tap any word on Home or tap the backpack icon to carry words by category.</p>
          <button type="button" className="worldly-ink-cta" onClick={onAddCustomWord}>
            <Plus size={16} /> Add a word
          </button>
        </div>
      )}

      {/* Footer Quick Actions */}
      {allPacked.length > 0 && (
        <div className="worldly-bp-footer-actions">
          <button type="button" className="worldly-ink-cta" onClick={onStartFlashcards}>
            <Layers size={17} />
            <span>Flashcard drill</span>
          </button>
        </div>
      )}
    </div>
  );
});
