package com.wordly.app.data

import android.content.Context
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import java.time.LocalDate
import java.time.format.DateTimeFormatter
import kotlin.math.abs

data class IndexedWord(
    val item: WordItem,
    val termLower: String,
    val englishLower: String,
    val hindiLower: String,
    val categoryLower: String,
    val synonymsLower: List<String>,
)

class WordRepository(private val context: Context) {
    private val categoryNames = listOf(
        "Everyday English",
        "Advanced English",
        "Communication & Speaking",
        "Personality & Emotions",
        "Professional English",
        "Academic Vocabulary",
        "IELTS Vocabulary",
        "Competitive Exams",
        "Modern Slang & Expressions",
        "Creative & Literary Words",
    )
    private val difficulties = listOf("Beginner", "Intermediate", "Advanced")

    @Volatile private var cachedWords: List<WordItem> = emptyList()
    @Volatile private var cachedIndex: List<IndexedWord> = emptyList()
    @Volatile private var cachedComparisons: List<ComparisonPair> = emptyList()

    suspend fun loadCatalogue(): List<WordItem> = withContext(Dispatchers.IO) {
        if (cachedWords.isNotEmpty()) return@withContext cachedWords
        val seen = HashSet<String>(11000)
        val combined = ArrayList<WordItem>(10650)

        runCatching {
            val raw = context.assets.open("core_words.json").bufferedReader().use { it.readText() }
            val arr = JSONArray(raw)
            for (i in 0 until arr.length()) {
                val obj = arr.getJSONObject(i)
                val id = obj.optString("id").trim()
                val word = obj.optString("word").trim()
                if (id.isEmpty() || word.isEmpty() || !seen.add(id.lowercase())) continue
                combined.add(
                    WordItem(
                        id = id,
                        word = word,
                        pronunciation = obj.optString("pronunciation"),
                        english = obj.optString("english"),
                        hindi = obj.optString("hindi"),
                        example = obj.optString("example"),
                        synonyms = jsonStringList(obj.optJSONArray("synonyms")),
                        antonyms = jsonStringList(obj.optJSONArray("antonyms")),
                        category = obj.optString("category", "Everyday English"),
                        difficulty = obj.optString("difficulty", "Intermediate"),
                        popularity = obj.optInt("popularity", 85),
                    )
                )
            }
        }

        runCatching {
            val raw = context.assets.open("wordbank.json").bufferedReader().use { it.readText() }
            val arr = JSONArray(raw)
            for (i in 0 until arr.length()) {
                val row = arr.optJSONArray(i) ?: continue
                val word = row.optString(0).trim()
                if (word.isEmpty()) continue
                val id = word.lowercase().replace(Regex("[^a-z0-9]+"), "-").trim('-').ifEmpty { "word-$i" }
                if (!seen.add(id)) continue
                val catIdx = row.optInt(2, 0).coerceIn(0, categoryNames.lastIndex)
                val diffIdx = row.optInt(3, 1).coerceIn(0, difficulties.lastIndex)
                val pop = row.optInt(4, 65)
                val pron = row.optString(5, "")
                val eng = row.optString(6, "").trim().ifEmpty { "Common English word." }
                combined.add(
                    WordItem(
                        id = id,
                        word = word,
                        pronunciation = pron,
                        english = eng,
                        hindi = "",
                        example = "",
                        synonyms = emptyList(),
                        antonyms = emptyList(),
                        category = categoryNames[catIdx],
                        difficulty = difficulties[diffIdx],
                        popularity = pop,
                    )
                )
            }
        }

        cachedWords = combined
        cachedIndex = combined.map { w ->
            IndexedWord(
                item = w,
                termLower = w.word.lowercase(),
                englishLower = w.english.lowercase(),
                hindiLower = w.hindi.lowercase(),
                categoryLower = w.category.lowercase(),
                synonymsLower = w.synonyms.map { it.lowercase() },
            )
        }
        combined
    }

    suspend fun loadComparisons(): List<ComparisonPair> = withContext(Dispatchers.IO) {
        if (cachedComparisons.isNotEmpty()) return@withContext cachedComparisons
        val list = ArrayList<ComparisonPair>(100)
        runCatching {
            val raw = context.assets.open("comparisons.json").bufferedReader().use { it.readText() }
            val arr = JSONArray(raw)
            for (i in 0 until arr.length()) {
                val obj = arr.getJSONObject(i)
                val id = obj.optString("id")
                val left = obj.optString("left")
                val right = obj.optString("right")
                if (id.isNotEmpty() && left.isNotEmpty() && right.isNotEmpty()) {
                    list.add(
                        ComparisonPair(
                            id = id,
                            left = left,
                            right = right,
                            leftPhonetic = obj.optString("leftPhonetic"),
                            rightPhonetic = obj.optString("rightPhonetic"),
                            leftMeaning = obj.optString("leftMeaning"),
                            rightMeaning = obj.optString("rightMeaning"),
                            leftHindi = obj.optString("leftHindi"),
                            rightHindi = obj.optString("rightHindi"),
                            leftExample = obj.optString("leftExample"),
                            rightExample = obj.optString("rightExample"),
                            keyDifference = obj.optString("keyDifference"),
                            easyCommonExample = obj.optString("easyCommonExample"),
                        )
                    )
                }
            }
        }
        cachedComparisons = list
        list
    }

    fun search(query: String, customWords: List<WordItem>, limit: Int = 60): List<WordItem> {
        val q = query.trim().lowercase()
        if (q.isEmpty()) return emptyList()
        val scored = ArrayList<Pair<WordItem, Int>>(minOf(limit * 2, 160))

        for (w in customWords) {
            val t = w.word.lowercase()
            val score = when {
                t == q -> 105
                t.startsWith(q) -> 95
                t.contains(q) -> 84
                w.english.lowercase().contains(q) -> 50
                else -> 0
            }
            if (score > 0) scored.add(w to score)
        }

        for (entry in cachedIndex) {
            val score = when {
                entry.termLower == q -> 100
                entry.termLower.startsWith(q) -> 90
                entry.termLower.contains(q) -> 82
                entry.synonymsLower.contains(q) -> 68
                entry.categoryLower.contains(q) -> 60
                entry.englishLower.contains(q) -> 46
                entry.hindiLower.isNotEmpty() && entry.hindiLower.contains(q) -> 44
                else -> 0
            }
            if (score > 0) scored.add(entry.item to score)
        }
        scored.sortByDescending { it.second }
        return scored.take(limit).map { it.first }
    }

    fun relatedFor(query: String, topMatches: List<WordItem>): Pair<List<String>, List<WordItem>> {
        val q = query.trim().lowercase()
        if (q.isEmpty() || topMatches.isEmpty()) return emptyList<String>() to emptyList()
        val shownIds = topMatches.mapTo(HashSet()) { it.id }
        val shownTerms = topMatches.mapTo(HashSet()) { it.word.lowercase() }
        val terms = LinkedHashSet<String>()
        for (m in topMatches.take(3)) {
            for (rel in m.synonyms + m.antonyms) {
                val c = rel.trim()
                if (c.length >= 2 && c.lowercase() != q && c.lowercase() !in shownTerms) terms.add(c)
            }
        }
        val targetLower = terms.mapTo(HashSet()) { it.lowercase() }
        val topCats = topMatches.take(2).mapTo(HashSet()) { it.category }
        val relatedWords = ArrayList<WordItem>(6)
        val seen = HashSet<String>()
        for (entry in cachedIndex) {
            if (relatedWords.size >= 6) break
            if (entry.item.id in shownIds || entry.item.id in seen) continue
            if (entry.termLower in targetLower || q in entry.synonymsLower) {
                seen.add(entry.item.id)
                relatedWords.add(entry.item)
            }
        }
        if (relatedWords.size < 4 && topCats.isNotEmpty()) {
            for (entry in cachedIndex) {
                if (relatedWords.size >= 4) break
                if (entry.item.id in shownIds || entry.item.id in seen) continue
                if (entry.item.category in topCats) {
                    seen.add(entry.item.id)
                    relatedWords.add(entry.item)
                }
            }
        }
        return terms.take(8) to relatedWords
    }

    fun pickUniversalWordOfTheDay(allWords: List<WordItem>, date: LocalDate = LocalDate.now()): WordItem? {
        if (allWords.isEmpty()) return null
        val rich = allWords.filter { it.english.isNotEmpty() && it.hindi.isNotEmpty() && it.example.isNotEmpty() }
        val trending = rich.filter { it.popularity >= 84 }
        val pool = when {
            trending.size >= 24 -> trending
            rich.isNotEmpty() -> rich
            else -> allWords
        }
        val dateKey = date.format(DateTimeFormatter.ISO_LOCAL_DATE)
        return pool[abs(fnvHash("wordly-universal-wotd:$dateKey")) % pool.size]
    }

    fun buildDailyReel(allWords: List<WordItem>, date: LocalDate = LocalDate.now()): List<WordItem> {
        val rich = allWords.filter { it.hindi.isNotEmpty() && it.example.isNotEmpty() }
        val pool = if (rich.size >= 30) rich else allWords
        val dateKey = date.format(DateTimeFormatter.ISO_LOCAL_DATE)
        return seededShuffle(pool, "wordly-daily-reel:$dateKey").take(36)
    }

    fun wordsForTopic(allWords: List<WordItem>, topic: TopicPack, difficulty: String, dateKey: String): List<WordItem> {
        val filtered = allWords.filter { w ->
            w.category in topic.categories && (difficulty == "All" || w.difficulty.equals(difficulty, ignoreCase = true))
        }
        val rich = filtered.filter { it.hindi.isNotEmpty() && it.example.isNotEmpty() }
        val rest = filtered.filterNot { it.hindi.isNotEmpty() && it.example.isNotEmpty() }
        return seededShuffle(rich, "topic:${topic.id}:$dateKey") + seededShuffle(rest, "topic-rest:${topic.id}:$dateKey")
    }

    fun build30DayWidgetSchedule(allWords: List<WordItem>, start: LocalDate = LocalDate.now()): Map<String, WordItem> {
        val map = LinkedHashMap<String, WordItem>(30)
        for (offset in 0 until 30) {
            val d = start.plusDays(offset.toLong())
            pickUniversalWordOfTheDay(allWords, d)?.let { map[d.format(DateTimeFormatter.ISO_LOCAL_DATE)] = it }
        }
        return map
    }

    private fun jsonStringList(arr: JSONArray?): List<String> {
        if (arr == null) return emptyList()
        return buildList(arr.length()) {
            for (i in 0 until arr.length()) {
                val s = arr.optString(i).trim()
                if (s.isNotEmpty()) add(s)
            }
        }
    }

    private fun fnvHash(text: String): Int {
        var h = 0x811c9dc5.toInt()
        for (ch in text) {
            h = h xor ch.code
            h *= 0x01000193
        }
        return h
    }

    private fun <T> seededShuffle(items: List<T>, seedStr: String): List<T> {
        if (items.size <= 1) return items
        val list = items.toMutableList()
        var state = fnvHash(seedStr).toLong() and 0xFFFFFFFFL
        for (i in list.lastIndex downTo 1) {
            state = (state * 1664525L + 1013904223L) and 0xFFFFFFFFL
            val j = (state % (i + 1)).toInt()
            val tmp = list[i]
            list[i] = list[j]
            list[j] = tmp
        }
        return list
    }
}
