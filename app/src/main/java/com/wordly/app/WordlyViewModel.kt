package com.wordly.app

import android.app.Application
import android.content.Intent
import androidx.compose.runtime.Immutable
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.wordly.app.data.AppThemeMode
import com.wordly.app.data.ComparisonPair
import com.wordly.app.data.DownloadProgress
import com.wordly.app.data.GlassAccent
import com.wordly.app.data.MainTab
import com.wordly.app.data.MilestoneItem
import com.wordly.app.data.PersistedProgress
import com.wordly.app.data.PreferencesStore
import com.wordly.app.data.TopicPack
import com.wordly.app.data.UpdateCheckUi
import com.wordly.app.data.UpdateInfo
import com.wordly.app.data.WordItem
import com.wordly.app.data.WordRepository
import com.wordly.app.data.rankForXp
import com.wordly.app.system.AppIconManager
import com.wordly.app.system.SpeechManager
import com.wordly.app.system.WordlyUpdater
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.time.LocalDate
import java.time.format.DateTimeFormatter

@Immutable
data class WordlyUiState(
    val loading: Boolean = true,
    val activeTab: MainTab = MainTab.Home,
    val progress: PersistedProgress = PersistedProgress(),
    val streakDays: Int = 0,
    val allWords: List<WordItem> = emptyList(),
    val reelWords: List<WordItem> = emptyList(),
    val wordOfTheDay: WordItem? = null,
    val comparisons: List<ComparisonPair> = emptyList(),
    val selectedWordDetail: WordItem? = null,
    val streakPopupOpen: Boolean = false,
    val addCustomWordPrefill: String? = null,
    val exploreSearchQuery: String = "",
    val exploreSearchActive: Boolean = false,
    val searchResults: List<WordItem> = emptyList(),
    val relatedTerms: List<String> = emptyList(),
    val relatedWords: List<WordItem> = emptyList(),
    val activeTopic: TopicPack? = null,
    val topicDifficulty: String = "All",
    val topicWords: List<WordItem> = emptyList(),
    val myWordsOpen: Boolean = false,
    val celebrationBurst: Int = 0,
    val celebrationTitle: String? = null,
    val celebrationBody: String? = null,
    val availableUpdate: UpdateInfo? = null,
    val updateDownloading: Boolean = false,
    val updateProgress: DownloadProgress? = null,
    val updateCheckUi: UpdateCheckUi = UpdateCheckUi.Hidden,
    val toastMessage: String? = null,
) {
    val milestones: List<MilestoneItem>
        get() = listOf(
            MilestoneItem("first-word", "First Step", "Learn your first word", progress.learnedIds.size.coerceAtMost(1), 1),
            MilestoneItem("streak-7", "7-Day Flame", "Keep a 7-day learning streak", streakDays.coerceAtMost(7), 7),
            MilestoneItem("words-25", "25 Words", "Learn 25 unique words", progress.learnedIds.size.coerceAtMost(25), 25),
            MilestoneItem("saved-10", "Word Keeper", "Save 10 favourite words", progress.savedIds.size.coerceAtMost(10), 10),
            MilestoneItem("quiz-5", "Sharp Recall", "Finish 5 practice quizzes", progress.quizzesDone.coerceAtMost(5), 5),
            MilestoneItem("words-100", "Century Club", "Learn 100 unique words", progress.learnedIds.size.coerceAtMost(100), 100),
        )
}

class WordlyViewModel(application: Application) : AndroidViewModel(application) {
    private val appCtx = application.applicationContext
    private val repo = WordRepository(appCtx)
    private val store = PreferencesStore(appCtx)
    private val speech = SpeechManager(appCtx)

    private val _uiState = MutableStateFlow(WordlyUiState())
    val uiState: StateFlow<WordlyUiState> = _uiState.asStateFlow()

    private var searchJob: Job? = null
    private var toastJob: Job? = null
    private var dismissedUpdateCode: Long = 0L

    init {
        viewModelScope.launch {
            val saved = withContext(Dispatchers.IO) { store.load() }
            val words = repo.loadCatalogue()
            val comps = repo.loadComparisons()
            val today = LocalDate.now()
            val wotd = repo.pickUniversalWordOfTheDay(words, today)
            val reel = repo.buildDailyReel(words, today)
            val streak = store.computeStreak(saved.activeDates, today)

            _uiState.update {
                it.copy(
                    loading = false,
                    progress = saved,
                    streakDays = streak,
                    allWords = words,
                    reelWords = reel,
                    wordOfTheDay = wotd,
                    comparisons = comps,
                )
            }

            if (wotd != null) {
                val schedule = repo.build30DayWidgetSchedule(words, today)
                withContext(Dispatchers.IO) { WordlyWidgetProvider.syncSchedule(appCtx, wotd, schedule) }
            }

            WordlyUpdateCheckReceiver.scheduleCheck(appCtx, 150_000L)
            checkUpdatesSilently()
        }
    }

    override fun onCleared() {
        speech.shutdown()
        super.onCleared()
    }

    fun selectTab(tab: MainTab) {
        _uiState.update {
            it.copy(
                activeTab = tab,
                exploreSearchActive = false,
                exploreSearchQuery = "",
                searchResults = emptyList(),
                relatedTerms = emptyList(),
                relatedWords = emptyList(),
                activeTopic = if (tab == MainTab.Explore) it.activeTopic else null,
                myWordsOpen = if (tab == MainTab.Explore) it.myWordsOpen else false,
            )
        }
    }

    fun speak(text: String, slow: Boolean = false) = speech.speak(text, slow)

    fun shareWord(word: WordItem) {
        val text = buildString {
            append(word.word)
            if (word.pronunciation.isNotBlank()) append(" (${word.pronunciation})")
            append("\n").append(word.english)
            if (word.hindi.isNotBlank()) append("\nHindi: ").append(word.hindi)
            if (word.example.isNotBlank()) append("\n\"${word.example}\"")
            append("\n— Wordly")
        }
        val intent = Intent(Intent.ACTION_SEND).apply {
            type = "text/plain"
            putExtra(Intent.EXTRA_TEXT, text)
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        runCatching { appCtx.startActivity(Intent.createChooser(intent, "Share word").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) }
    }

    fun openWordDetail(word: WordItem?) = _uiState.update { it.copy(selectedWordDetail = word) }
    fun setStreakPopupOpen(open: Boolean) = _uiState.update { it.copy(streakPopupOpen = open) }
    fun openAddCustomWord(prefill: String?) = _uiState.update { it.copy(addCustomWordPrefill = prefill) }

    fun saveCustomWord(wordText: String, meaning: String, hindi: String, example: String) {
        val cleanWord = wordText.trim()
        val cleanMeaning = meaning.trim()
        if (cleanWord.isEmpty() || cleanMeaning.isEmpty()) return
        val newItem = WordItem(
            id = "custom-${System.currentTimeMillis()}",
            word = cleanWord.replaceFirstChar { it.uppercaseChar() },
            pronunciation = "",
            english = cleanMeaning,
            hindi = hindi.trim(),
            example = example.trim(),
            synonyms = emptyList(),
            antonyms = emptyList(),
            category = "Everyday English",
            difficulty = "Intermediate",
            popularity = 92,
            isCustom = true,
        )
        mutateProgress { p ->
            p.copy(customWords = listOf(newItem) + p.customWords, savedIds = p.savedIds + newItem.id, xp = p.xp + 10)
        }
        _uiState.update { it.copy(addCustomWordPrefill = null) }
        showToast("Saved \"$cleanWord\"")
    }

    fun recordDiscovered(word: WordItem) {
        val today = LocalDate.now().format(DateTimeFormatter.ISO_LOCAL_DATE)
        val cur = _uiState.value.progress
        if (word.id in cur.todayDiscoveredIds && today in cur.activeDates) return
        mutateProgress { p ->
            p.copy(todayDiscoveredIds = p.todayDiscoveredIds + word.id, todayDateKey = today, activeDates = p.activeDates + today)
        }
    }

    fun toggleSaved(word: WordItem, announce: Boolean = true) {
        val wasSaved = word.id in _uiState.value.progress.savedIds
        mutateProgress { p -> p.copy(savedIds = if (wasSaved) p.savedIds - word.id else p.savedIds + word.id) }
        if (announce) showToast(if (wasSaved) "Removed from saved" else "Saved ${word.word}")
    }

    fun markLearned(word: WordItem, announce: Boolean = true) {
        val today = LocalDate.now().format(DateTimeFormatter.ISO_LOCAL_DATE)
        val already = word.id in _uiState.value.progress.learnedIds
        mutateProgress { p ->
            p.copy(
                learnedIds = p.learnedIds + word.id,
                todayDiscoveredIds = p.todayDiscoveredIds + word.id,
                todayDateKey = today,
                activeDates = p.activeDates + today,
                xp = p.xp + if (already) 0 else 8,
            )
        }
        if (announce && !already) showToast("Marked ${word.word} known (+8 XP)")
    }

    fun recordQuizCompleted(score: Int, total: Int) {
        val today = LocalDate.now().format(DateTimeFormatter.ISO_LOCAL_DATE)
        val earned = 15 + score * 4
        mutateProgress { p -> p.copy(quizzesDone = p.quizzesDone + 1, activeDates = p.activeDates + today, xp = p.xp + earned) }
        showToast("Quiz complete: $score/$total (+$earned XP)")
    }

    fun awardChatXp() {
        val today = LocalDate.now().format(DateTimeFormatter.ISO_LOCAL_DATE)
        mutateProgress { p -> p.copy(activeDates = p.activeDates + today, xp = p.xp + 12) }
    }

    fun setExploreSearchActive(active: Boolean) {
        _uiState.update {
            if (active) it.copy(exploreSearchActive = true)
            else it.copy(exploreSearchActive = false, exploreSearchQuery = "", searchResults = emptyList(), relatedTerms = emptyList(), relatedWords = emptyList())
        }
    }

    fun updateSearchQuery(query: String) {
        _uiState.update { it.copy(exploreSearchQuery = query, exploreSearchActive = true) }
        searchJob?.cancel()
        val trimmed = query.trim()
        if (trimmed.isEmpty()) {
            _uiState.update { it.copy(searchResults = emptyList(), relatedTerms = emptyList(), relatedWords = emptyList()) }
            return
        }
        searchJob = viewModelScope.launch {
            delay(65)
            val custom = _uiState.value.progress.customWords
            val (matches, rel) = withContext(Dispatchers.Default) {
                val found = repo.search(trimmed, custom, limit = 80)
                found to repo.relatedFor(trimmed, found.take(5))
            }
            _uiState.update { it.copy(searchResults = matches, relatedTerms = rel.first, relatedWords = rel.second) }
        }
    }

    fun saveSearchHistory(term: String) {
        val clean = term.trim()
        if (clean.length < 2) return
        mutateProgress { p ->
            p.copy(recentSearches = (listOf(clean) + p.recentSearches.filterNot { it.equals(clean, ignoreCase = true) }).take(8))
        }
    }

    fun clearSearchHistory() = mutateProgress { it.copy(recentSearches = emptyList()) }

    fun openTopic(topic: TopicPack?) {
        if (topic == null) {
            _uiState.update { it.copy(activeTopic = null, topicDifficulty = "All", topicWords = emptyList()) }
            return
        }
        val dateKey = LocalDate.now().format(DateTimeFormatter.ISO_LOCAL_DATE)
        val words = repo.wordsForTopic(_uiState.value.allWords, topic, "All", dateKey)
        _uiState.update { it.copy(activeTopic = topic, myWordsOpen = false, topicDifficulty = "All", topicWords = words, exploreSearchActive = false, exploreSearchQuery = "") }
    }

    fun setTopicDifficulty(diff: String) {
        val topic = _uiState.value.activeTopic ?: return
        val dateKey = LocalDate.now().format(DateTimeFormatter.ISO_LOCAL_DATE)
        val words = repo.wordsForTopic(_uiState.value.allWords, topic, diff, dateKey)
        _uiState.update { it.copy(topicDifficulty = diff, topicWords = words) }
    }

    fun setMyWordsOpen(open: Boolean) = _uiState.update { it.copy(myWordsOpen = open, activeTopic = if (open) null else it.activeTopic) }
    fun setThemeMode(mode: AppThemeMode) = mutateProgress { it.copy(themeMode = mode) }
    fun setAccent(accent: GlassAccent) = mutateProgress { it.copy(accent = accent) }
    fun setDailyGoal(goal: Int) = mutateProgress { it.copy(dailyGoal = goal.coerceIn(5, 30)) }

    fun setAppIcon(iconId: String) {
        val ok = AppIconManager.applyIcon(appCtx, iconId)
        mutateProgress { it.copy(appIconId = iconId) }
        showToast(if (ok) "App icon updated" else "Could not change icon on this launcher")
    }

    fun pinHomeWidget() {
        val accepted = WordlyWidgetProvider.requestPin(appCtx)
        showToast(if (accepted) "Confirm on your home screen" else "Add Wordly from your launcher widgets menu")
    }

    fun dismissCelebration() = _uiState.update { it.copy(celebrationTitle = null, celebrationBody = null) }
    fun clearConfetti() = _uiState.update { it.copy(celebrationBurst = 0) }

    fun checkUpdatesSilently(forceOpen: Boolean = false) {
        viewModelScope.launch {
            val latest = WordlyUpdater.checkLatestUpdate(appCtx)
            if (latest != null && (forceOpen || latest.versionCode != dismissedUpdateCode)) {
                _uiState.update { cur ->
                    val chosen = if (cur.availableUpdate != null && cur.availableUpdate.versionCode > latest.versionCode) cur.availableUpdate else latest
                    cur.copy(availableUpdate = chosen)
                }
            }
        }
    }

    fun checkUpdatesManually() {
        if (_uiState.value.updateCheckUi == UpdateCheckUi.Checking) return
        viewModelScope.launch {
            _uiState.update { it.copy(updateCheckUi = UpdateCheckUi.Checking) }
            val start = System.currentTimeMillis()
            val latest = WordlyUpdater.checkLatestUpdate(appCtx)
            val elapsed = System.currentTimeMillis() - start
            if (elapsed < 420) delay(420 - elapsed)
            if (latest != null) {
                dismissedUpdateCode = 0L
                _uiState.update { it.copy(updateCheckUi = UpdateCheckUi.Hidden, availableUpdate = latest) }
            } else {
                _uiState.update { it.copy(updateCheckUi = UpdateCheckUi.UpToDate) }
            }
        }
    }

    fun dismissUpdateCheckDialog() = _uiState.update { it.copy(updateCheckUi = UpdateCheckUi.Hidden) }

    fun dismissAvailableUpdate() {
        if (_uiState.value.updateDownloading) return
        dismissedUpdateCode = _uiState.value.availableUpdate?.versionCode ?: 0L
        _uiState.update { it.copy(availableUpdate = null) }
    }

    fun startUpdateDownload() {
        val current = _uiState.value.availableUpdate ?: return
        if (_uiState.value.updateDownloading) return
        viewModelScope.launch {
            _uiState.update { it.copy(updateDownloading = true, updateProgress = DownloadProgress(0, 0, 0)) }
            val fresher = WordlyUpdater.checkLatestUpdate(appCtx)
            val target = if (fresher != null && fresher.versionCode > current.versionCode) fresher else current
            if (target != current) _uiState.update { it.copy(availableUpdate = target) }

            val result = WordlyUpdater.downloadAndInstall(appCtx, target.apkUrl) { prog ->
                _uiState.update { it.copy(updateProgress = prog) }
            }
            _uiState.update { it.copy(updateDownloading = false, updateProgress = null) }
            result.onSuccess { status ->
                if (status == "permission_required") {
                    showToast("Allow update installs in settings, then tap Update now again.")
                } else {
                    _uiState.update { it.copy(availableUpdate = null) }
                    showToast("Tap Install to finish updating.")
                }
            }.onFailure { err ->
                showToast(err.message ?: "Update could not be downloaded.")
            }
        }
    }

    fun showToast(message: String) {
        toastJob?.cancel()
        _uiState.update { it.copy(toastMessage = message) }
        toastJob = viewModelScope.launch {
            delay(2300)
            _uiState.update { cur -> if (cur.toastMessage == message) cur.copy(toastMessage = null) else cur }
        }
    }

    fun handleHardwareBack(): Boolean {
        val s = _uiState.value
        return when {
            s.availableUpdate != null && !s.updateDownloading -> { dismissAvailableUpdate(); true }
            s.updateCheckUi == UpdateCheckUi.UpToDate -> { dismissUpdateCheckDialog(); true }
            s.celebrationTitle != null -> { dismissCelebration(); true }
            s.addCustomWordPrefill != null -> { openAddCustomWord(null); true }
            s.selectedWordDetail != null -> { openWordDetail(null); true }
            s.streakPopupOpen -> { setStreakPopupOpen(false); true }
            s.exploreSearchActive -> { setExploreSearchActive(false); true }
            s.activeTopic != null -> { openTopic(null); true }
            s.myWordsOpen -> { setMyWordsOpen(false); true }
            s.activeTab != MainTab.Home -> { selectTab(MainTab.Home); true }
            else -> false
        }
    }

    private fun mutateProgress(transform: (PersistedProgress) -> PersistedProgress) {
        val before = _uiState.value
        val beforeRank = rankForXp(before.progress.xp)
        val beforeUnlocked = before.milestones.filter { it.unlocked }.map { it.id }.toSet()

        val next = transform(before.progress)
        val nextStreak = store.computeStreak(next.activeDates)
        val nextRank = rankForXp(next.xp)
        val tempState = before.copy(progress = next, streakDays = nextStreak)
        val newlyUnlocked = tempState.milestones.firstOrNull { it.unlocked && it.id !in beforeUnlocked }
        val celebrateLevel = nextRank.level > beforeRank.level

        _uiState.update { cur ->
            cur.copy(
                progress = next,
                streakDays = nextStreak,
                celebrationBurst = if (celebrateLevel || newlyUnlocked != null) cur.celebrationBurst + 1 else cur.celebrationBurst,
                celebrationTitle = when {
                    celebrateLevel -> "Level ${nextRank.level} · ${nextRank.title}"
                    newlyUnlocked != null -> newlyUnlocked.title
                    else -> cur.celebrationTitle
                },
                celebrationBody = when {
                    celebrateLevel -> "You reached ${next.xp} XP. Keep your momentum rolling."
                    newlyUnlocked != null -> newlyUnlocked.summary
                    else -> cur.celebrationBody
                },
            )
        }
        viewModelScope.launch(Dispatchers.IO) { store.save(next) }
    }
}
