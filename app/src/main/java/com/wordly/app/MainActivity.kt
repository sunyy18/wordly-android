package com.wordly.app

import android.content.Intent
import android.graphics.Color
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.wordly.app.data.MainTab
import com.wordly.app.ui.components.AddCustomWordDialog
import com.wordly.app.ui.components.CelebrationConfettiOverlay
import com.wordly.app.ui.components.CelebrationGlassDialog
import com.wordly.app.ui.components.FrostedAmbientBackdrop
import com.wordly.app.ui.components.GlassBottomNavBar
import com.wordly.app.ui.components.ModernUpdateGlassDialog
import com.wordly.app.ui.components.StreakGlassDialog
import com.wordly.app.ui.components.UpdateCheckGlassDialog
import com.wordly.app.ui.components.WordDetailGlassDialog
import com.wordly.app.ui.screens.ExploreScreen
import com.wordly.app.ui.screens.HomeReelScreen
import com.wordly.app.ui.screens.PracticeScreen
import com.wordly.app.ui.screens.ProfileSettingsScreen
import com.wordly.app.ui.theme.LocalWordlyGlass
import com.wordly.app.ui.theme.WordlyDisplaySerif
import com.wordly.app.ui.theme.WordlyTheme

class MainActivity : ComponentActivity() {
    private val viewModel: WordlyViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        handleUpdateIntent(intent)

        setContent {
            val state by viewModel.uiState.collectAsStateWithLifecycle()
            WordlyTheme(themeMode = state.progress.themeMode, accent = state.progress.accent) {
                val isDark = LocalWordlyGlass.current.isDark
                LaunchedEffect(isDark) {
                    val style = if (isDark) SystemBarStyle.dark(Color.TRANSPARENT) else SystemBarStyle.light(Color.TRANSPARENT, Color.TRANSPARENT)
                    this@MainActivity.enableEdgeToEdge(statusBarStyle = style, navigationBarStyle = style)
                }

                BackHandler(
                    enabled = state.availableUpdate != null ||
                        state.celebrationTitle != null ||
                        state.addCustomWordPrefill != null ||
                        state.selectedWordDetail != null ||
                        state.streakPopupOpen ||
                        state.exploreSearchActive ||
                        state.activeTopic != null ||
                        state.myWordsOpen ||
                        state.activeTab != MainTab.Home,
                ) {
                    viewModel.handleHardwareBack()
                }

                WordlyAppRoot(state = state, vm = viewModel)
            }
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        handleUpdateIntent(intent)
    }

    override fun onPause() {
        super.onPause()
        WordlyUpdateCheckReceiver.scheduleCheck(applicationContext, 150_000L)
    }

    private fun handleUpdateIntent(intent: Intent?) {
        if (intent?.getBooleanExtra(WordlyUpdateCheckReceiver.EXTRA_OPEN_UPDATE, false) == true) {
            intent.removeExtra(WordlyUpdateCheckReceiver.EXTRA_OPEN_UPDATE)
            viewModel.checkUpdatesSilently(forceOpen = true)
        }
    }
}

@Composable
private fun WordlyAppRoot(state: WordlyUiState, vm: WordlyViewModel) {
    val g = LocalWordlyGlass.current
    Box(modifier = Modifier.fillMaxSize()) {
        FrostedAmbientBackdrop()

        if (state.loading) {
            Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                Text("wordly", fontFamily = WordlyDisplaySerif, style = MaterialTheme.typography.displayLarge, color = g.textPrimary)
            }
        } else {
            when (state.activeTab) {
                MainTab.Home -> HomeReelScreen(
                    state = state,
                    onWordSeen = vm::recordDiscovered,
                    onSpeak = { w, slow -> vm.speak(w.word, slow) },
                    onToggleSave = { vm.toggleSaved(it, true) },
                    onMarkKnown = { vm.markLearned(it, true) },
                    onShare = vm::shareWord,
                    onOpenDetails = { vm.openWordDetail(it) },
                    onOpenStreak = { vm.setStreakPopupOpen(true) },
                )
                MainTab.Explore -> ExploreScreen(
                    state = state,
                    onSearchActiveChange = vm::setExploreSearchActive,
                    onQueryChange = vm::updateSearchQuery,
                    onSaveHistory = vm::saveSearchHistory,
                    onClearHistory = vm::clearSearchHistory,
                    onOpenTopic = vm::openTopic,
                    onTopicDifficultyChange = vm::setTopicDifficulty,
                    onMyWordsOpenChange = vm::setMyWordsOpen,
                    onAddCustomWord = { vm.openAddCustomWord(it) },
                    onSpeak = { vm.speak(it.word, false) },
                    onToggleSave = { vm.toggleSaved(it, true) },
                    onMarkKnown = { vm.markLearned(it, false) },
                    onOpenWord = { vm.openWordDetail(it) },
                )
                MainTab.Practice -> PracticeScreen(
                    state = state,
                    onQuizFinished = vm::recordQuizCompleted,
                    onChatXp = vm::awardChatXp,
                    onSpeak = { vm.speak(it, false) },
                )
                MainTab.Profile -> ProfileSettingsScreen(
                    state = state,
                    onSelectTheme = vm::setThemeMode,
                    onSelectAccent = vm::setAccent,
                    onSelectAppIcon = vm::setAppIcon,
                    onSelectDailyGoal = vm::setDailyGoal,
                    onPinWidget = vm::pinHomeWidget,
                    onCheckUpdates = vm::checkUpdatesManually,
                    onOpenWord = { vm.openWordDetail(it) },
                )
            }

            GlassBottomNavBar(
                activeTab = state.activeTab,
                onSelect = vm::selectTab,
                modifier = Modifier.align(Alignment.BottomCenter),
            )

            AnimatedVisibility(
                visible = state.toastMessage != null,
                enter = fadeIn(),
                exit = fadeOut(),
                modifier = Modifier.align(Alignment.BottomCenter).navigationBarsPadding().padding(bottom = 86.dp),
            ) {
                state.toastMessage?.let { msg ->
                    Box(Modifier.clip(CircleShape).background(g.glassFillStrong).border(1.dp, g.hairline, CircleShape).padding(horizontal = 16.dp, vertical = 9.dp)) {
                        Text(msg, style = MaterialTheme.typography.labelLarge, color = g.textPrimary)
                    }
                }
            }

            if (state.streakPopupOpen) {
                StreakGlassDialog(
                    streakDays = state.streakDays,
                    activeDates = state.progress.activeDates,
                    todayCount = state.progress.todayDiscoveredIds.size,
                    dailyGoal = state.progress.dailyGoal,
                    onDismiss = { vm.setStreakPopupOpen(false) },
                )
            }

            state.selectedWordDetail?.let { detail ->
                WordDetailGlassDialog(
                    word = detail,
                    isSaved = detail.id in state.progress.savedIds,
                    isLearned = detail.id in state.progress.learnedIds,
                    onSpeak = { slow -> vm.speak(detail.word, slow) },
                    onToggleSave = { vm.toggleSaved(detail, true) },
                    onMarkKnown = { vm.markLearned(detail, true) },
                    onShare = { vm.shareWord(detail) },
                    onDismiss = { vm.openWordDetail(null) },
                )
            }

            state.addCustomWordPrefill?.let { prefill ->
                AddCustomWordDialog(initialWord = prefill, onSave = vm::saveCustomWord, onDismiss = { vm.openAddCustomWord(null) })
            }

            state.celebrationTitle?.let { title ->
                CelebrationGlassDialog(title = title, body = state.celebrationBody ?: "", onDismiss = vm::dismissCelebration)
            }

            state.availableUpdate?.let { update ->
                ModernUpdateGlassDialog(
                    update = update,
                    appIconId = state.progress.appIconId,
                    downloading = state.updateDownloading,
                    progress = state.updateProgress,
                    onUpdateNow = vm::startUpdateDownload,
                    onLater = vm::dismissAvailableUpdate,
                )
            }

            UpdateCheckGlassDialog(ui = state.updateCheckUi, appIconId = state.progress.appIconId, onDismiss = vm::dismissUpdateCheckDialog)

            CelebrationConfettiOverlay(burstKey = state.celebrationBurst, onDone = vm::clearConfetti)
        }
    }
}
