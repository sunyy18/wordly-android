package com.wordly.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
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
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.wordly.app.WordlyUiState
import com.wordly.app.data.EXPLORE_TOPICS
import com.wordly.app.data.MeaningSimplifier
import com.wordly.app.data.TopicIconKind
import com.wordly.app.data.TopicPack
import com.wordly.app.data.WordItem
import com.wordly.app.ui.components.GlassCard
import com.wordly.app.ui.components.MinimalGlyph
import com.wordly.app.ui.components.TopicColoredIcon
import com.wordly.app.ui.components.TopicSwipeDeck
import com.wordly.app.ui.components.bounceClick
import com.wordly.app.ui.theme.LocalWordlyGlass
import com.wordly.app.ui.theme.WordlyDisplaySerif

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun ExploreScreen(
    state: WordlyUiState,
    onSearchActiveChange: (Boolean) -> Unit,
    onQueryChange: (String) -> Unit,
    onSaveHistory: (String) -> Unit,
    onClearHistory: () -> Unit,
    onOpenTopic: (TopicPack?) -> Unit,
    onTopicDifficultyChange: (String) -> Unit,
    onMyWordsOpenChange: (Boolean) -> Unit,
    onAddCustomWord: (String) -> Unit,
    onSpeak: (WordItem) -> Unit,
    onToggleSave: (WordItem) -> Unit,
    onMarkKnown: (WordItem) -> Unit,
    onOpenWord: (WordItem) -> Unit,
) {
    val g = LocalWordlyGlass.current
    val focusManager = LocalFocusManager.current
    val focusRequester = remember { FocusRequester() }

    val activeTopic = state.activeTopic
    if (activeTopic != null) {
        var viewMode by remember(activeTopic.id) { mutableStateOf("swipe") }
        var listLimit by remember(activeTopic.id, state.topicDifficulty) { mutableIntStateOf(40) }
        val levels = listOf("All", "Beginner", "Intermediate", "Advanced")

        LazyColumn(
            modifier = Modifier.fillMaxSize().statusBarsPadding(),
            contentPadding = PaddingValues(start = 18.dp, end = 18.dp, top = 12.dp, bottom = 112.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            item(key = "topic-back") {
                Row(
                    modifier = Modifier.bounceClick { onOpenTopic(null) },
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    Box(Modifier.size(34.dp).clip(CircleShape).background(g.glassFillStrong).border(1.dp, g.hairline, CircleShape), contentAlignment = Alignment.Center) {
                        MinimalGlyph("back", g.textPrimary, size = 16.dp)
                    }
                    Text("Explore", style = MaterialTheme.typography.labelLarge, color = g.textSecondary)
                }
            }

            item(key = "topic-head") {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    TopicColoredIcon(activeTopic.iconKind, size = 30.dp)
                    Column(modifier = Modifier.weight(1f)) {
                        Text(activeTopic.title, style = MaterialTheme.typography.headlineLarge, color = g.textPrimary)
                        Text(activeTopic.subtitle, style = MaterialTheme.typography.bodyMedium, color = g.textSecondary)
                    }
                }
            }

            item(key = "topic-mode") {
                Row(
                    modifier = Modifier.fillMaxWidth().height(44.dp).clip(CircleShape).background(g.glassFill).border(1.dp, g.hairline, CircleShape).padding(4.dp),
                ) {
                    listOf("swipe" to "Swipe", "list" to "List").forEach { (id, label) ->
                        val selected = viewMode == id
                        Box(
                            modifier = Modifier
                                .weight(1f)
                                .fillMaxSize()
                                .clip(CircleShape)
                                .background(if (selected) g.accent else Color.Transparent)
                                .clickable(interactionSource = remember { MutableInteractionSource() }, indication = null) { viewMode = id },
                            contentAlignment = Alignment.Center,
                        ) {
                            Text(label, style = MaterialTheme.typography.labelLarge, color = if (selected) g.accentOn else g.textSecondary)
                        }
                    }
                }
            }

            item(key = "topic-levels") {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    levels.forEach { lvl ->
                        val active = state.topicDifficulty == lvl
                        Box(
                            modifier = Modifier
                                .clip(CircleShape)
                                .background(if (active) g.accent else g.glassFill)
                                .border(1.dp, if (active) Color.Transparent else g.hairline, CircleShape)
                                .bounceClick { onTopicDifficultyChange(lvl) }
                                .padding(horizontal = 13.dp, vertical = 7.dp),
                        ) {
                            Text(lvl, style = MaterialTheme.typography.labelSmall, color = if (active) g.accentOn else g.textSecondary)
                        }
                    }
                }
            }

            if (viewMode == "swipe") {
                item(key = "topic-swipe-deck") {
                    TopicSwipeDeck(
                        words = state.topicWords,
                        topicTitle = activeTopic.title,
                        savedIds = state.progress.savedIds,
                        onSpeak = onSpeak,
                        onToggleSave = onToggleSave,
                        onMarkKnown = onMarkKnown,
                        onOpenDetails = onOpenWord,
                        onSwitchToList = { viewMode = "list" },
                    )
                }
            } else {
                val visible = state.topicWords.take(listLimit)
                items(visible, key = { it.id }, contentType = { "word-row" }) { word ->
                    GlassWordRow(word = word, onClick = { onOpenWord(word) })
                }
                if (state.topicWords.size > listLimit) {
                    item(key = "topic-more") {
                        Box(
                            modifier = Modifier.fillMaxWidth().height(46.dp).clip(RoundedCornerShape(16.dp)).background(g.glassFillStrong).border(1.dp, g.hairline, RoundedCornerShape(16.dp)).bounceClick { listLimit += 40 },
                            contentAlignment = Alignment.Center,
                        ) {
                            Text("Show more", style = MaterialTheme.typography.labelLarge, color = g.textPrimary)
                        }
                    }
                }
            }
        }
        return
    }

    if (state.myWordsOpen) {
        LazyColumn(
            modifier = Modifier.fillMaxSize().statusBarsPadding(),
            contentPadding = PaddingValues(start = 18.dp, end = 18.dp, top = 12.dp, bottom = 112.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            item(key = "mw-back") {
                Row(
                    modifier = Modifier.bounceClick { onMyWordsOpenChange(false) },
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    Box(Modifier.size(34.dp).clip(CircleShape).background(g.glassFillStrong).border(1.dp, g.hairline, CircleShape), contentAlignment = Alignment.Center) {
                        MinimalGlyph("back", g.textPrimary, size = 16.dp)
                    }
                    Text("Explore", style = MaterialTheme.typography.labelLarge, color = g.textSecondary)
                }
            }
            item(key = "mw-head") {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Column {
                        Text("My words", style = MaterialTheme.typography.headlineLarge, color = g.textPrimary)
                        Text("${state.progress.customWords.size} saved", style = MaterialTheme.typography.bodyMedium, color = g.textSecondary)
                    }
                    Box(
                        modifier = Modifier.height(38.dp).clip(CircleShape).background(g.accent).bounceClick { onAddCustomWord("") }.padding(horizontal = 16.dp),
                        contentAlignment = Alignment.Center,
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(5.dp)) {
                            MinimalGlyph("plus", g.accentOn, size = 14.dp)
                            Text("Add", style = MaterialTheme.typography.labelLarge, color = g.accentOn)
                        }
                    }
                }
            }
            if (state.progress.customWords.isEmpty()) {
                item(key = "mw-empty") {
                    GlassCard(modifier = Modifier.fillMaxWidth()) {
                        Column(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            Text("No custom words yet", style = MaterialTheme.typography.titleMedium, color = g.textPrimary)
                            Text("Save any word you hear in class, movies, or chats.", style = MaterialTheme.typography.bodyMedium, color = g.textSecondary)
                        }
                    }
                }
            } else {
                items(state.progress.customWords, key = { it.id }, contentType = { "word-row" }) { word ->
                    GlassWordRow(word = word, onClick = { onOpenWord(word) })
                }
            }
        }
        return
    }

    var matchLimit by remember(state.exploreSearchQuery) { mutableIntStateOf(10) }
    val trimmed = state.exploreSearchQuery.trim()

    Box(
        modifier = Modifier
            .fillMaxSize()
            .clickable(
                enabled = state.exploreSearchActive,
                interactionSource = remember { MutableInteractionSource() },
                indication = null,
            ) {
                focusManager.clearFocus()
                onSearchActiveChange(false)
            },
    ) {
        LazyColumn(
            modifier = Modifier.fillMaxSize().statusBarsPadding(),
            contentPadding = PaddingValues(start = 18.dp, end = 18.dp, top = 14.dp, bottom = 116.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp),
        ) {
            item(key = "explore-title") {
                Text("Explore", style = MaterialTheme.typography.headlineLarge, color = g.textPrimary)
            }

            item(key = "explore-search") {
                val glowTint = g.accent
                val isActive = state.exploreSearchActive
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(56.dp)
                        .drawBehind {
                            if (isActive) {
                                val r = size.height * 0.56f
                                drawCircle(Brush.radialGradient(listOf(glowTint.copy(alpha = 0.24f), Color.Transparent), Offset(4f, size.height / 2f), r), r, Offset(4f, size.height / 2f))
                                drawCircle(Brush.radialGradient(listOf(glowTint.copy(alpha = 0.24f), Color.Transparent), Offset(size.width - 4f, size.height / 2f), r), r, Offset(size.width - 4f, size.height / 2f))
                            }
                        }
                        .clip(CircleShape)
                        .background(g.glassFillStrong)
                        .border(1.25.dp, if (isActive) g.accent.copy(alpha = 0.36f) else g.hairline, CircleShape)
                        .clickable(interactionSource = remember { MutableInteractionSource() }, indication = null) {
                            onSearchActiveChange(true)
                            focusRequester.requestFocus()
                        }
                        .padding(start = 16.dp, end = 7.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    MinimalGlyph("aa", g.textSecondary, size = 19.dp)
                    Box(modifier = Modifier.weight(1f), contentAlignment = Alignment.CenterStart) {
                        if (state.exploreSearchQuery.isEmpty()) {
                            Text("Search any word…", style = MaterialTheme.typography.bodyLarge, color = g.textSecondary, maxLines = 1)
                        }
                        BasicTextField(
                            value = state.exploreSearchQuery,
                            onValueChange = onQueryChange,
                            singleLine = true,
                            textStyle = MaterialTheme.typography.bodyLarge.copy(color = g.textPrimary, fontWeight = FontWeight.Medium),
                            cursorBrush = SolidColor(g.accent),
                            keyboardOptions = KeyboardOptions(imeAction = ImeAction.Search),
                            keyboardActions = KeyboardActions(
                                onSearch = {
                                    if (trimmed.isNotEmpty()) onSaveHistory(trimmed)
                                    focusManager.clearFocus()
                                },
                            ),
                            modifier = Modifier
                                .fillMaxWidth()
                                .focusRequester(focusRequester)
                                .onFocusChanged { fs -> if (fs.isFocused && !state.exploreSearchActive) onSearchActiveChange(true) },
                        )
                    }
                    if (isActive) {
                        Box(
                            modifier = Modifier
                                .size(40.dp)
                                .clip(CircleShape)
                                .background(g.glassSurfacePill)
                                .clickable(interactionSource = remember { MutableInteractionSource() }, indication = null) {
                                    focusManager.clearFocus()
                                    onSearchActiveChange(false)
                                },
                            contentAlignment = Alignment.Center,
                        ) {
                            MinimalGlyph("close", g.textPrimary, size = 17.dp)
                        }
                    } else {
                        Box(
                            modifier = Modifier.size(42.dp).clip(CircleShape).background(g.accent),
                            contentAlignment = Alignment.Center,
                        ) {
                            MinimalGlyph("search", g.accentOn, size = 18.dp)
                        }
                    }
                }
            }

            if (state.exploreSearchActive) {
                item(key = "search-panel") {
                    GlassCard(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable(interactionSource = remember { MutableInteractionSource() }, indication = null) { },
                        cornerRadius = 22.dp,
                        elevated = true,
                        contentPadding = PaddingValues(16.dp),
                    ) {
                        Column(modifier = Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                            if (trimmed.isEmpty()) {
                                if (state.progress.recentSearches.isNotEmpty()) {
                                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                            Text("RECENT", style = MaterialTheme.typography.labelSmall, color = g.textSecondary)
                                            Text("Clear", style = MaterialTheme.typography.labelSmall, color = g.accent, modifier = Modifier.clickable { onClearHistory() })
                                        }
                                        FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                            state.progress.recentSearches.take(6).forEach { term ->
                                                Box(Modifier.clip(CircleShape).background(g.glassSurfacePill).clickable { onQueryChange(term) }.padding(horizontal = 12.dp, vertical = 6.dp)) {
                                                    Text(term, style = MaterialTheme.typography.bodyMedium, color = g.textPrimary)
                                                }
                                            }
                                        }
                                    }
                                }

                                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                    Text("SUGGESTIONS", style = MaterialTheme.typography.labelSmall, color = g.textSecondary)
                                    state.reelWords.take(6).forEach { word ->
                                        CompactSearchResultRow(word = word) {
                                            onSaveHistory(word.word)
                                            focusManager.clearFocus()
                                            onSearchActiveChange(false)
                                            onOpenWord(word)
                                        }
                                    }
                                }
                            } else {
                                if (state.searchResults.isNotEmpty()) {
                                    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                        Text("MATCHES", style = MaterialTheme.typography.labelSmall, color = g.textSecondary)
                                        state.searchResults.take(matchLimit).forEach { word ->
                                            CompactSearchResultRow(word = word) {
                                                onSaveHistory(trimmed)
                                                focusManager.clearFocus()
                                                onSearchActiveChange(false)
                                                onOpenWord(word)
                                            }
                                        }
                                        if (state.searchResults.size > matchLimit) {
                                            Spacer(Modifier.height(6.dp))
                                            Box(
                                                modifier = Modifier.fillMaxWidth().height(40.dp).clip(RoundedCornerShape(14.dp)).background(g.glassSurfacePill).clickable { matchLimit += 15 },
                                                contentAlignment = Alignment.Center,
                                            ) {
                                                Text("Show more matches", style = MaterialTheme.typography.labelLarge, color = g.textPrimary)
                                            }
                                        }
                                    }
                                } else {
                                    Column(
                                        modifier = Modifier.fillMaxWidth().padding(vertical = 8.dp),
                                        horizontalAlignment = Alignment.CenterHorizontally,
                                        verticalArrangement = Arrangement.spacedBy(8.dp),
                                    ) {
                                        Text("No match for \"$trimmed\"", style = MaterialTheme.typography.titleMedium, color = g.textPrimary)
                                        Box(
                                            modifier = Modifier.clip(CircleShape).background(g.accent).bounceClick {
                                                focusManager.clearFocus()
                                                onSearchActiveChange(false)
                                                onAddCustomWord(trimmed)
                                            }.padding(horizontal = 16.dp, vertical = 10.dp),
                                        ) {
                                            Text("+ Add \"$trimmed\"", style = MaterialTheme.typography.labelLarge, color = g.accentOn)
                                        }
                                    }
                                }

                                if (state.relatedTerms.isNotEmpty() || state.relatedWords.isNotEmpty()) {
                                    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                        Box(Modifier.fillMaxWidth().height(1.dp).background(g.hairline))
                                        Text("RELATED WORDS", style = MaterialTheme.typography.labelSmall, color = g.textSecondary)
                                        if (state.relatedTerms.isNotEmpty()) {
                                            FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                                state.relatedTerms.forEach { rel ->
                                                    Box(Modifier.clip(CircleShape).background(g.glassSurfacePill).clickable { onQueryChange(rel) }.padding(horizontal = 12.dp, vertical = 6.dp)) {
                                                        Text(rel, style = MaterialTheme.typography.bodyMedium, color = g.textPrimary)
                                                    }
                                                }
                                            }
                                        }
                                        state.relatedWords.take(4).forEach { w ->
                                            CompactSearchResultRow(word = w) {
                                                onSaveHistory(w.word)
                                                focusManager.clearFocus()
                                                onSearchActiveChange(false)
                                                onOpenWord(w)
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            } else {
                val wotd = state.wordOfTheDay
                if (wotd != null) {
                    item(key = "explore-wotd") {
                        GlassCard(
                            modifier = Modifier.fillMaxWidth(),
                            cornerRadius = 22.dp,
                            contentPadding = PaddingValues(horizontal = 16.dp, vertical = 14.dp),
                            onClick = { onOpenWord(wotd) },
                        ) {
                            Column(modifier = Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                    Text("WORD OF THE DAY", style = MaterialTheme.typography.labelSmall, color = g.accent)
                                    Box(
                                        modifier = Modifier.size(32.dp).clip(CircleShape).background(g.glassSurfacePill).bounceClick { onSpeak(wotd) },
                                        contentAlignment = Alignment.Center,
                                    ) {
                                        MinimalGlyph("audio", g.textPrimary, size = 15.dp)
                                    }
                                }
                                Text(wotd.word, fontFamily = WordlyDisplaySerif, fontWeight = FontWeight.Bold, fontSize = 26.sp, color = g.textPrimary)
                                Text(MeaningSimplifier.oneLine(wotd), style = MaterialTheme.typography.bodyMedium, color = g.textSecondary, maxLines = 1, overflow = TextOverflow.Ellipsis)
                            }
                        }
                    }
                }

                item(key = "explore-topics-heading") {
                    Text("Topics", style = MaterialTheme.typography.headlineSmall, color = g.textPrimary)
                }

                val rows = EXPLORE_TOPICS.chunked(2)
                items(rows, key = { row -> row.joinToString("-") { it.id } }) { pair ->
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        pair.forEach { topic ->
                            GlassCard(
                                modifier = Modifier.weight(1f).height(114.dp),
                                cornerRadius = 20.dp,
                                contentPadding = PaddingValues(14.dp),
                                onClick = { onOpenTopic(topic) },
                            ) {
                                Column(modifier = Modifier.fillMaxSize(), verticalArrangement = Arrangement.SpaceBetween) {
                                    TopicColoredIcon(topic.iconKind, size = 26.dp)
                                    Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                                        Text(topic.title, style = MaterialTheme.typography.titleMedium, color = g.textPrimary, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                        Text(topic.subtitle, style = MaterialTheme.typography.bodyMedium.copy(fontSize = 12.sp), color = g.textSecondary, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                    }
                                }
                            }
                        }
                    }
                }

                item(key = "explore-mywords") {
                    GlassCard(
                        modifier = Modifier.fillMaxWidth(),
                        cornerRadius = 20.dp,
                        contentPadding = PaddingValues(horizontal = 15.dp, vertical = 13.dp),
                        onClick = {
                            if (state.progress.customWords.isNotEmpty()) onMyWordsOpenChange(true)
                            else onAddCustomWord("")
                        },
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween,
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp), modifier = Modifier.weight(1f)) {
                                TopicColoredIcon(TopicIconKind.MyWords, size = 24.dp)
                                Column {
                                    Text("My words", style = MaterialTheme.typography.titleMedium, color = g.textPrimary)
                                    Text(
                                        if (state.progress.customWords.isNotEmpty()) "${state.progress.customWords.size} saved" else "Save your own words",
                                        style = MaterialTheme.typography.bodyMedium.copy(fontSize = 12.5.sp),
                                        color = g.textSecondary,
                                    )
                                }
                            }
                            Box(
                                modifier = Modifier.height(36.dp).clip(CircleShape).background(g.accent).bounceClick { onAddCustomWord("") }.padding(horizontal = 14.dp),
                                contentAlignment = Alignment.Center,
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                                    MinimalGlyph("plus", g.accentOn, size = 13.dp)
                                    Text("Add", style = MaterialTheme.typography.labelLarge, color = g.accentOn)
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
fun GlassWordRow(word: WordItem, onClick: () -> Unit) {
    val g = LocalWordlyGlass.current
    GlassCard(
        modifier = Modifier.fillMaxWidth(),
        cornerRadius = 18.dp,
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 13.dp),
        onClick = onClick,
    ) {
        Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
            Column(modifier = Modifier.weight(1f).padding(end = 10.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                Text(word.word, style = MaterialTheme.typography.titleMedium, color = g.textPrimary)
                Text(MeaningSimplifier.oneLine(word), style = MaterialTheme.typography.bodyMedium, color = g.textSecondary, maxLines = 1, overflow = TextOverflow.Ellipsis)
            }
            MinimalGlyph("chevron", g.textSecondary, size = 16.dp)
        }
    }
}

@Composable
private fun CompactSearchResultRow(word: WordItem, onClick: () -> Unit) {
    val g = LocalWordlyGlass.current
    Column(modifier = Modifier.fillMaxWidth().clickable(onClick = onClick)) {
        Row(modifier = Modifier.fillMaxWidth().padding(vertical = 10.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
            Column(modifier = Modifier.weight(1f).padding(end = 10.dp)) {
                Text(word.word, style = MaterialTheme.typography.titleMedium.copy(fontSize = 15.sp), color = g.textPrimary)
                Text(MeaningSimplifier.oneLine(word), style = MaterialTheme.typography.bodyMedium.copy(fontSize = 12.8.sp), color = g.textSecondary, maxLines = 1, overflow = TextOverflow.Ellipsis)
            }
            MinimalGlyph("chevron", g.textSecondary, size = 15.dp)
        }
        Box(Modifier.fillMaxWidth().height(0.75.dp).background(g.hairline))
    }
}
