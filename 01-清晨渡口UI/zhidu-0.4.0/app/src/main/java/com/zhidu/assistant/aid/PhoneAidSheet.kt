package com.zhidu.assistant.ui.screens

import android.content.Intent
import android.provider.Settings
import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.material3.HorizontalDivider
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.Alignment
import androidx.compose.foundation.Image
import androidx.compose.ui.res.painterResource
import com.zhidu.assistant.R
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import com.zhidu.assistant.aid.*
import com.zhidu.assistant.data.safeStart
import com.zhidu.assistant.permission.LocalPermissionTts
import com.zhidu.assistant.permission.PermissionKind
import com.zhidu.assistant.permission.rememberPermissionPrompt
import com.zhidu.assistant.service.GuidanceBridge
import com.zhidu.assistant.ui.components.*
import com.zhidu.assistant.ui.theme.*
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.Job

@Composable
fun PhoneAidSheet() {
    val context = LocalContext.current
    AidPanel({ readPhone(context) }, { context.startActivity(it) })
}

@Composable
internal fun AidPanel(read: () -> PhoneState, launch: (Intent) -> Unit) {
    val context = LocalContext.current
    val lifecycle = LocalLifecycleOwner.current.lifecycle
    val readLatest by rememberUpdatedState(read)
    val scope = rememberCoroutineScope()
    val tts = LocalPermissionTts.current
    var state by remember { mutableStateOf(read()) }
    var pending by rememberSaveable { mutableStateOf<Issue?>(null) }
    var report by rememberSaveable { mutableStateOf("") }
    var before by remember { mutableStateOf<PhoneState?>(null) }
    var followUp by remember { mutableStateOf<Job?>(null) }
    var readerOpen by rememberSaveable { mutableStateOf(false) }
    var readerBefore by rememberSaveable { mutableStateOf<Boolean?>(null) }

    // Some Settings panels only pause the Activity, without a full stop/start cycle.
    // The overlay forwards this sheet to MainActivity so it never covers the settings window.
    fun recheck() {
        followUp?.cancel()
        val returned = pending
        val previous = before
        fun checkAgain() {
            state = readLatest()
            if (returned != null) report = feedback(returned, previous, state)
        }
        checkAgain()
        if (returned != null) {
            GuidanceBridge.request.compareAndSet(returned.guide, null)
            pending = null
            before = null
        }
        if (returned == Issue.WIFI || state.network.wireless in listOf(Wireless.STARTING, Wireless.STOPPING)) {
            // Android may report an intermediate state after a switch. Stop watching after a short grace period.
            followUp = scope.launch {
                repeat(3) {
                    delay(750)
                    if (pending != null || lifecycle.currentState != Lifecycle.State.RESUMED) return@launch
                    checkAgain()
                    if (state.network.wireless == Wireless.OFF ||
                        state.network.connection == Connection.WIFI && state.network.validated) return@launch
                }
            }
        }
    }
    DisposableEffect(lifecycle) {
        // A pause and resume can occur between frames. Observe actual events, not a conflated state.
        val observer = LifecycleEventObserver { _, event ->
            if (event == Lifecycle.Event.ON_RESUME) recheck()
            if (event == Lifecycle.Event.ON_PAUSE) followUp?.cancel()
        }
        lifecycle.addObserver(observer)
        onDispose {
            lifecycle.removeObserver(observer)
            followUp?.cancel()
            pending?.let { GuidanceBridge.request.compareAndSet(it.guide, null) }
        }
    }
    val openReader = rememberPermissionPrompt(PermissionKind.READER, manage = true) {
        if (readerOpen) {
            // The general ON_RESUME observer may have refreshed state before the result callback.
            // Compare only the touch-exploration value captured before the permission disclosure.
            val result = readLatest()
            report = feedback(Issue.READER, result.copy(touch = readerBefore), result)
            state = result
            readerOpen = false
            readerBefore = null
        }
    }
    fun open(issue: Issue) {
        if (lifecycle.currentState != Lifecycle.State.RESUMED || pending != null) return
        followUp?.cancel()
        val initial = read()
        before = initial
        pending = issue
        GuidanceBridge.request.value = issue.guide
        val action = openFirstAvailable(actionsFor(issue), launch)
        report = when (action) {
            null -> {
                pending = null
                before = null
                GuidanceBridge.request.compareAndSet(issue.guide, null)
                "暂时打不开，请从桌面进入手机设置。"
            }
            Settings.ACTION_SETTINGS -> "打开设置后，搜索“" + issue.guide + "”。"
            else -> "请在手机设置里调整，回来后我会再检查。"
        }
    }
    Row(Modifier.fillMaxWidth(),verticalAlignment=Alignment.CenterVertically,horizontalArrangement=Arrangement.spacedBy(8.dp)) {
        Column(Modifier.weight(1f)) {
            Text("手机急救",color=Ink,fontWeight=FontWeight.Bold,fontSize=30.sp,lineHeight=40.sp)
            Text("改好设置后，回来再检查。",fontSize=18.sp,lineHeight=26.sp,color=Muted)
        }
        Image(painterResource(R.drawable.dubo_face),null,Modifier.size(78.dp))
    }
    ElderSecondaryButton("重新检查", Modifier.fillMaxWidth()) {
        if (pending == null) report = "已重新检查，请看各项状态。"
        recheck()
    }
    if (report.isNotBlank()) Text(report, Modifier.semantics { liveRegion = LiveRegionMode.Polite },
        color = Brand, fontSize = 18.sp, lineHeight = 26.sp)
    HorizontalDivider(color=Line)
    Column(Modifier.fillMaxWidth(),verticalArrangement=Arrangement.spacedBy(9.dp)) {
        Heading(state.network.switchLabel)
        Text(state.network.summary, color = Muted, fontSize = 18.sp, lineHeight = 25.sp)
        ElderSecondaryButton("去看 Wi-Fi 设置", Modifier.fillMaxWidth()) { open(Issue.WIFI) }
    }
    HorizontalDivider(color=Line)
    Column(Modifier.fillMaxWidth(),verticalArrangement=Arrangement.spacedBy(9.dp)) {
        val media = state.media
        Heading(media?.summary ?: "暂时读不到媒体音量")
        if (media != null && media.levelLabel.isNotEmpty()) Text(media.levelLabel, color = Ink, fontSize = 18.sp)
        Text(if (media?.fixed == true) "这台设备限制调音量，请检查耳机或音箱。"
            else "看视频、听音乐用这个音量。来电和闹钟要另外调。", color = Muted, fontSize = 18.sp, lineHeight = 26.sp)
        ElderSecondaryButton("去调媒体音量", Modifier.fillMaxWidth()) { open(Issue.SOUND) }
        if (tts != null) ListenButton(tts, "您好，我是智渡。现在能听清了吗？")
    }
    HorizontalDivider(color=Line)
    Column(Modifier.fillMaxWidth(),verticalArrangement=Arrangement.spacedBy(9.dp)) {
        Heading("手机读屏")
        Text(state.touchLabel + if (state.touch == true) "。通常先轻点选中，再双击打开。" else "。",
            color = Muted, fontSize = 18.sp, lineHeight = 26.sp)
        ElderSecondaryButton("去系统查看读屏", Modifier.fillMaxWidth()) {
            if (!readerOpen && pending == null && lifecycle.currentState == Lifecycle.State.RESUMED) {
                followUp?.cancel()
                readerBefore = readLatest().touch
                readerOpen = true
                openReader()
            }
        }
    }
    ElderSecondaryButton("安全退回桌面", Modifier.fillMaxWidth()) {
        context.safeStart(Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME))
    }
}
