package com.zhidu.assistant.ui.screens

import android.content.Intent
import android.provider.Settings
import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.material3.Icon
import androidx.compose.material3.HorizontalDivider
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.Alignment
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
fun PhoneAidSheet(close: () -> Unit) {
    ElderSecondaryButton("返回",icon=R.drawable.ic_back,onClick=close)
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
    Text("检查手机",color=Ink,fontWeight=FontWeight.Bold,fontSize=30.sp,lineHeight=40.sp)
    if(report.isNotBlank()) Text(report,Modifier.semantics { liveRegion=LiveRegionMode.Polite },
        color=Brand,fontSize=18.sp,lineHeight=26.sp)
    CheckSetting("网络",state.network.switchLabel,state.network.summary,R.drawable.daily_wifi,"设置网络") { open(Issue.WIFI) }
    val media=state.media
    CheckSetting("媒体音量",media?.summary ?: "暂时读不到音量",
        if(media?.fixed==true) "设备限制调音量，请检查耳机或音箱。" else media?.levelLabel.orEmpty(),
        R.drawable.ic_sound,"调音量") { open(Issue.SOUND) }
    val readingMode=when(state.touch) {
        true -> "轻点选中，双击打开"
        false -> "未开启轻点选中"
        null -> "暂时读不到状态"
    }
    CheckSetting("手机读屏",readingMode,"",
        R.drawable.daily_reader,"设置读屏") {
        if(!readerOpen && pending==null && lifecycle.currentState==Lifecycle.State.RESUMED) {
            followUp?.cancel()
            readerBefore=readLatest().touch
            readerOpen=true
            openReader()
        }
    }
    ElderPrimaryButton("重新检查") {
        if(pending==null) report="已重新检查。"
        recheck()
    }
    if(tts!=null) {
        val speaking by tts.speaking.collectAsState()
        ElderSecondaryButton(if(speaking) "停止试听" else "试听声音",Modifier.fillMaxWidth().heightIn(min=60.dp),R.drawable.ic_sound) {
            if(speaking) tts.stop() else tts.speak("现在能听清声音吗？")
        }
    }
    ElderSecondaryButton("回到手机桌面",Modifier.fillMaxWidth()) {
        context.safeStart(Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME))
    }
}

@Composable private fun CheckSetting(name:String,status:String,detail:String,image:Int,label:String,action:()->Unit) {
    HorizontalDivider(color=Line)
    BoxWithConstraints(Modifier.fillMaxWidth()) {
        val stack=maxWidth < (314 * androidx.compose.ui.platform.LocalDensity.current.fontScale).dp
        Column(verticalArrangement=Arrangement.spacedBy(6.dp)) {
            Row(Modifier.fillMaxWidth(),verticalAlignment=Alignment.CenterVertically,horizontalArrangement=Arrangement.spacedBy(8.dp)) {
                Icon(painterResource(image),null,Modifier.size(28.dp),tint=Brand)
                Text(name,Modifier.weight(1f),fontWeight=FontWeight.Bold,fontSize=22.sp,lineHeight=30.sp,color=Ink)
                if(!stack) ElderSecondaryButton(label,Modifier.heightIn(min=60.dp),onClick=action)
            }
            Text(status,fontSize=19.sp,lineHeight=27.sp,color=Ink)
            if(detail.isNotBlank()) Text(detail,color=Muted,fontSize=18.sp,lineHeight=26.sp)
            if(stack) ElderSecondaryButton(label,Modifier.fillMaxWidth().heightIn(min=60.dp),onClick=action)
        }
    }
}
