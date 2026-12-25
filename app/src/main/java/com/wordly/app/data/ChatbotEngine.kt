package com.wordly.app.data

import kotlin.math.abs

object ChatbotEngine {
    val relations = listOf("Best Friend", "Interviewer", "Mentor", "Teacher", "Doctor", "Girlfriend", "Father", "Boss")
    val natures = listOf("Warm & Kind", "Funny & Chill", "Strict & Honest", "Calm & Wise", "Direct & Simple")
    val situations = listOf("Daily catch-up", "Job interview", "Study help", "Asking for advice", "First meeting", "Late-night talk")

    fun greeting(config: BotConfig): String = when {
        config.relation == "Interviewer" || config.situation == "Job interview" ->
            if (config.nature == "Strict & Honest") {
                "Thanks for coming on time. Give me a crisp intro about yourself and your strongest project."
            } else {
                "Welcome! Get comfortable and start by telling me a little about yourself."
            }
        config.relation == "Doctor" -> "Hello, please have a seat. Tell me what's been bothering you lately."
        config.relation == "Teacher" || config.situation == "Study help" -> "Hi! Pull up a chair. Tell me which topic feels tricky today."
        config.relation == "Best Friend" && config.nature == "Funny & Chill" -> "Bro! Survived today or barely alive? Tell me what went down."
        config.relation == "Girlfriend" -> "Hey you! Glad we finally got a quiet minute to talk. How was your day?"
        config.relation == "Father" -> "Hey beta, good to sit down and talk. How did your day go?"
        config.relation == "Boss" -> "Hey, quick sync — how are things moving on your current task?"
        else -> "Hey! Good to catch up. Tell me what's been on your mind today."
    }

    fun evaluateReply(text: String, lastBotText: String): ReplyFeedback {
        val trimmed = text.trim()
        val lower = trimmed.lowercase()
        val words = trimmed.split(Regex("\\s+")).filter { it.isNotEmpty() }

        val grammarChecks = listOf(
            Regex("\\bi\\s+(is|are)\\b") to "Use \"I am\" instead of \"I is / I are\".",
            Regex("\\b(he|she|it)\\s+(don't|dont|do not|have)\\b") to "Use \"doesn't\" or \"has\" with he/she/it.",
            Regex("\\bdidn't\\s+(went|did|saw|ate|came|told|bought|took|got)\\b") to "Use the base verb after \"didn't\" (like \"didn't go\").",
            Regex("\\bmore\\s+(better|easier|faster|harder|worse)\\b") to "Drop \"more\" — say \"much better / easier\".",
            Regex("\\bi\\s+am\\s+agree\\b") to "Say simply \"I agree\" without \"am\".",
            Regex("\\bdiscuss\\s+about\\b") to "Say \"discuss it\" directly without \"about\".",
            Regex("\\brevert\\s+back\\b|\\breturn\\s+back\\b|\\breply\\s+back\\b") to "Drop \"back\" — \"reply\" or \"return\" already means back.",
        )
        for ((pattern, tip) in grammarChecks) {
            if (pattern.containsMatchIn(lower)) {
                return ReplyFeedback("Can improve", "Clear meaning, quick fix:", tip)
            }
        }
        val quickNatural = words.size <= 2 && lastBotText.contains("?") &&
            Regex("^(yes|yeah|yep|no|nope|nah|sure|fine|good|great|maybe|today|yesterday)\\b").containsMatchIn(lower)
        if (quickNatural) return ReplyFeedback("Good", "Natural quick answer.")
        if (words.size <= 2) {
            return ReplyFeedback("Can improve", "A bit short — try a full sentence.", "Add a quick detail after \"$trimmed\".")
        }
        if (words.size >= 5) return ReplyFeedback("Great", "Clear, natural everyday English.")
        return ReplyFeedback("Good", "Simple and easy to understand.")
    }

    fun reply(userText: String, config: BotConfig, history: List<ChatMessage>): String {
        val lower = userText.trim().lowercase()
        val used = history.filter { !it.isUser }.map { it.text.lowercase() }.toSet()
        val lastWasQuestion = history.lastOrNull { !it.isUser }?.text?.trim()?.endsWith("?") == true
        val seed = userText.length * 7 + history.size * 13 + config.relation.length

        fun pick(options: List<String>): String {
            val fresh = options.filterNot { it.lowercase() in used }
            val pool = fresh.ifEmpty { options }
            val preferred = if (lastWasQuestion) pool.filterNot { it.trim().endsWith("?") }.ifEmpty { pool } else pool
            return preferred[abs(seed) % preferred.size]
        }

        if (Regex("\\b(bye|good night|goodnight|see you|gotta go|sleep)\\b").containsMatchIn(lower)) {
            return pick(listOf("Alright, get proper rest and take care. Talk soon!", "Good talking with you today. Catch you later!"))
        }
        if (Regex("\\b(how are you|how r u|what about you|and you|wbu|hbu)\\b").containsMatchIn(lower)) {
            return pick(listOf("Doing really well today, thanks for asking — pretty relaxed right now.", "Pretty chill on my side too! Glad we're talking."))
        }
        if (Regex("\\b(sorry|apologize|my fault|my mistake|forgive)\\b").containsMatchIn(lower)) {
            return pick(listOf("No hard feelings at all. Owning it honestly says a lot.", "All good — don't overthink it, we're completely fine."))
        }
        if (Regex("\\b(thank|thanks|thx|appreciate)\\b").containsMatchIn(lower)) {
            return pick(listOf("Anytime! Always glad to help.", "You're very welcome!"))
        }
        if (Regex("\\b(exam|study|college|class|homework|notes|test|marks)\\b").containsMatchIn(lower)) {
            return pick(listOf(
                "Breaking tough chapters into 25-minute focused blocks makes a massive difference.",
                "You're putting in steady effort — just remember to take short breaks so your head stays fresh.",
            ))
        }
        if (Regex("\\b(job|interview|work|office|placement|resume|deadline|project|app|code|kotlin)\\b").containsMatchIn(lower)) {
            return if (config.relation == "Interviewer" || config.situation == "Job interview") {
                pick(listOf(
                    "That's a crisp, practical explanation. Real examples stand out much more than memorized lines.",
                    "Solid clarity there. Now tell me how you stayed calm under a tight deadline.",
                ))
            } else {
                pick(listOf(
                    "That sounds genuinely solid. Step-by-step execution always beats overthinking.",
                    "Nice progress — keeping things clean and focused always pays off.",
                ))
            }
        }
        if (Regex("\\b(tired|stressed|overwhelmed|anxious|sad|upset|bad day|worried|exhausted)\\b").containsMatchIn(lower)) {
            return pick(listOf(
                "That sounds genuinely heavy. Step away for 15 minutes, drink water, and let your mind breathe.",
                "Rough days happen to everyone — you don't have to fix everything tonight. I'm right here.",
            ))
        }
        if (Regex("\\b(happy|excited|awesome|great|won|passed|proud|good news|selected)\\b").containsMatchIn(lower)) {
            return pick(listOf("Yes! Genuinely so happy for you — you earned that completely.", "That's awesome news! Enjoy the moment properly."))
        }
        if (userText.trim().endsWith("?")) {
            return pick(listOf(
                "Honestly, go with the simpler path first — taking one clean step beats staying stuck deciding.",
                "From my side, it sounds totally doable if you stay consistent with it.",
            ))
        }
        return when (config.nature) {
            "Funny & Chill" -> pick(listOf("Haha, fair enough — honestly I respect that vibe.", "Okay that's actually super relatable. Life really keeps throwing plot twists."))
            "Strict & Honest" -> pick(listOf("Fair point. Stay locked on the main goal and cut out the noise.", "Good. Clear thinking and daily discipline win every time."))
            "Calm & Wise" -> pick(listOf("That's a grounded way to look at it. Things always get clearer when you slow down.", "Steady progress always outlasts rushing."))
            else -> pick(listOf("That makes complete sense. Sounds like you have a really good handle on it.", "I totally get what you mean. Glad you shared that.", "True, solid point. What are you planning to do next?"))
        }
    }
}
