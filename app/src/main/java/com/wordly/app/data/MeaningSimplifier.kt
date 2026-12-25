package com.wordly.app.data

import java.util.concurrent.ConcurrentHashMap

object MeaningSimplifier {
    private val overrides = mapOf(
        "general" to Pair("Common or covering everything", "Not limited to one specific group; applying broadly to most things."),
        "left" to Pair("The left-hand side", "On or toward the left side of your body or direction."),
        "right" to Pair("Correct, true, or exact", "Completely accurate, fair, or on the right-hand side."),
        "young" to Pair("Early in life or new", "Having lived or existed for only a short time."),
        "round" to Pair("Shaped like a circle or ball", "Curved smoothly like a circle, or rounded to a whole number."),
        "love" to Pair("Deep care and affection", "Strong fondness, warmth, or great enjoyment for someone or something."),
        "smile" to Pair("A warm, happy expression", "Curving your mouth upward to show happiness or friendliness."),
        "especially" to Pair("More than usual; mainly", "Used to single out one thing that stands out above the rest."),
        "certain" to Pair("Completely sure and fixed", "Known for sure without any doubt."),
        "action" to Pair("Doing something actively", "Taking a step or moving with energy to make something happen."),
        "near" to Pair("Close by in distance or time", "Only a short distance or short time away."),
        "early" to Pair("Near the start or ahead of time", "Happening near the beginning or sooner than expected."),
        "kind" to Pair("Gentle, caring, and helpful", "Showing genuine warmth, patience, and care toward others."),
        "considerable" to Pair("Noticeably large or big", "Big enough in size or amount to really matter."),
        "acute" to Pair("Sharp, quick, or intense", "Very sharp in noticing details, or strong and sudden."),
        "strong" to Pair("Powerful and solid", "Having high physical strength, force, or firm resolve."),
        "complete" to Pair("Whole and fully finished", "Having every part needed, with nothing left out."),
        "direct" to Pair("Straight and clear", "Going straight to the point without detours or confusion."),
        "popular" to Pair("Liked by many people", "Widely enjoyed, trendy, or well known by lots of people."),
        "normal" to Pair("Usual, everyday, and typical", "Matching what is ordinary or commonly expected."),
        "huge" to Pair("Extremely large or massive", "Far bigger in size, scale, or impact than usual."),
        "surprised" to Pair("Caught off guard in wonder", "Feeling sudden amazement because something unexpected happened."),
    )

    private val prefixes = listOf(
        Regex("^being or located on or directed toward\\s+", RegexOption.IGNORE_CASE) to "Toward ",
        Regex("^being or occurring at\\s+", RegexOption.IGNORE_CASE) to "Happening at ",
        Regex("^having or demonstrating (?:an? )?ability to\\s+", RegexOption.IGNORE_CASE) to "Able to ",
        Regex("^having or showing (?:an? )?", RegexOption.IGNORE_CASE) to "Showing ",
        Regex("^having or involving or consisting of\\s+", RegexOption.IGNORE_CASE) to "Made of ",
        Regex("^having or characterized by\\s+", RegexOption.IGNORE_CASE) to "Marked by ",
        Regex("^conforming with or constituting (?:an? )?", RegexOption.IGNORE_CASE) to "Matching ",
        Regex("^characteristic of or meant for\\s+", RegexOption.IGNORE_CASE) to "Meant for ",
        Regex("^concerning or affecting\\s+", RegexOption.IGNORE_CASE) to "About ",
        Regex("^of or relating to the study of\\s+", RegexOption.IGNORE_CASE) to "About ",
        Regex("^of or relating to\\s+", RegexOption.IGNORE_CASE) to "Related to ",
        Regex("^relating to or characteristic of\\s+", RegexOption.IGNORE_CASE) to "Related to ",
        Regex("^in an? early period of\\s+", RegexOption.IGNORE_CASE) to "Early in ",
        Regex("^to a distinctly greater extent or degree than\\s+", RegexOption.IGNORE_CASE) to "Much more than ",
        Regex("^the trait of being\\s+", RegexOption.IGNORE_CASE) to "Being ",
        Regex("^the quality of being\\s+", RegexOption.IGNORE_CASE) to "Being ",
        Regex("^the state of being\\s+", RegexOption.IGNORE_CASE) to "Being ",
        Regex("^the condition of being\\s+", RegexOption.IGNORE_CASE) to "Being ",
        Regex("^the act of\\s+", RegexOption.IGNORE_CASE) to "Act of ",
        Regex("^a person who\\s+", RegexOption.IGNORE_CASE) to "Someone who ",
        Regex("^an individual who\\s+", RegexOption.IGNORE_CASE) to "Someone who ",
    )

    private val parenRegex = Regex("\\s*\\([^)]*\\)")
    private val multiSpaceRegex = Regex("\\s+")
    private val tripleOrRegex = Regex("\\b([a-z]+)\\s+or\\s+([a-z]+)\\s+or\\s+([a-z]+)(?:\\s+or\\s+[a-z]+)*", RegexOption.IGNORE_CASE)
    private val tripleAndRegex = Regex("\\b([a-z]+)\\s+and\\s+([a-z]+)\\s+and\\s+([a-z]+)", RegexOption.IGNORE_CASE)
    private val trailingStopRegex = Regex("\\s+(?:of|to|in|for|or|and|with|by|at|on|a|an|the)$", RegexOption.IGNORE_CASE)

    private val shortCache = ConcurrentHashMap<String, String>()
    private val clearCache = ConcurrentHashMap<String, String>()

    fun oneLine(word: WordItem): String {
        val key = "${word.id}:${word.english}"
        shortCache[key]?.let { return it }
        val custom = overrides[word.word.trim().lowercase()]?.first
        val out = custom ?: shorten(clean(word.english), 52)
        if (shortCache.size > 3000) shortCache.clear()
        shortCache[key] = out
        return out
    }

    fun clear(word: WordItem): String {
        val key = "${word.id}:${word.english}"
        clearCache[key]?.let { return it }
        val custom = overrides[word.word.trim().lowercase()]?.second
        var out = custom ?: clean(word.english)
        if (out.isNotEmpty() && out.last() !in setOf('.', '!', '?')) out += "."
        if (clearCache.size > 3000) clearCache.clear()
        clearCache[key] = out
        return out
    }

    private fun clean(raw: String): String {
        var text = raw.trim()
        if (text.isEmpty()) return ""
        text = parenRegex.replace(text, " ").replace(multiSpaceRegex, " ").trim()
        for ((pattern, replacement) in prefixes) {
            if (pattern.containsMatchIn(text)) {
                text = pattern.replaceFirst(text, replacement).trim()
                break
            }
        }
        text = tripleOrRegex.replace(text, "$1 or $2")
        text = tripleAndRegex.replace(text, "$1 and $2")
        text = text
            .replace(Regex("\\birrevocably\\b", RegexOption.IGNORE_CASE), "permanently")
            .replace(Regex("\\bdistinctly\\b", RegexOption.IGNORE_CASE), "clearly")
            .replace(Regex("\\bprecisely\\b", RegexOption.IGNORE_CASE), "exactly")
            .replace(Regex("\\bhis or her\\b", RegexOption.IGNORE_CASE), "their")
            .replace(multiSpaceRegex, " ")
            .trim()
        if (text.isEmpty()) return raw.trim()
        return text.replaceFirstChar { it.uppercaseChar() }
    }

    private fun shorten(cleaned: String, maxChars: Int): String {
        var text = cleaned.trimEnd('.', '!', '?', ' ')
        val semi = text.indexOfFirst { it == ';' || it == ':' }
        if (semi >= 14) text = text.substring(0, semi).trim()
        if (text.length <= maxChars) return text
        val comma = text.indexOf(", ")
        if (comma in 16..maxChars) return text.substring(0, comma).trim()
        val cut = text.substring(0, maxChars - 1)
        val lastSpace = cut.lastIndexOf(' ')
        val safe = (if (lastSpace > 16) cut.substring(0, lastSpace) else cut).trimEnd(',', ';', ':', ' ')
        return trailingStopRegex.replace(safe, "").trim()
    }
}
