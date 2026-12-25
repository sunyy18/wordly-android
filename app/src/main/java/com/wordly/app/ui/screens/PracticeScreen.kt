package com.wordly.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.wordly.app.WordlyUiState
import com.wordly.app.data.BotConfig
import com.wordly.app.data.ChatMessage
import com.wordly.app.data.ChatbotEngine
import com.wordly.app.data.ComparisonPair
import com.wordly.app.data.MeaningSimplifier
import com.wordly.app.data.TopicIconKind
import com.wordly.app.data.WordItem
import com.wordly.app.ui.components.GlassCard
import com.wordly.app.ui.components.MinimalGlyph
import com.wordly.app.ui.components.TopicColoredIcon
import com.wordly.app.ui.components.bounceClick
import com.wordly.app.ui.theme.LocalWordlyGlass
import com.wordly.app.ui.theme.WordlyDisplaySerif
import kotlinx.coroutines.delay

private enum class PracticeView { Hub, Quiz, Compare, Chat }
private enum class QuizType(val title: String, val subtitle: String) {
    Meaning("Meaning quiz", "Pick the right meaning"),
    Hindi("Hindi check", "Match English to Hindi"),
    Sprint("Timed sprint", "30-second speed round"),
}

@Composable
fun PracticeScreen(
    state: WordlyUiState,
    onQuizFinished: (Int, Int) -> Unit,
    onChatXp: () -> Unit,
    onSpeak: (String) -> Unit,
) {
    val g = LocalWordlyGlass.current
    var view by remember { mutableStateOf(PracticeView.Hub) }
    var activeQuiz by remember { mutableStateOf(QuizType.Meaning) }

    when (view) {
        PracticeView.Quiz -> QuizSessionScreen(
            type = activeQuiz,
            words = state.reelWords.ifEmpty { state.allWords.take(40) },
            onBack = { view = PracticeView.Hub },
            onFinish = { s, t -> onQuizFinished(s, t) },
        )
        PracticeView.Compare -> CompareStudioScreen(
            pairs = state.comparisons,
            onSpeak = onSpeak,
            onBack = { view = PracticeView.Hub },
        )
        PracticeView.Chat -> ChatPracticeScreen(
            onAwardXp = onChatXp,
            onBack = { view = PracticeView.Hub },
        )
        PracticeView.Hub -> {
            LazyColumn(
                modifier = Modifier.fillMaxSize().statusBarsPadding(),
                contentPadding = PaddingValues(start = 18.dp, end = 18.dp, top = 14.dp, bottom = 116.dp),
                verticalArrangement = Arrangement.spacedBy(14.dp),
            ) {
                item(key = "p-head") {
                    Column(verticalArrangement = Arrangement.spacedBy(3.dp)) {
                        Text("Practice", style = MaterialTheme.typography.headlineLarge, color = g.textPrimary)
                        Text("Short drills that make new words stick.", style = MaterialTheme.typography.bodyMedium, color = g.textSecondary)
                    }
                }
                item(key = "p-sprint") {
                    GlassCard(modifier = Modifier.fillMaxWidth(), cornerRadius = 24.dp, elevated = true, onClick = { activeQuiz = QuizType.Sprint; view = PracticeView.Quiz }) {
                        Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                            TopicColoredIcon(TopicIconKind.Slang, size = 30.dp)
                            Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                                Text("30-Second Sprint", style = MaterialTheme.typography.titleMedium, color = g.textPrimary)
                                Text("Fast-fire recall challenge · earn bonus XP", style = MaterialTheme.typography.bodyMedium, color = g.textSecondary)
                            }
                            MinimalGlyph("chevron", g.textSecondary, size = 18.dp)
                        }
                    }
                }
                item(key = "p-chat") {
                    GlassCard(modifier = Modifier.fillMaxWidth(), cornerRadius = 24.dp, onClick = { view = PracticeView.Chat }) {
                        Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                            TopicColoredIcon(TopicIconKind.Daily, size = 30.dp)
                            Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                                Text("Chat Practice", style = MaterialTheme.typography.titleMedium, color = g.textPrimary)
                                Text("Real-world chats with instant reply tips", style = MaterialTheme.typography.bodyMedium, color = g.textSecondary)
                            }
                            MinimalGlyph("chevron", g.textSecondary, size = 18.dp)
                        }
                    }
                }
                item(key = "p-compare") {
                    GlassCard(modifier = Modifier.fillMaxWidth(), cornerRadius = 24.dp, onClick = { view = PracticeView.Compare }) {
                        Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                            TopicColoredIcon(TopicIconKind.LevelUp, size = 30.dp)
                            Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                                Text("Compare Words", style = MaterialTheme.typography.titleMedium, color = g.textPrimary)
                                Text("${state.comparisons.size} tricky pairs side by side", style = MaterialTheme.typography.bodyMedium, color = g.textSecondary)
                            }
                            MinimalGlyph("chevron", g.textSecondary, size = 18.dp)
                        }
                    }
                }
                item(key = "p-more-head") {
                    Text("Quick Quizzes", style = MaterialTheme.typography.headlineSmall, color = g.textPrimary)
                }
                item(key = "p-more-grid") {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        listOf(QuizType.Meaning to TopicIconKind.Study, QuizType.Hindi to TopicIconKind.Feelings).forEach { (qt, iconKind) ->
                            GlassCard(
                                modifier = Modifier.weight(1f).height(118.dp),
                                cornerRadius = 22.dp,
                                contentPadding = PaddingValues(15.dp),
                                onClick = { activeQuiz = qt; view = PracticeView.Quiz },
                            ) {
                                Column(modifier = Modifier.fillMaxSize(), verticalArrangement = Arrangement.SpaceBetween) {
                                    TopicColoredIcon(iconKind, size = 26.dp)
                                    Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                                        Text(qt.title, style = MaterialTheme.typography.titleMedium, color = g.textPrimary)
                                        Text(qt.subtitle, style = MaterialTheme.typography.bodyMedium.copy(fontSize = 12.sp), color = g.textSecondary, maxLines = 1)
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun QuizSessionScreen(
    type: QuizType,
    words: List<WordItem>,
    onBack: () -> Unit,
    onFinish: (Int, Int) -> Unit,
) {
    val g = LocalWordlyGlass.current
    val pool = remember(words, type) {
        val eligible = if (type == QuizType.Hindi) words.filter { it.hindi.isNotBlank() } else words
        (if (eligible.size >= 4) eligible else words).shuffled()
    }
    val totalQ = if (type == QuizType.Sprint) minOf(12, pool.size) else minOf(8, pool.size)
    val questions = remember(pool, totalQ) { pool.take(totalQ) }

    var qIdx by remember { mutableIntStateOf(0) }
    var score by remember { mutableIntStateOf(0) }
    var selectedOpt by remember { mutableStateOf<String?>(null) }
    var finished by remember { mutableStateOf(false) }
    var secondsLeft by remember { mutableIntStateOf(30) }

    if (type == QuizType.Sprint && !finished) {
        LaunchedEffect(secondsLeft, finished) {
            if (secondsLeft <= 0) {
                finished = true
                onFinish(score, totalQ)
            } else {
                delay(1000)
                secondsLeft--
            }
        }
    }

    Column(
        modifier = Modifier.fillMaxSize().statusBarsPadding().padding(horizontal = 18.dp, vertical = 14.dp).padding(bottom = 104.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
            Row(modifier = Modifier.bounceClick(onClick = onBack), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Box(Modifier.size(34.dp).clip(CircleShape).background(g.glassFillStrong).border(1.dp, g.hairline, CircleShape), contentAlignment = Alignment.Center) {
                    MinimalGlyph("back", g.textPrimary, size = 16.dp)
                }
                Text(type.title, style = MaterialTheme.typography.titleMedium, color = g.textPrimary)
            }
            if (type == QuizType.Sprint && !finished) {
                Box(Modifier.clip(CircleShape).background(if (secondsLeft <= 8) g.warmBg else g.glassFillStrong).padding(horizontal = 12.dp, vertical = 6.dp)) {
                    Text("${secondsLeft}s", style = MaterialTheme.typography.labelLarge, color = if (secondsLeft <= 8) g.warmFg else g.textPrimary)
                }
            } else if (!finished) {
                Text("${qIdx + 1} / $totalQ", style = MaterialTheme.typography.labelLarge, color = g.textSecondary)
            }
        }

        if (finished || questions.isEmpty()) {
            GlassCard(modifier = Modifier.fillMaxWidth(), cornerRadius = 28.dp, elevated = true, contentPadding = PaddingValues(26.dp)) {
                Column(modifier = Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Box(Modifier.size(56.dp).clip(RoundedCornerShape(18.dp)).background(g.successBg), contentAlignment = Alignment.Center) {
                        MinimalGlyph("trophy", g.successFg, size = 26.dp)
                    }
                    Text("Score: $score / $totalQ", style = MaterialTheme.typography.headlineLarge, color = g.textPrimary)
                    Text(
                        if (score >= totalQ * 0.75) "Sharp recall! You nailed this round." else "Nice warm-up — run it back to beat your score.",
                        style = MaterialTheme.typography.bodyMedium,
                        color = g.textSecondary,
                        textAlign = TextAlign.Center,
                    )
                    Spacer(Modifier.height(6.dp))
                    Box(Modifier.fillMaxWidth().height(48.dp).clip(RoundedCornerShape(16.dp)).background(g.accent).bounceClick(onClick = onBack), contentAlignment = Alignment.Center) {
                        Text("Back to Practice", style = MaterialTheme.typography.labelLarge, color = g.accentOn)
                    }
                }
            }
            return
        }

        val q = questions[qIdx]
        val correctAnswer = if (type == QuizType.Hindi) q.hindi else MeaningSimplifier.oneLine(q)
        val options = remember(q.id, type) {
            val distractors = pool.filter { it.id != q.id }
                .map { if (type == QuizType.Hindi) it.hindi else MeaningSimplifier.oneLine(it) }
                .filter { it.isNotBlank() && it != correctAnswer }
                .distinct().shuffled().take(3)
            (distractors + correctAnswer).shuffled()
        }

        LaunchedEffect(selectedOpt) {
            if (selectedOpt != null) {
                delay(620)
                if (qIdx + 1 >= questions.size) {
                    finished = true
                    onFinish(score, totalQ)
                } else {
                    qIdx++
                    selectedOpt = null
                }
            }
        }

        GlassCard(modifier = Modifier.fillMaxWidth(), cornerRadius = 26.dp, elevated = true, contentPadding = PaddingValues(24.dp)) {
            Column(modifier = Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(if (type == QuizType.Hindi) "CHOOSE HINDI MEANING" else "CHOOSE MEANING", style = MaterialTheme.typography.labelSmall, color = g.textSecondary)
                Text(q.word, fontFamily = WordlyDisplaySerif, fontWeight = FontWeight.Bold, fontSize = 34.sp, color = g.textPrimary, textAlign = TextAlign.Center)
            }
        }

        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
            options.forEach { opt ->
                val isSelected = selectedOpt == opt
                val isCorrect = opt == correctAnswer
                val bg = when {
                    selectedOpt == null -> g.glassFill
                    isCorrect -> g.successBg
                    isSelected -> g.warmBg
                    else -> g.glassFill.copy(alpha = 0.6f)
                }
                val fg = when {
                    selectedOpt == null -> g.textPrimary
                    isCorrect -> g.successFg
                    isSelected -> g.warmFg
                    else -> g.textSecondary
                }
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(18.dp))
                        .background(bg)
                        .border(1.dp, if (selectedOpt != null && isCorrect) g.successFg.copy(alpha = 0.45f) else g.hairline, RoundedCornerShape(18.dp))
                        .bounceClick(enabled = selectedOpt == null) {
                            selectedOpt = opt
                            if (opt == correctAnswer) score++
                        }
                        .padding(horizontal = 16.dp, vertical = 15.dp),
                ) {
                    Text(opt, style = MaterialTheme.typography.bodyLarge, color = fg)
                }
            }
        }
    }
}

@Composable
private fun CompareStudioScreen(
    pairs: List<ComparisonPair>,
    onSpeak: (String) -> Unit,
    onBack: () -> Unit,
) {
    val g = LocalWordlyGlass.current
    var query by remember { mutableStateOf("") }
    var activePair by remember { mutableStateOf<ComparisonPair?>(null) }

    val filtered = remember(pairs, query) {
        val q = query.trim().lowercase()
        if (q.isEmpty()) pairs else pairs.filter {
            it.left.lowercase().contains(q) || it.right.lowercase().contains(q) || it.keyDifference.lowercase().contains(q)
        }
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize().statusBarsPadding(),
        contentPadding = PaddingValues(start = 18.dp, end = 18.dp, top = 12.dp, bottom = 114.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item(key = "cmp-back") {
            Row(modifier = Modifier.bounceClick { if (activePair != null) activePair = null else onBack() }, verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Box(Modifier.size(34.dp).clip(CircleShape).background(g.glassFillStrong).border(1.dp, g.hairline, CircleShape), contentAlignment = Alignment.Center) {
                    MinimalGlyph("back", g.textPrimary, size = 16.dp)
                }
                Text(if (activePair != null) "All pairs" else "Practice", style = MaterialTheme.typography.labelLarge, color = g.textSecondary)
            }
        }

        val chosen = activePair
        if (chosen != null) {
            item(key = "cmp-detail") {
                Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Text("${chosen.left} vs ${chosen.right}", style = MaterialTheme.typography.headlineLarge, color = g.textPrimary)
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                        listOf(Triple(chosen.left, chosen.leftMeaning, chosen.leftHindi), Triple(chosen.right, chosen.rightMeaning, chosen.rightHindi)).forEach { (w, m, hi) ->
                            GlassCard(modifier = Modifier.weight(1f), cornerRadius = 20.dp, contentPadding = PaddingValues(14.dp)) {
                                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                        Text(w, fontFamily = WordlyDisplaySerif, fontWeight = FontWeight.Bold, fontSize = 20.sp, color = g.textPrimary)
                                        Box(Modifier.size(28.dp).clip(CircleShape).background(g.glassSurfacePill).bounceClick { onSpeak(w) }, contentAlignment = Alignment.Center) {
                                            MinimalGlyph("audio", g.textPrimary, size = 13.dp)
                                        }
                                    }
                                    Text(m, style = MaterialTheme.typography.bodyMedium, color = g.textSecondary)
                                    if (hi.isNotBlank()) Text(hi, style = MaterialTheme.typography.labelLarge, color = g.textPrimary)
                                }
                            }
                        }
                    }
                    GlassCard(modifier = Modifier.fillMaxWidth(), cornerRadius = 20.dp, elevated = true) {
                        Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text("KEY DIFFERENCE", style = MaterialTheme.typography.labelSmall, color = g.accent)
                            Text(chosen.keyDifference, style = MaterialTheme.typography.bodyLarge, color = g.textPrimary)
                        }
                    }
                    GlassCard(modifier = Modifier.fillMaxWidth(), cornerRadius = 20.dp) {
                        Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text("EASY EXAMPLE", style = MaterialTheme.typography.labelSmall, color = g.textSecondary)
                            Text("\"${chosen.easyCommonExample}\"", style = MaterialTheme.typography.bodyLarge, color = g.textPrimary)
                        }
                    }
                }
            }
        } else {
            item(key = "cmp-title") { Text("Compare Words", style = MaterialTheme.typography.headlineLarge, color = g.textPrimary) }
            item(key = "cmp-search") {
                Row(
                    modifier = Modifier.fillMaxWidth().height(48.dp).clip(CircleShape).background(g.glassFillStrong).border(1.dp, g.hairline, CircleShape).padding(horizontal = 16.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    MinimalGlyph("search", g.textSecondary, size = 17.dp)
                    Box(Modifier.weight(1f)) {
                        if (query.isEmpty()) Text("Search pairs (e.g. Affect, Empathy)…", style = MaterialTheme.typography.bodyMedium, color = g.textSecondary)
                        BasicTextField(value = query, onValueChange = { query = it }, singleLine = true, textStyle = MaterialTheme.typography.bodyMedium.copy(color = g.textPrimary), cursorBrush = SolidColor(g.accent), modifier = Modifier.fillMaxWidth())
                    }
                }
            }
            items(filtered, key = { it.id }) { pair ->
                GlassCard(modifier = Modifier.fillMaxWidth(), cornerRadius = 18.dp, contentPadding = PaddingValues(horizontal = 16.dp, vertical = 14.dp), onClick = { activePair = pair }) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Column(modifier = Modifier.weight(1f).padding(end = 10.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                            Text("${pair.left}  vs  ${pair.right}", style = MaterialTheme.typography.titleMedium, color = g.textPrimary)
                            Text(pair.keyDifference, style = MaterialTheme.typography.bodyMedium, color = g.textSecondary, maxLines = 1, overflow = TextOverflow.Ellipsis)
                        }
                        MinimalGlyph("chevron", g.textSecondary, size = 16.dp)
                    }
                }
            }
        }
    }
}

@Composable
private fun ChatPracticeScreen(
    onAwardXp: () -> Unit,
    onBack: () -> Unit,
) {
    val g = LocalWordlyGlass.current
    var config by remember { mutableStateOf(BotConfig()) }
    var inChat by remember { mutableStateOf(false) }
    var messages by remember { mutableStateOf<List<ChatMessage>>(emptyList()) }
    var draft by remember { mutableStateOf("") }
    var awarded by remember { mutableStateOf(false) }
    val listState = rememberLazyListState()

    fun sendCurrent() {
        val clean = draft.trim()
        if (clean.isEmpty()) return
        val lastBot = messages.lastOrNull { !it.isUser }?.text ?: ""
        val fb = ChatbotEngine.evaluateReply(clean, lastBot)
        val withUser = messages + ChatMessage("u-${System.currentTimeMillis()}", true, clean, fb)
        val botReply = ChatbotEngine.reply(clean, config, withUser)
        messages = withUser + ChatMessage("b-${System.currentTimeMillis() + 1}", false, botReply)
        draft = ""
        if (!awarded && messages.count { it.isUser } >= 3) {
            awarded = true
            onAwardXp()
        }
    }

    LaunchedEffect(messages.size) {
        if (messages.isNotEmpty()) listState.animateScrollToItem(messages.lastIndex)
    }

    if (!inChat) {
        LazyColumn(
            modifier = Modifier.fillMaxSize().statusBarsPadding(),
            contentPadding = PaddingValues(start = 18.dp, end = 18.dp, top = 12.dp, bottom = 114.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            item(key = "ch-back") {
                Row(modifier = Modifier.bounceClick(onClick = onBack), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Box(Modifier.size(34.dp).clip(CircleShape).background(g.glassFillStrong).border(1.dp, g.hairline, CircleShape), contentAlignment = Alignment.Center) {
                        MinimalGlyph("back", g.textPrimary, size = 16.dp)
                    }
                    Text("Practice", style = MaterialTheme.typography.labelLarge, color = g.textSecondary)
                }
            }
            item(key = "ch-head") { Text("Chat Practice", style = MaterialTheme.typography.headlineLarge, color = g.textPrimary) }
            item(key = "ch-role") { GlassChipPicker("Who are you talking to?", ChatbotEngine.relations, config.relation) { config = config.copy(relation = it) } }
            item(key = "ch-nature") { GlassChipPicker("Tone", ChatbotEngine.natures, config.nature) { config = config.copy(nature = it) } }
            item(key = "ch-sit") { GlassChipPicker("Situation", ChatbotEngine.situations, config.situation) { config = config.copy(situation = it) } }
            item(key = "ch-go") {
                Box(
                    modifier = Modifier.fillMaxWidth().height(50.dp).clip(RoundedCornerShape(16.dp)).background(g.accent).bounceClick {
                        awarded = false
                        messages = listOf(ChatMessage("b-0", false, ChatbotEngine.greeting(config)))
                        inChat = true
                    },
                    contentAlignment = Alignment.Center,
                ) {
                    Text("Start chat with ${config.relation}", style = MaterialTheme.typography.labelLarge, color = g.accentOn)
                }
            }
        }
        return
    }

    Column(
        modifier = Modifier.fillMaxSize().statusBarsPadding().imePadding().padding(horizontal = 16.dp).padding(top = 10.dp, bottom = 96.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
            Row(modifier = Modifier.bounceClick { inChat = false }, verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Box(Modifier.size(34.dp).clip(CircleShape).background(g.glassFillStrong).border(1.dp, g.hairline, CircleShape), contentAlignment = Alignment.Center) {
                    MinimalGlyph("back", g.textPrimary, size = 16.dp)
                }
                Column {
                    Text(config.relation, style = MaterialTheme.typography.titleMedium, color = g.textPrimary)
                    Text("${config.nature} · ${config.situation}", style = MaterialTheme.typography.labelSmall, color = g.textSecondary)
                }
            }
        }

        LazyColumn(state = listState, modifier = Modifier.weight(1f).fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(10.dp), contentPadding = PaddingValues(vertical = 6.dp)) {
            items(messages, key = { it.id }) { msg ->
                Column(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalAlignment = if (msg.isUser) Alignment.End else Alignment.Start,
                    verticalArrangement = Arrangement.spacedBy(4.dp),
                ) {
                    Box(
                        modifier = Modifier
                            .widthIn(max = 290.dp)
                            .clip(RoundedCornerShape(20.dp))
                            .background(if (msg.isUser) g.accent else g.glassFillStrong)
                            .border(if (msg.isUser) 0.dp else 1.dp, g.hairline, RoundedCornerShape(20.dp))
                            .padding(horizontal = 14.dp, vertical = 11.dp),
                    ) {
                        Text(msg.text, style = MaterialTheme.typography.bodyMedium, color = if (msg.isUser) g.accentOn else g.textPrimary)
                    }
                    msg.feedback?.let { fb ->
                        val good = fb.rating != "Can improve"
                        Box(
                            modifier = Modifier.widthIn(max = 280.dp).clip(RoundedCornerShape(12.dp)).background(if (good) g.successBg else g.warmBg).padding(horizontal = 10.dp, vertical = 6.dp),
                        ) {
                            Text(
                                text = buildString {
                                    append("${fb.rating}: ${fb.note}")
                                    if (!fb.suggestion.isNullOrBlank()) append(" ${fb.suggestion}")
                                },
                                style = MaterialTheme.typography.labelSmall,
                                color = if (good) g.successFg else g.warmFg,
                            )
                        }
                    }
                }
            }
        }

        Row(
            modifier = Modifier.fillMaxWidth().clip(CircleShape).background(g.glassFillStrong).border(1.dp, g.hairline, CircleShape).padding(start = 16.dp, end = 6.dp, top = 6.dp, bottom = 6.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Box(Modifier.weight(1f)) {
                if (draft.isEmpty()) Text("Reply to ${config.relation.lowercase()}…", style = MaterialTheme.typography.bodyMedium, color = g.textSecondary)
                BasicTextField(
                    value = draft,
                    onValueChange = { draft = it },
                    textStyle = MaterialTheme.typography.bodyMedium.copy(color = g.textPrimary),
                    cursorBrush = SolidColor(g.accent),
                    keyboardOptions = KeyboardOptions(imeAction = ImeAction.Send),
                    keyboardActions = KeyboardActions(onSend = { sendCurrent() }),
                    modifier = Modifier.fillMaxWidth(),
                )
            }
            Box(
                modifier = Modifier.size(40.dp).clip(CircleShape).background(if (draft.isNotBlank()) g.accent else g.glassSurfacePill).bounceClick(enabled = draft.isNotBlank()) { sendCurrent() },
                contentAlignment = Alignment.Center,
            ) {
                MinimalGlyph("send", if (draft.isNotBlank()) g.accentOn else g.textSecondary, size = 17.dp)
            }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun GlassChipPicker(title: String, options: List<String>, selected: String, onSelect: (String) -> Unit) {
    val g = LocalWordlyGlass.current
    GlassCard(modifier = Modifier.fillMaxWidth(), cornerRadius = 20.dp, contentPadding = PaddingValues(14.dp)) {
        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Text(title.uppercase(), style = MaterialTheme.typography.labelSmall, color = g.textSecondary)
            FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                options.forEach { opt ->
                    val active = opt == selected
                    Box(Modifier.clip(CircleShape).background(if (active) g.accent else g.glassSurfacePill).clickable { onSelect(opt) }.padding(horizontal = 13.dp, vertical = 7.dp)) {
                        Text(opt, style = MaterialTheme.typography.labelLarge, color = if (active) g.accentOn else g.textPrimary)
                    }
                }
            }
        }
    }
}
