package com.zhidu.assistant.ui.screens

import androidx.compose.animation.*
import androidx.compose.animation.core.*
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.draw.*
import androidx.compose.ui.graphics.*
import androidx.compose.ui.res.*
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.*
import com.zhidu.assistant.R
import com.zhidu.assistant.ui.components.*
import com.zhidu.assistant.ui.theme.*

import androidx.compose.foundation.selection.selectableGroup
import com.zhidu.assistant.permission.PermissionKind
import com.zhidu.assistant.permission.rememberPermissionPrompt
import com.zhidu.assistant.tts.ZhiduTts
import com.zhidu.assistant.data.*

@Composable internal fun NotifyIntro(finish:()->Unit) {
    val requestNotifications = rememberPermissionPrompt(PermissionKind.NOTIFICATIONS) { finish() }
    Page("") {
        TextButton(onClick=finish,modifier=Modifier.align(Alignment.End)) { Text("跳过",fontSize=20.sp) }
        Box(Modifier.fillMaxWidth().height(194.dp),contentAlignment=Alignment.Center) {
            repeat(3){i->Box(Modifier.offset(y=(-52+i*22).dp).fillMaxWidth(.68f+i*.095f).height(70.dp).background(if(i==0) Color(0xFFEEE9DB) else Lavender,RoundedCornerShape(21.dp)))}
            Row(Modifier.offset(y=19.dp).fillMaxWidth().shadow(6.dp,RoundedCornerShape(22.dp)).background(Color.White).padding(14.dp),horizontalArrangement=Arrangement.spacedBy(12.dp),verticalAlignment=Alignment.CenterVertically){
                Box(Modifier.size(48.dp).background(Lavender,RoundedCornerShape(15.dp)),contentAlignment=Alignment.Center) { Icon(painterResource(R.drawable.ic_guide),null,Modifier.size(26.dp),tint=Brand) }
                Text("智渡正在为您引路",Modifier.weight(1f),fontSize=19.sp,fontWeight=FontWeight.Bold,color=Ink)
            }
        }
        Heading("开启通知")
        Text("允许通知后，在手机顶部向下滑，就能看到智渡的引路状态，也能随时停止引路。")
        Text("现在跳过也可以，以后在「我的」里开启。",color=Muted)
        ElderPrimaryButton("允许通知",icon=R.drawable.ic_guide,onClick=requestNotifications)
        ElderSecondaryButton("暂不操作", Modifier.fillMaxWidth(), onClick=finish)
    }
}

@Composable internal fun TodayHeader(state: ZhiduState, tts: ZhiduTts, voiceAvailable: Boolean,
    navigate: (String)->Unit, voice: ()->Unit, search: ()->Unit) {
    val speaking by tts.speaking.collectAsState()
    val label = if(voiceAvailable) "说说想办的事" else "点这里打字办事"
    val reading = if (speaking) "停止" else "朗读"
    Column(Modifier.fillMaxWidth()) {
        Row(Modifier.fillMaxWidth().padding(horizontal=20.dp),verticalAlignment=Alignment.CenterVertically) {
            Row(Modifier.heightIn(min=52.dp).elderClick("个人资料"){ navigate("settings") },
                verticalAlignment=Alignment.CenterVertically,horizontalArrangement=Arrangement.spacedBy(7.dp)) {
                Image(painterResource(R.drawable.ferry_mark),null,Modifier.size(30.dp))
                Text("智渡",color=Brand,fontWeight=FontWeight.Bold,fontSize=23.sp)
            }
            Spacer(Modifier.weight(1f))
            Row(Modifier.sizeIn(minWidth=48.dp,minHeight=48.dp).elderClick("查看蓝莓"){navigate("gift")},
                verticalAlignment=Alignment.CenterVertically,horizontalArrangement=Arrangement.Center) {
                BerryIcon(Modifier.size(21.dp).anchor(Mark.Berry).semantics { contentDescription="蓝莓" })
                RollingLabel(if(state.berries>999) "999+" else state.berries.toString(),Modifier.padding(start=4.dp),Brand,18.sp)
            }
            Spacer(Modifier.width(14.dp))
            Row(Modifier.heightIn(min=48.dp).elderClick(reading) {
                if(speaking) tts.stop() else tts.speak("您好，我是智渡。您可以看病挂号、叫车、查养老金、练习识别付款风险，也可以检查手机的网络和声音。")
            },verticalAlignment=Alignment.CenterVertically,horizontalArrangement=Arrangement.spacedBy(5.dp)) {
                Icon(painterResource(R.drawable.ic_sound),null,Modifier.size(24.dp),tint=Brand)
                Text(reading,fontSize=18.sp,color=Brand,fontWeight=FontWeight.SemiBold)
            }
        }
        Box(Modifier.fillMaxWidth()) {
            Image(painterResource(R.drawable.dawn_ferry),null,Modifier.fillMaxWidth().height(90.dp).align(Alignment.BottomCenter),
                contentScale=androidx.compose.ui.layout.ContentScale.FillBounds)
            BoxWithConstraints(Modifier.fillMaxWidth().padding(start=20.dp,end=10.dp,top=6.dp,bottom=63.dp)) {
                val scale=androidx.compose.ui.platform.LocalDensity.current.fontScale
                val compact=maxWidth < (329*scale).dp
                val tight=maxWidth < (264*scale).dp
                Row(Modifier.fillMaxWidth(),verticalAlignment=Alignment.CenterVertically) {
                    Column(Modifier.weight(1f),verticalArrangement=Arrangement.spacedBy(5.dp)) {
                        Text(if(speaking) "正在为您朗读" else "您好，我是智渡",color=Brand,fontSize=20.sp,lineHeight=29.sp)
                        Text(if(tight) "想办什么？" else if(compact) "想办什么事？" else "今天想办什么？",
                            modifier=Modifier.semantics { heading() },fontSize=if(compact) 28.sp else 31.sp,lineHeight=41.sp,
                            color=Ink,fontWeight=FontWeight.Bold)
                    }
                    LiveCompanion(speaking,Modifier.size(if(tight) 74.dp else if(compact) 90.dp else 112.dp))
                }
            }
        }
        BoxWithConstraints(Modifier.fillMaxWidth().padding(horizontal=20.dp)) {
            val fontScale = androidx.compose.ui.platform.LocalDensity.current.fontScale
            val icon = if(voiceAvailable) R.drawable.ic_mic else R.drawable.ic_type_dawn
            val invoke = if(voiceAvailable) voice else search
            if (maxWidth < (316 * fontScale).dp || !voiceAvailable) {
                Column(verticalArrangement=Arrangement.spacedBy(8.dp)) {
                    RadioKey(label,icon,Modifier.fillMaxWidth(),invoke)
                    ElderSecondaryButton("搜索",Modifier.fillMaxWidth(),R.drawable.ic_search,search)
                }
            } else {
                Row(Modifier.fillMaxWidth(),horizontalArrangement=Arrangement.spacedBy(12.dp)) {
                    RadioKey(label,icon,Modifier.weight(1f),invoke)
                    ElderSecondaryButton("搜索",Modifier.heightIn(min=66.dp),R.drawable.ic_search,search)
                }
            }
        }
    }
}

@Composable private fun LiveCompanion(speaking: Boolean, modifier: Modifier) {
    var ready by remember { mutableStateOf(false) }
    Box(modifier, contentAlignment = Alignment.Center) {
        if (!ready) Image(painterResource(R.drawable.dubo_face),null,Modifier.fillMaxSize())
        androidx.compose.ui.viewinterop.AndroidView(
            modifier = Modifier.fillMaxSize(),
            factory = { context -> DuboOrb(context).apply {
                onFirstFrame = { ready = true }
                onFallback = { ready = false }
            } },
            update = { it.animatePrompt(speaking) }
        )
    }
}

@Composable internal fun CompanionMark(modifier: Modifier = Modifier) {
    val frame = RoundedCornerShape(18)
    Image(painterResource(R.drawable.dubo), null,
        modifier.clip(frame).background(Paper).border(2.dp, Paper, frame),
        contentScale = androidx.compose.ui.layout.ContentScale.Crop)
}

@Composable internal fun RowScope.TodayTask(label:String, image:Int, action:()->Unit) {
    val width = androidx.compose.ui.platform.LocalConfiguration.current.screenWidthDp
    val scale = androidx.compose.ui.platform.LocalDensity.current.fontScale
    val small = width < 370 * scale
    if ((width - 56) / 2 < 38 + 76 * scale) {
        Column(Modifier.weight(1f).heightIn(min=84.dp).elderClick(label,action=action).padding(vertical=8.dp),
            horizontalAlignment=Alignment.CenterHorizontally,verticalArrangement=Arrangement.spacedBy(4.dp)) {
            Image(painterResource(image),null,Modifier.size(34.dp))
            Text(label,fontSize=19.sp,lineHeight=27.sp,color=Ink,fontWeight=FontWeight.SemiBold)
        }
        return
    }
    Row(Modifier.weight(1f).heightIn(min=70.dp).elderClick(label,action=action),
        verticalAlignment=Alignment.CenterVertically,horizontalArrangement=Arrangement.spacedBy(if(small) 6.dp else 10.dp)) {
        Image(painterResource(image),null,Modifier.size(if(small) 32.dp else 42.dp))
        Text(label,Modifier.weight(1f),fontSize=if(small) 19.sp else 21.sp,lineHeight=29.sp,color=Ink,fontWeight=FontWeight.SemiBold)
    }
}

@Composable internal fun LearningProgress(s:ZhiduState,open:()->Unit) {
    val done=s.skills.sumOf { it.learned }
    val total=s.skills.sumOf { it.steps }
    val progress by animateFloatAsState((done.toFloat()/total.coerceAtLeast(1)).coerceIn(0f,1f),label="学习进度")
    Surface(Modifier.fillMaxWidth().elderClick("查看学习进度",action=open),shape=RoundedCornerShape(14.dp),color=Lavender,shadowElevation=1.dp) {
        Row(Modifier.padding(horizontal=17.dp,vertical=13.dp),verticalAlignment=Alignment.CenterVertically,horizontalArrangement=Arrangement.spacedBy(16.dp)) {
            CircularProgressIndicator(progress={progress},modifier=Modifier.size(26.dp),strokeWidth=3.dp,color=Brand,trackColor=Color(0xFFBDCEC1))
            Column(Modifier.weight(1f)) {
                Text("我的学习进度",fontSize=19.sp,lineHeight=27.sp,fontWeight=FontWeight.Bold,color=Brand)
                Text("已学 $done 步，共 $total 步",fontSize=15.sp,lineHeight=22.sp,color=Ink)
            }
            Icon(painterResource(R.drawable.ic_next),null,Modifier.size(19.dp),tint=Brand)
        }
    }
}

@Composable fun MainTabBar(selected:Int, select:(Int)->Unit) {
    val labels=listOf("办事","家电","技能","我的")
    val routes=listOf(0,1,3,4)
    val icons=listOf(R.drawable.ic_home,R.drawable.ic_scan,R.drawable.ic_book,R.drawable.ic_person)
    Column(Modifier.fillMaxWidth().background(Paper).navigationBarsPadding()) {
        HorizontalDivider(color=Line)
        Row(Modifier.fillMaxWidth().selectableGroup().padding(horizontal=6.dp)) {
            labels.forEachIndexed { i,label ->
                val active=routes[i]==selected
                val tint by animateColorAsState(if(active) Brand else Muted,tween(210),label="导航颜色")
                Column(Modifier.weight(1f).semantics { this.selected=active }.elderClick(label,Role.Tab){select(routes[i])}.padding(vertical=6.dp),horizontalAlignment=Alignment.CenterHorizontally) {
                    Box(Modifier.size(32.dp,3.dp).background(if(active) Clay else Color.Transparent,CircleShape))
                    Spacer(Modifier.height(4.dp))
                    Icon(painterResource(icons[i]),null,Modifier.size(23.dp),tint=tint)
                    Text(label,fontSize=18.sp,lineHeight=25.sp,fontWeight=if(active) FontWeight.Bold else FontWeight.Medium,color=tint)
                }
            }
        }
    }
}
