package com.zhidu.assistant

import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import com.zhidu.assistant.data.ZhiduRepository
import com.zhidu.assistant.guide.ScreenGuide
import com.zhidu.assistant.service.GuidanceBridge
import com.zhidu.assistant.ui.screens.*
import com.zhidu.assistant.ui.screens.PracticeStage.*
import com.zhidu.planner.GuideContract
import org.junit.*
import org.junit.Assert.*
import org.junit.rules.ExternalResource
import org.junit.rules.RuleChain
import org.junit.rules.TestRule
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.RuntimeEnvironment
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(sdk=[34],qualifiers="w360dp-h720dp-xhdpi")
class GuidePracticeTest {
    private val ui=createAndroidComposeRule<MainActivity>()
    @get:Rule val isolated: TestRule=RuleChain.outerRule(object:ExternalResource(){
        override fun before() {
            val app=RuntimeEnvironment.getApplication()
            app.getSharedPreferences("zhidu_state",0).edit().clear().commit()
            ZhiduRepository.clearMemoryCache()
            ZhiduRepository(app).update { it.copy(onboardingSeen=true, largeFont=true) }
        }
        override fun after() { ZhiduRepository.clearMemoryCache() }
    }).around(ui)
    private fun tap(name:String) {
        val button = ui.onNodeWithText(name)
        if (!button.isDisplayed()) button.performScrollTo()
        button.assertIsDisplayed().performClick()
        ui.mainClock.advanceTimeBy(520); ui.waitForIdle()
    }
    private fun openBill() {
        ui.onNodeWithTag(STARTUP_TAG).assertDoesNotExist()
        tap("办事"); tap("防骗练习"); tap("查看账单")
        ui.onNodeWithText("个人账户").assertExists()
        tap("检查账单")
        ui.onNodeWithText("先别付款").assertExists()
    }
    private fun noSideEffects() {
        assertNull(shadowOf(ui.activity).nextStartedActivity)
        assertNull(GuidanceBridge.session.value)
        assertEquals(0,ZhiduRepository(ui.activity).state.value.blockedCount)
        assertTrue(GuidanceBridge.debugPairing.value.isBlank())
    }
    @Test fun actualRiskRuleAndFailClosedTransitions() {
        assertTrue(PracticeFlow.detectsRisk())
        assertEquals(UNAVAILABLE,PracticeFlow.next(BILL,false))
        assertEquals(UNAVAILABLE,PracticeFlow.next(UNAVAILABLE))
        assertEquals(STOP,PracticeFlow.finish(STOP,true))
        assertEquals(CANCELLED,PracticeFlow.finish(CANCELLED,true))
        assertEquals(MANUAL,PracticeFlow.finish(MANUAL,false))
        assertEquals(MANUAL,PracticeFlow.finish(DECIDE,true))
        for (stage in listOf(MESSAGE,BILL,STOP,CHECK,DECIDE)) assertEquals(CANCELLED,PracticeFlow.finish(stage,false))
    }
    @Test fun equivalentLiveAndPracticeChoicesAreCompatibleWithRanker() {
        for (scene in SampleScreen.entries) {
            val advice=ScreenGuide.recommend(scene.snapshot())
            if (scene==SampleScreen.SENSITIVE) { assertTrue(advice.isPrivate); assertTrue(advice.choices.isEmpty()); continue }
            assertEquals(3,advice.choices.size)
            assertTrue(advice.scene in GuideContract.scenes)
            assertTrue(advice.choices.all { it.id in GuideContract.allowed })
        }
        assertEquals("display", ScreenGuide.recommend(SampleScreen.SETTINGS.snapshot(),"看不清字").choices.first().id)
    }
    @Test fun sixStepsCanCancelWithoutARealTransaction() {
        openBill(); tap("核对收款人"); tap("下一步"); tap("先不付")
        ui.onNodeWithText("已取消这次练习").assertExists()
        tap("返回"); ui.onNodeWithText("防骗练习").assertExists()
        noSideEffects()
    }
    @Test fun confirmingHandoverDoesNotReportOrPerformPayment() {
        openBill(); tap("核对收款人"); tap("下一步"); tap("自己处理")
        ui.onNodeWithText("已交还给您").assertExists()
        ui.onNodeWithText("没有扣款").assertExists()
        noSideEffects()
    }
    @Test fun canExitEarlyAtWarning() {
        openBill(); tap("退出练习"); ui.onNodeWithText("防骗练习").assertExists()
        tap("防骗练习")
        ui.onNodeWithText("查看账单").assertExists()
        ui.onNodeWithText("先别付款").assertDoesNotExist()
        noSideEffects()
    }
    @Test fun demoDiscardsHighlightAndPendingConsentWhenPageChanges() {
        tap("我的"); tap("识屏练习"); tap("试试大字指路"); tap("看看声音"); ui.onNodeWithText("点这里").assertExists()
        tap("换个需求，我看不清字"); ui.onNodeWithText("点这里").assertDoesNotExist()
        tap("试试网关排序"); ui.onNodeWithText("发送给离线网关").assertExists()
        tap("出行"); ui.onNodeWithText("发送给离线网关").assertDoesNotExist()
        tap("看看怎么坐公交"); ui.onNodeWithText("点这里").assertExists()
        tap("付款"); ui.onNodeWithText("请您亲自核对").assertExists()
        ui.onNodeWithText("点这里").assertDoesNotExist();ui.onNodeWithText("试试网关排序").assertDoesNotExist()
        noSideEffects()
    }
    @Test fun bothAccessSettingsCanBeDismissedBeforeOSLaunch() {
        tap("办事"); tap("教我操作"); tap("悬浮指导"); ui.onNodeWithText("把引路球放到屏幕上吗？").assertExists()
        tap("暂不操作"); tap("智渡引路护栏"); ui.onNodeWithText("允许智渡帮您看页面吗？").assertExists()
        tap("点错了"); noSideEffects()
    }
}
