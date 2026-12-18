package com.zhidu.assistant

import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import com.zhidu.assistant.data.*
import org.junit.*
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(sdk=[34],qualifiers="w390dp-h844dp-xxhdpi")
class OperationsTest {
 private val ui = createAndroidComposeRule<MainActivity>()
 @get:Rule val isolated:org.junit.rules.TestRule = org.junit.rules.RuleChain.outerRule(object:org.junit.rules.ExternalResource(){
    override fun before() {
        val app=org.robolectric.RuntimeEnvironment.getApplication()
        app.getSharedPreferences("zhidu_state",0).edit().clear().commit()
        ZhiduRepository.clearMemoryCache()
    }
    override fun after() { ZhiduRepository.clearMemoryCache() }
 }).around(ui)
 @Before fun waitForOpening() {
    ui.mainClock.autoAdvance=false
    ui.mainClock.advanceTimeBy(240)
    val opening=ui.onNodeWithTag(com.zhidu.assistant.ui.screens.STARTUP_TAG)
    opening.assertIsDisplayed()
    ui.onNodeWithText("继续").assertDoesNotExist()
    ui.mainClock.advanceTimeBy(1700)
    ui.mainClock.autoAdvance=true
    opening.assertDoesNotExist()
    ui.onNodeWithText("手机上的事\n智渡陪您办").assertIsDisplayed()
 }
 private fun tap(text:String) {
    val button=ui.onNodeWithText(text)
    if(!button.isDisplayed()) button.performScrollTo()
    button.performClick()
    ui.mainClock.advanceTimeBy(520)
    ui.waitForIdle()
 }
 private fun home() {
    tap("跳过"); tap("先体验智渡")
    ui.onNodeWithText("您要办什么？").assertIsDisplayed()
 }
 private fun settings() {
    ui.onNode(hasClickAction() and (hasContentDescription("我的") or hasText("我的"))).performClick()
    ui.mainClock.advanceTimeBy(500)
 }
 @Test fun welcomeMovesThroughBothScenesThenExistingSetup() {
    tap("继续")
    ui.onNodeWithText("家人教一遍\n随时跟着练").assertExists()
    tap("下一步")
    ui.onNodeWithText("开启通知").assertIsDisplayed()
    tap("跳过");tap("先体验智渡")
    ui.onNodeWithText("您要办什么？").assertIsDisplayed()
 }
 @Test fun welcomeReplayReturnsToSettingsAndKeepsOnboardingState() {
    home();settings();tap("重看欢迎动画")
    ui.onNodeWithText("手机上的事\n智渡陪您办").assertExists()
    tap("继续");tap("完成")
    ui.onNodeWithText("重看欢迎动画").assertIsDisplayed()
    Assert.assertTrue(ZhiduRepository(ui.activity).state.value.onboardingSeen)
 }
 private fun back() {
    ui.runOnIdle { ui.activity.onBackPressedDispatcher.onBackPressed() }
    ui.mainClock.advanceTimeBy(520)
 }
 @Test fun replayBackAndCloseReturnToTheRightPage() {
    home();settings();tap("重看欢迎动画");tap("继续");back()
    ui.onNodeWithText("继续").assertExists()
    tap("关闭"); ui.onNodeWithText("重看欢迎动画").assertIsDisplayed()
    back();ui.onNodeWithText("您要办什么？").assertIsDisplayed()
 }
 @Test fun welcomeBackAndSkipDoNotEnablePermissions() {
    tap("继续");back();tap("继续");tap("跳过")
    ui.onNodeWithText("先体验智渡").assertExists()
    Assert.assertFalse(ZhiduRepository(ui.activity).state.value.onboardingSeen)
 }
 @Test fun systemNotificationsTargetThisApp() {
    home();settings();tap("通知设置")
    ui.onNodeWithText("需要引路通知吗？").assertExists()
    Assert.assertNull(org.robolectric.Shadows.shadowOf(ui.activity).nextStartedActivity)
    tap("查看设置")
    val intent=org.robolectric.Shadows.shadowOf(ui.activity).nextStartedActivity
    Assert.assertEquals(android.provider.Settings.ACTION_APP_NOTIFICATION_SETTINGS,intent.action)
    Assert.assertEquals(ui.activity.packageName,intent.getStringExtra(android.provider.Settings.EXTRA_APP_PACKAGE))
 }
 @Test fun hospitalDetailsSavedAndUsed() {
    home();tap("医院挂号");ui.onNode(hasText("填写常去医院") and !hasText("看病")).performClick()
    ui.mainClock.advanceTimeBy(600)
    ui.onNode(hasSetTextAction() and hasText("医院")).performScrollTo().performTextInput("中心医院")
    ui.onNodeWithText("返回").performScrollTo();tap("返回");tap("医院挂号")
    ui.onNodeWithText("确认，打开软件为我引路").assertExists()
    Assert.assertEquals("中心医院",ZhiduRepository(ui.activity).state.value.profile.hospital)
 }
 @Test fun pensionMissingAppStaysRecoverable() {
    home();ui.onNodeWithText("查养老金").performScrollTo();tap("查养老金")
    ui.onNodeWithText("确认，打开软件为我引路").performScrollTo().performClick()
    ui.onNodeWithText("点错了").performScrollTo();tap("点错了")
    Assert.assertNull(com.zhidu.assistant.service.GuidanceBridge.session.value)
    ui.onNodeWithText("查养老金").assertExists()
 }
 @Test fun largeTypeAndGuardSwitchesPersist() {
    home(); settings()
    listOf("已选标准大字，点此切换","干皮防误长按","屏幕边缘防误触").forEach {
        ui.onNodeWithText(it).performScrollTo();tap(it)
    }
    val state=ZhiduRepository(ui.activity).state.value
    Assert.assertTrue(state.largeFont && !state.drySkinGuard && !state.edgeGuard)
    ui.onNodeWithText("已选特大号字，点此切换").assertExists()
 }
 @Test fun emptyMapsKeepDestination() {
    home();tap("出门叫车");tap("您要去哪里？")
    ui.onNode(hasSetTextAction()).performTextInput("东站北广场")
    ui.onNodeWithText("在地图中搜索").performScrollTo();tap("在地图中搜索")
    ui.onNodeWithText("东站北广场").assertExists()
    Assert.assertNull(com.zhidu.assistant.service.GuidanceBridge.session.value)
 }
 @Test fun tripShortcutsAndBack() {
    home();tap("出门叫车")
    listOf("回家","去医院","去车站","常用地点").forEach { ui.onNodeWithText(it).assertExists() }
    tap("去车站");ui.onNodeWithText("火车站").assertExists()
    tap("在地图上选点");ui.onNodeWithText("确认目的地").assertIsNotEnabled()
    back();back();tap("常用地点");tap("管理常去地点")
    ui.onNode(hasSetTextAction() and hasText("家庭地址（选填）")).performScrollTo().performTextInput("上海东路")
    tap("返回");back();tap("回家");ui.onNodeWithText("上海东路").assertExists()
    back();back();ui.onNodeWithText("您要办什么？").assertIsDisplayed()
 }
 @Test fun onboardingAndSettings() {
    home()
    ui.onNode(hasClickAction() and (hasContentDescription("我的") or hasText("我的"))).performClick()
    ui.mainClock.advanceTimeBy(500)
    tap("方言与语速")
    tap("慢速")
    ui.onNodeWithText("慢速").assertIsSelected()
    tap("返回")
    ui.onNodeWithText("普通话 · 慢速").assertExists()
 }
 @Test fun typingFallbackAndReaderHelp() {
    home();tap("打字办事")
    ui.onNodeWithText("本机没有语音识别服务",substring=true).assertIsDisplayed()
    ui.onNode(hasSetTextAction()).performTextInput("养老金")
    ui.onAllNodesWithText("查社保养老金").onLast().performClick()
    ui.onNodeWithText("确认，打开软件为我引路").assertExists()
 }
 @Test fun missingSpeechEngineShowsSetup() {
    home();tap("朗读");ui.onNodeWithText("查看系统朗读设置").assertIsDisplayed()
    tap("返回");ui.onNodeWithText("您要办什么？").assertExists()
 }
 @Test fun searchAndTaxi() {
    home()
    tap("打字办事")
    ui.onNode(hasSetTextAction()).performTextInput("打车")
    ui.onAllNodesWithText("出门打车").onLast().performClick()
    ui.onNodeWithText("您要去哪里？").assertExists()
 }
 @Test fun hospitalNeedsSetup() {
    home(); tap("医院挂号"); ui.onNode(hasText("填写常去医院") and !hasText("看病")).performClick(); ui.mainClock.advanceTimeBy(600)
    ui.onNodeWithText("常去医院").assertExists()
 }
 @Test fun familyAndSkills() {
    home(); ui.onNodeWithText("家人").assertDoesNotExist(); settings(); tap("家人教学")
    ui.onNodeWithText("还没有保存的示范").assertExists()
    tap("返回")
    ui.onNodeWithText("家人教学").assertExists()
    tap("技能")
    ui.onNodeWithText("已经学会 0 步").assertExists()
    tap("返回")
    ui.onNodeWithText("我的智渡").assertExists()
 }
 @Test fun unknownSearchStaysInApp() {
    home(); tap("打字办事"); ui.onNode(hasSetTextAction()).performTextInput("未知功能xyz")
    ui.onNodeWithText("没有匹配的功能",substring=true).assertExists()
 }
 @Test fun missingAppsDoNotStartRecording() {
    home(); ui.onNodeWithText("家人").assertDoesNotExist(); settings(); tap("家人教学"); tap("请儿女录示范")
    ui.onNodeWithText("请先安装微信",substring=true).assertExists()
    Assert.assertFalse(com.zhidu.assistant.service.GuidanceBridge.recordingRequested.value)
 }
 @Test fun appPickerFiltersAndClosesWithoutLaunching() {
    home(); ui.onNodeWithText("家人").assertDoesNotExist(); settings(); tap("家人教学"); tap("请儿女录示范")
    ui.onNodeWithText("选择应用").assertIsDisplayed()
    ui.onNode(hasSetTextAction()).performTextInput("微信")
    ui.onNodeWithText("支付宝").assertDoesNotExist()
    tap("未安装"); ui.onNodeWithText("微信 尚未安装").assertIsDisplayed()
    tap("知道了"); tap("清空"); ui.onNodeWithText("支付宝").assertExists()
    ui.onNodeWithContentDescription("关闭").performClick(); ui.mainClock.advanceTimeBy(520)
    ui.onNodeWithText("儿女教我的").assertIsDisplayed()
    Assert.assertFalse(com.zhidu.assistant.service.GuidanceBridge.recordingRequested.value)
 }
 @Test fun rewardAndReplay() {
    home(); settings(); tap("我的蓝莓")
    tap("再看一次");ui.mainClock.advanceTimeBy(2000)
    ui.onNodeWithContentDescription("0").assertExists()
    tap("我的技能存折"); ui.onNodeWithText("已经学会 0 步").assertExists()
    tap("返回"); ui.onNodeWithText("已收集蓝莓").assertExists()
 }
 @Test fun noCameraStillAllowsPractice() {
    home(); tap("家电");ui.onNodeWithText("开启相机权限").assertExists()
    ui.onNodeWithText("厨房微波炉").assertDoesNotExist()
    tap("直接体验洗衣机");ui.onNodeWithText("滚筒洗衣机").assertExists()
    ui.onNodeWithText("模拟试按",substring=true).assertExists()
    tap("重拍"); ui.onNodeWithText("相册识别").assertExists()
    tap("按键练习库");tap("厨房微波炉");ui.onNodeWithText("模拟试按",substring=true).assertExists()
 }
 @Test fun aidAndSafety() {
    home(); settings(); ui.onNodeWithText("安全设置").performScrollTo();tap("安全设置")
    ui.onNodeWithText("引路护栏：未开启").assertExists(); tap("返回")
    tap("办事"); ui.onNodeWithText("检查手机").performScrollTo();tap("检查手机")
    ui.onNodeWithText("调音量").assertExists()
 }
}

