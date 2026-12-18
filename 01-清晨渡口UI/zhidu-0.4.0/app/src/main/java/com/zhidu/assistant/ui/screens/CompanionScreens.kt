package com.zhidu.assistant.ui.screens

import android.content.Intent
import android.net.Uri
import android.provider.Settings
import androidx.compose.animation.*
import androidx.compose.animation.core.*
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.*
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.*
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.graphics.*
import androidx.compose.ui.platform.*
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.*


import com.zhidu.assistant.R
import com.zhidu.assistant.data.*
import com.zhidu.assistant.service.*
import com.zhidu.assistant.tts.ZhiduTts
import com.zhidu.assistant.ui.components.*
import com.zhidu.assistant.ui.theme.*

@Composable fun Page(title: String, back: (() -> Unit)? = null, today: Boolean = false, content: @Composable ColumnScope.() -> Unit) {
    val inset=if(LocalEdgeGuard.current) 24.dp else 20.dp
    Box(Modifier.fillMaxSize().background(Canvas),contentAlignment=Alignment.TopCenter) {
        Column(Modifier.widthIn(max=600.dp).fillMaxSize().verticalScroll(rememberScrollState()).padding(horizontal=if(today) 0.dp else inset,vertical=if(today) 0.dp else 12.dp),verticalArrangement=Arrangement.spacedBy(if(today) 8.dp else 16.dp)) {
            if(back!=null) ElderSecondaryButton("返回",icon=R.drawable.ic_back,onClick=back)
            if(title.isNotEmpty()) Row(verticalAlignment=Alignment.CenterVertically,horizontalArrangement=Arrangement.spacedBy(10.dp)) {
                if (title=="识屏练习") Icon(painterResource(R.drawable.ic_guide),null,Modifier.size(40.dp).anchor(Mark.Guide),tint=Brand)
                if (title=="我的技能存折") Icon(painterResource(R.drawable.ic_book),null,Modifier.size(40.dp).anchor(Mark.Book),tint=Brand)
                Text(title,Modifier.semantics { heading() },fontSize=28.sp,lineHeight=38.sp,fontWeight=FontWeight.Bold,color=Ink)
            }
            content()
            Spacer(Modifier.height(12.dp))
        }
    }
}
val LocalEdgeGuard = staticCompositionLocalOf { true }

@Composable private fun IntroCard(title:String,message:String) {
    Surface(Modifier.fillMaxWidth(),shape=RoundedCornerShape(18.dp),color=Lavender) {
        Column(Modifier.padding(18.dp),verticalArrangement=Arrangement.spacedBy(6.dp)) {
            Text(title,fontSize=22.sp,lineHeight=30.sp,fontWeight=FontWeight.Bold,color=Ink)
            Text(message,fontSize=17.sp,lineHeight=25.sp,color=Muted)
        }
    }
}

@Composable internal fun MenuGroup(content: @Composable ColumnScope.() -> Unit) {
    Surface(shape = RoundedCornerShape(16.dp), color = Paper, border = BorderStroke(1.dp, Line)) {
        Column(Modifier.fillMaxWidth(), content = content)
    }
}
@Composable internal fun MenuItem(title: String, icon: Int, detail: String? = null, picture: Boolean = false, first: Boolean = false, click: () -> Unit) {
    if (!first) HorizontalDivider(Modifier.padding(start = 64.dp, end = 18.dp), color = Line)
    Row(Modifier.fillMaxWidth().heightIn(min = 70.dp).elderClick(title, action = click).padding(horizontal = 16.dp, vertical = 8.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.CenterVertically) {
        if (picture) Image(painterResource(icon), null, Modifier.size(36.dp))
        else Box(Modifier.size(36.dp).background(Lavender, CircleShape), contentAlignment = Alignment.Center) {
            Icon(painterResource(icon), null, Modifier.size(24.dp), tint = Brand)
        }
        Column(Modifier.weight(1f)) {
            Text(title, fontSize = 20.sp, lineHeight = 28.sp, fontWeight = FontWeight.SemiBold, color = Ink)
            if (detail != null) Text(detail, fontSize = 18.sp, lineHeight = 26.sp, color = Muted)
        }
        Icon(painterResource(R.drawable.ic_next), null, Modifier.size(20.dp), tint = Quiet)
    }
}

@Composable fun HomeScreen(s: ZhiduState, repo: ZhiduRepository, status: PermissionStatus, running: Boolean, tts: ZhiduTts, voiceAvailable:Boolean,
                          navigate: (String) -> Unit, voice: () -> Unit, task: (String) -> Unit, search: () -> Unit, aid: () -> Unit) {
    val c = LocalContext.current
    Page("",today=true) {
        TodayHeader(s,tts,voiceAvailable,navigate,voice,search)
        Column(Modifier.fillMaxWidth().padding(horizontal=20.dp), verticalArrangement=Arrangement.spacedBy(12.dp)) {
        Text("日常办事",Modifier.padding(top=12.dp).semantics { heading() },fontSize=24.sp,fontWeight=FontWeight.Bold,color=Ink)
        Column(Modifier.fillMaxWidth()) {
            HorizontalDivider(color=Line)
            Row(Modifier.fillMaxWidth(),horizontalArrangement=Arrangement.spacedBy(16.dp)) {
                TodayTask("看病",R.drawable.daily_hospital) { task("去医院挂号") }
                TodayTask("叫车",R.drawable.daily_taxi) { task("出门打车") }
            }
            HorizontalDivider(color=Line)
            Row(Modifier.fillMaxWidth(),horizontalArrangement=Arrangement.spacedBy(16.dp)) {
                TodayTask("查养老金",R.drawable.daily_pension) { task("查社保养老金") }
                TodayTask("安全守护",R.drawable.daily_shield) { navigate("safety") }
            }
        }
        MenuGroup {
            GuidePracticeEntry { navigate("guide_demo") }
            MenuItem("手机急救",R.drawable.daily_help,"检查网络、声音和读屏",picture=true,click=aid)
        }
        var replayId by remember { mutableStateOf<String?>(null) }
        replayId?.let { id ->
            val index = s.lessonIndex(id)
            val lesson = s.demos.getOrNull(index)
            if (lesson != null) AlertDialog(onDismissRequest={ replayId=null },title={ Text(lesson.title) },
                text={ Text("智渡只协助打开能认准的普通页面。最后一步由您亲自操作。您可以随时暂停或结束。") },
                confirmButton={TextButton(onClick={ replayId=null; c.playLesson(s,index,allowReplay=true) }) { Text("本次允许自动点击") }},
                dismissButton={Column {
                    TextButton(onClick={ replayId=null; c.playLesson(s,index) }) { Text("只提示，我自己点") }
                    TextButton(onClick={ replayId=null }) { Text("点错了") }
                }})
        }
        FavoriteShortcuts(repo, s) { skill ->
            val lesson = s.lessonIndex(skill.id)
            when {
                lesson >= 0 && (!status.overlay || !status.accessibility) -> navigate("permissions")
                lesson >= 0 && skill.steps>1 && skill.preference==SkillPreference.DELEGATE -> replayId=skill.id
                lesson >= 0 -> c.playLesson(s,lesson)
                else -> task(skill.title)
            }
        }
        MenuGroup {
            val ready = status.overlay && running
            MenuItem("悬浮指导", R.drawable.ic_guide, if (ready) "正在运行，点此停止" else "点这里开启", first = true) {
                when {
                    ready -> c.stopService(Intent(c,ZhiduOverlayService::class.java))
                    status.overlay && status.accessibility -> c.startOverlay()
                    else -> navigate("permissions")
                }
            }
        }
        }
    }
}

@Composable fun PermissionOnboardingScreen(status: PermissionStatus, finish: () -> Unit, next: () -> Unit) {
    val context = LocalContext.current
    val running by ZhiduOverlayService.running.collectAsState()
    val overlay = com.zhidu.assistant.permission.rememberPermissionPrompt(
        com.zhidu.assistant.permission.PermissionKind.OVERLAY, manage = true)
    val accessibility = com.zhidu.assistant.permission.rememberPermissionPrompt(
        com.zhidu.assistant.permission.PermissionKind.ACCESSIBILITY, manage = true)
    Page("欢迎使用智渡") {
        IntroCard("我陪您慢慢来", "开启指导后，我能在其他软件里为您引路。")
        MenuGroup {
            MenuItem("悬浮指导", if (status.overlay) R.drawable.ic_check else R.drawable.ic_guide, if (status.overlay) "已开启，查看设置" else "允许智渡浮在其他软件上面", first = true) {
                overlay()
            }
            MenuItem("智渡引路护栏", if (status.accessibility) R.drawable.ic_check else R.drawable.ic_scan, if (status.accessibility) "已开启，查看设置" else "去无障碍设置中开启") {
                accessibility()
            }
        }
        Text("引路护栏能读取页面文字和按钮。只有您主动录制，才会保存示范步骤。两个开关都能随时关闭。", color = Muted, fontSize = 17.sp, lineHeight = 25.sp)
        Text("若有两个小球，可关闭系统里的“智渡引路护栏快捷方式”，保留护栏服务。", color = Ink, fontSize = 17.sp, lineHeight = 25.sp)
        val granted = status.overlay && status.accessibility
        if (granted) {
            if (!running) ElderPrimaryButton("开启悬浮指导") {
                if (context.startOverlay()) finish()
            } else Text("悬浮指导已开启，您可以在首页随时停止。", color = Safe)
            ElderSecondaryButton("设置常用软件大字", Modifier.fillMaxWidth(), onClick = next)
            ElderSecondaryButton("直接进入首页", Modifier.fillMaxWidth(), onClick = finish)
        } else ElderPrimaryButton("先体验智渡", onClick = finish)
    }
}

@Composable fun FamilyGuideScreen(s: ZhiduState, repo:ZhiduRepository, back: () -> Unit, record: () -> Unit) {
    val c = LocalContext.current
    Page("儿女教我的", back) {
        IntroCard("一起学一遍", "录下家人的示范，随时跟着练。")
        ElderPrimaryButton("请儿女录示范",icon=R.drawable.ic_family,onClick=record)
        Heading("我的示范（" + s.demos.size + "）")
        if (s.demos.isEmpty()) ElderCard {
            Heading("还没有保存的示范")
            Text("请家人点上方按钮，选一个软件录下操作。录好后，您就能跟着亮框一步步练习。", color = Muted)
        } else MenuGroup {
            s.demos.forEachIndexed { i, lesson ->
                var confirm by remember(lesson) { mutableStateOf(false) }
                MenuItem(lesson.title, R.drawable.ic_play, lesson.steps.toString()+" 步 · 跟着练习",first=i==0) { c.playLesson(s,i) }
                TextButton(onClick={confirm=true},modifier=Modifier.align(Alignment.End)) { Text("删除教程") }
                if(confirm) AlertDialog(onDismissRequest={confirm=false},title={Text("删除这条教程和对应学习记录？")},
                    text={Text(lesson.title)},confirmButton={TextButton(onClick={confirm=false;repo.deleteLesson(i)}) {Text("删除")} },
                    dismissButton={TextButton(onClick={confirm=false}) {Text("点错了")} })
            }
        }
    }
}
