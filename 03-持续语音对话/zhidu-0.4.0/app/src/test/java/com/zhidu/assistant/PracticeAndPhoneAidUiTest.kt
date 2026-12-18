package com.zhidu.assistant

import android.content.ActivityNotFoundException
import android.content.ComponentName
import android.provider.Settings
import androidx.activity.ComponentActivity
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.lifecycle.Lifecycle
import com.zhidu.assistant.aid.*
import com.zhidu.assistant.data.*
import com.zhidu.assistant.service.GuidanceBridge
import com.zhidu.assistant.tts.ZhiduTts
import com.zhidu.assistant.ui.screens.*
import com.zhidu.assistant.ui.screens.appliance.Appliance3DScreen
import com.zhidu.assistant.ui.screens.appliance.ApplianceExperience
import com.zhidu.assistant.ui.screens.appliance.ApplianceHistory
import com.zhidu.assistant.ui.theme.ZhiduTheme
import org.junit.Assert.*
import org.junit.Rule
import org.junit.Test
import org.junit.rules.ExternalResource
import org.junit.rules.RuleChain
import org.junit.rules.TestRule
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.RuntimeEnvironment
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34], qualifiers = "w320dp-h640dp-xhdpi")
class PracticeAndPhoneAidUiTest {
    private val app get() = RuntimeEnvironment.getApplication()
    private val ui = createAndroidComposeRule<ComponentActivity>()
    private lateinit var repo: ZhiduRepository
    private val muted = PhoneState(NetworkState(Wireless.OFF, Connection.NONE), MediaState(0, 15, true, false), false)

    @get:Rule val isolated: TestRule = RuleChain.outerRule(object : ExternalResource() {
        override fun before() {
            shadowOf(app.packageManager).addActivityIfNotPresent(ComponentName(app, ComponentActivity::class.java))
            ZhiduRepository.clearMemoryCache()
            app.deleteDatabase(PracticeDatabase.NAME)
            app.getSharedPreferences("zhidu_state", 0).edit().clear().commit()
            repo = ZhiduRepository(app)
            repo.library.flush()
        }
        override fun after() {
            ZhiduRepository.clearMemoryCache()
            GuidanceBridge.request.value = null
        }
    }).around(ui)

    private fun tap(label: String) {
        ui.onNodeWithText(label).performScrollTo().performClick()
        ui.waitForIdle()
    }
    private fun settle() {
        repo.library.flush()
        ui.waitForIdle()
    }

    @Test fun historyRenameReopenCancelAndConfirmDelete() {
        repo.visitAppliance(ApplianceKind.WASHER)
        repo.library.flush()
        var opened: ApplianceKind? = null
        ui.setContent {
            ZhiduTheme(true, true) {
                Column(Modifier.verticalScroll(rememberScrollState())) {
                    ApplianceHistory(repo) { opened = it }
                }
            }
        }
        tap("管理")
        ui.onNode(hasSetTextAction()).performTextInput("阳台洗衣机")
        ui.onNodeWithText("保存名称").performClick()
        settle()
        ui.onNodeWithText("阳台洗衣机").assertExists()
        tap("继续练习")
        assertEquals(ApplianceKind.WASHER, opened)
        tap("管理")
        ui.onNodeWithText("删除记录").performClick()
        ui.onNodeWithText("点错了").performClick()
        settle()
        ui.onNodeWithText("阳台洗衣机").assertExists()
        tap("管理")
        ui.onNodeWithText("删除记录").performClick()
        ui.onNodeWithText("删除记录").performClick()
        settle()
        ui.onNodeWithText("阳台洗衣机").assertDoesNotExist()
        ui.onNodeWithText("选一台练习", substring = true).assertExists()
    }

    @Test fun twoTapsBeforeTheFirstAnimationFrameCountAsOnePracticeVisit() {
        val tts = ZhiduTts(app)
        try {
            shadowOf(app).denyPermissions(android.Manifest.permission.CAMERA)
            ui.setContent { ZhiduTheme(true, true) { ApplianceExperience(repo, tts) {} } }
            val enter = ui.onNodeWithText("直接体验洗衣机").fetchSemanticsNode()
                .config[SemanticsActions.OnClick].action!!
            // Dispatch both clicks before Compose replaces the outgoing scan screen.
            ui.runOnIdle { enter(); enter() }
            settle()
            ui.onNodeWithText("复位").assertExists()
            assertEquals(1L, repo.library.snapshots.value.history.single().visits)
            ui.onNodeWithText("返回").performClick()
            ui.waitForIdle()
            ui.onNodeWithText("直接体验洗衣机").performClick()
            settle()
            assertEquals(2L, repo.library.snapshots.value.history.single().visits)
        } finally {
            tts.close()
        }
    }

    @Test fun favoriteLaunchRetainsOriginalIdAndRemovingItLeavesTheSkill() {
        var opened: Skill? = null
        val state = repo.state.value
        ui.setContent {
            ZhiduTheme(true, true) {
                Column(Modifier.verticalScroll(rememberScrollState())) {
                    ManageFavorites(repo, state)
                    FavoriteShortcuts(repo, state) { opened = it }
                }
            }
        }
        tap("管理首页常用技能")
        ui.onAllNodesWithText("加入常用")[1].performScrollTo().performClick()
        settle()
        tap("管理")
        ui.onNode(hasSetTextAction()).performTextInput("平时用车")
        ui.onNodeWithText("保存名称").performClick()
        settle()
        tap("平时用车")
        assertEquals("taxi", opened?.id)
        assertEquals(SkillPreference.UNSET, opened?.preference)
        tap("管理")
        ui.onNodeWithText("移出常用").performClick()
        ui.onNodeWithText("移出常用").performClick()
        settle()
        ui.onNodeWithText("平时用车").assertDoesNotExist()
        ui.onAllNodesWithText("加入常用").assertCountEquals(3)
    }

    @Test fun settingsPauseAndResumeRechecksWithoutAssumingSuccess() {
        var phone = muted
        val actions = mutableListOf<String>()
        ui.setContent {
            ZhiduTheme(true, true) {
                Column(Modifier.verticalScroll(rememberScrollState())) {
                    AidPanel({ phone }) { actions.add(it.action!!) }
                }
            }
        }
        ui.onNodeWithText("Wi-Fi 未开启").assertExists()
        tap("设置网络")
        assertEquals(listOf(Settings.Panel.ACTION_WIFI), actions)
        assertEquals("网络", GuidanceBridge.request.value)
        ui.activityRule.scenario.moveToState(Lifecycle.State.STARTED)
        phone = muted.copy(network = NetworkState(Wireless.ON, Connection.WIFI, true))
        ui.activityRule.scenario.moveToState(Lifecycle.State.RESUMED)
        ui.waitForIdle()
        ui.onNodeWithText("Wi-Fi 已开启").assertExists()
        ui.onNodeWithText("已重新检查。Wi-Fi 已开启", substring = true).assertExists()
        assertNull(GuidanceBridge.request.value)
        tap("调音量")
        assertEquals(Settings.Panel.ACTION_VOLUME, actions.last())
        ui.activityRule.scenario.moveToState(Lifecycle.State.CREATED)
        ui.activityRule.scenario.moveToState(Lifecycle.State.RESUMED)
        ui.waitForIdle()
        ui.onNodeWithText("没变化", substring = true).assertExists()
        ui.onNodeWithText("媒体已静音").assertExists()
        assertEquals(2, actions.size)
    }

    @Test fun missingSettingsAndDeclinedReaderAreRecoverable() {
        ui.setContent {
            ZhiduTheme(true, true) {
                Column(Modifier.verticalScroll(rememberScrollState())) {
                    AidPanel({ muted }) { throw ActivityNotFoundException() }
                }
            }
        }
        tap("调音量")
        ui.onNodeWithText("暂时打不开", substring = true).assertExists()
        assertNull(GuidanceBridge.request.value)
        tap("设置读屏")
        ui.onNodeWithTag("permission_READER").assertExists()
        ui.onNodeWithText("暂不操作").assertIsDisplayed().performClick()
        ui.onNodeWithTag("permission_READER").assertDoesNotExist()
        ui.onNodeWithText("调音量").assertExists()
    }

    @Test fun presetStartsWideThenFocusesOnceAndHonorsManualReset() {
        val tts = ZhiduTts(app)
        val kind = ApplianceKind.WASHER
        try {
            ui.mainClock.autoAdvance = false
            ui.setContent { ZhiduTheme(true, true) {
                Appliance3DScreen(kind, ApplianceState.initial(kind), {}, tts, {}, {})
            } }
            ui.mainClock.advanceTimeBy(300)
            ui.onNodeWithText("放大按键").assertExists()
            ui.mainClock.advanceTimeBy(1400)
            ui.onNodeWithText("看整机").assertExists()
            ui.onNodeWithText("复位").performClick()
            ui.mainClock.advanceTimeBy(3000)
            ui.onNodeWithText("放大按键").assertExists()
            ui.onNodeWithText("洗衣模式").performClick()
            ui.mainClock.advanceTimeBy(600)
            ui.onNodeWithText("看整机").assertExists()
            ui.onNodeWithText("转动模式旋钮").assertExists()
        } finally {
            ui.mainClock.autoAdvance = true
            tts.close()
        }
    }
}
