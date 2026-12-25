package com.wordly.app

import com.wordly.app.data.BotConfig
import com.wordly.app.data.ChatbotEngine
import com.wordly.app.data.MeaningSimplifier
import com.wordly.app.data.WordItem
import com.wordly.app.data.rankForXp
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class WordlyCoreTest {
    @Test
    fun meaningSimplifierShortensVerboseDefinitions() {
        val sample = WordItem(
            id = "considerable",
            word = "Considerable",
            pronunciation = "/kənˈsɪd.ər.ə.bəl/",
            english = "Large or relatively large in number or amount or extent or degree.",
            hindi = "",
            example = "",
            synonyms = emptyList(),
            antonyms = emptyList(),
            category = "Everyday English",
            difficulty = "Intermediate",
            popularity = 90,
        )
        val oneLine = MeaningSimplifier.oneLine(sample)
        assertTrue(oneLine.length <= 54)
        assertTrue(oneLine.isNotBlank())
    }

    @Test
    fun xpRanksProgressProperly() {
        assertEquals(1, rankForXp(0).level)
        assertEquals(2, rankForXp(100).level)
        assertEquals(6, rankForXp(1500).level)
    }

    @Test
    fun chatbotEvaluatesGrammarAndRepliesNaturally() {
        val fb = ChatbotEngine.evaluateReply("I didn't went there yesterday", "Where were you?")
        assertEquals("Can improve", fb.rating)
        val reply = ChatbotEngine.reply("I had a great day at college", BotConfig(), emptyList())
        assertTrue(reply.isNotBlank())
    }
}
