package com.zhidu.assistant

import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import com.zhidu.assistant.data.ZhiduRepository
import androidx.lifecycle.Lifecycle
import com.zhidu.assistant.ui.screens.STARTUP_TAG
import org.junit.*
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.RuntimeEnvironment
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(sdk=[34],qualifiers="w390dp-h844dp-xxhdpi")
class StartupPlaybackTest {
 private val ui=createAndroidComposeRule<MainActivity>()
 @get:Rule val isolated:org.junit.rules.TestRule = org.junit.rules.RuleChain.outerRule(object:org.junit.rules.ExternalResource(){
  override fun before() {
   val app=RuntimeEnvironment.getApplication()
   app.getSharedPreferences("zhidu_state",0).edit().clear().commit()
   ZhiduRepository.clearMemoryCache()

   android.provider.Settings.Global.putFloat(app.contentResolver,android.provider.Settings.Global.ANIMATOR_DURATION_SCALE,1f)
  }
  override fun after() { ZhiduRepository.clearMemoryCache() }
 }).around(ui)
 private fun tap(label:String) { ui.onNodeWithText(label).performClick(); ui.waitForIdle() }

 private fun opening() = ui.onNodeWithTag(STARTUP_TAG)
 private fun inspectStart() {
  opening().assertDoesNotExist()
  ui.onNodeWithText("点一下说话").assertIsDisplayed()
 }
 private fun backgroundReturn() {
  ui.mainClock.autoAdvance=false
  ui.activityRule.scenario.moveToState(Lifecycle.State.CREATED)
  ui.activityRule.scenario.moveToState(Lifecycle.State.RESUMED)
  ui.mainClock.advanceTimeBy(300)
 }

 @Test fun backgroundReturnKeepsPageWithoutReplaying() {
  inspectStart()
  ui.onNodeWithText("点一下说话").assertIsDisplayed()
  tap("我的")
  ui.onNodeWithText("重看欢迎动画").assertIsDisplayed()
  backgroundReturn()
  opening().assertDoesNotExist()
  ui.mainClock.autoAdvance=true
  ui.onNodeWithText("重看欢迎动画").assertIsDisplayed()
  ui.mainClock.autoAdvance=false
  ui.activityRule.scenario.recreate()
  ui.mainClock.advanceTimeBy(300)
  opening().assertDoesNotExist()
  ui.mainClock.autoAdvance=true
  ui.onNodeWithText("重看欢迎动画").assertIsDisplayed()
 }

 @Test fun firstLaunchDoesNotListenBeforeTap() {
  inspectStart()
  ui.onNodeWithText("结束对话").assertDoesNotExist()
  ui.onNodeWithText("医院挂号").assertDoesNotExist()
 }
 @Test fun returningFromNotificationSettingsPreservesPageAndDoesNotReplay() {
  inspectStart()
  tap("我的")
  tap("通知设置")
  tap("查看设置")
  Assert.assertEquals(android.provider.Settings.ACTION_APP_NOTIFICATION_SETTINGS,
      org.robolectric.Shadows.shadowOf(ui.activity).nextStartedActivity.action)
  backgroundReturn()
  opening().assertDoesNotExist()
  ui.onNodeWithText("重看欢迎动画").assertIsDisplayed()
  backgroundReturn()
  opening().assertDoesNotExist()
  ui.mainClock.autoAdvance=true
 }

 @Test fun returnPreservesSearchSheetAndDraft() {
  inspectStart()
  tap("打字")
  ui.onNode(hasSetTextAction()).performTextInput("东站北门")
  backgroundReturn()
  opening().assertDoesNotExist()
  ui.mainClock.autoAdvance=true
  ui.onNode(hasSetTextAction()).assertTextContains("东站北门")
 }

 @Test fun turnedOffSystemAnimationsSkipTheOpening() {
  inspectStart()
  val animator = android.animation.ValueAnimator::class.java
  val previous = android.animation.ValueAnimator.getDurationScale()
  try {
   org.robolectric.util.ReflectionHelpers.setStaticField(animator, "sDurationScale", 0f)
   Assert.assertFalse(android.animation.ValueAnimator.areAnimatorsEnabled())
   backgroundReturn()
   opening().assertDoesNotExist()
   ui.onNodeWithText("点一下说话").assertIsDisplayed()
  } finally {
   org.robolectric.util.ReflectionHelpers.setStaticField(animator, "sDurationScale", previous)
  }
 }

 @Test fun quickReopenRemainsIdle() {
  inspectStart()
  backgroundReturn()
  ui.mainClock.autoAdvance=true
  inspectStart()
 }
}
