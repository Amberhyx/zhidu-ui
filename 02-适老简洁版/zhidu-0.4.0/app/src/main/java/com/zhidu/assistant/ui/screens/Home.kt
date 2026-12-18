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

@Composable internal fun TodayHeader(tts: ZhiduTts, guideLabel: String) {
    val speaking by tts.speaking.collectAsState()
    val label=if(speaking) "停止朗读" else "朗读"
    Row(Modifier.fillMaxWidth(),verticalAlignment=Alignment.CenterVertically,horizontalArrangement=Arrangement.spacedBy(8.dp)) {
        LiveCompanion(speaking,Modifier.size(68.dp))
        Text("智渡",Modifier.weight(1f),fontSize=25.sp,lineHeight=34.sp,color=Brand,fontWeight=FontWeight.Bold)
        Row(Modifier.heightIn(min=60.dp).elderClick(label) {
            if(speaking) tts.stop() else tts.speak("您要办什么？医院挂号、出门叫车、查养老金、防骗练习、检查手机、${guideLabel}。")
        }.border(1.dp,Brand,RoundedCornerShape(14.dp)).padding(horizontal=14.dp),
            verticalAlignment=Alignment.CenterVertically,horizontalArrangement=Arrangement.spacedBy(6.dp)) {
            Icon(painterResource(R.drawable.ic_sound),null,Modifier.size(24.dp),tint=Brand)
            Text(label,color=Brand,fontSize=19.sp,lineHeight=27.sp,fontWeight=FontWeight.Bold)
        }
    }
    Text("您要办什么？",Modifier.semantics { heading() },fontSize=31.sp,lineHeight=42.sp,color=Ink,fontWeight=FontWeight.Bold)
}

@Composable internal fun InputActions(voiceAvailable:Boolean,voice:()->Unit,search:()->Unit) {
    BoxWithConstraints(Modifier.fillMaxWidth()) {
        val compactInput=maxWidth < (320 * androidx.compose.ui.platform.LocalDensity.current.fontScale).dp
        if(!voiceAvailable) {
            ElderPrimaryButton("打字办事",icon=R.drawable.ic_type_dawn,onClick=search)
        } else if(compactInput) {
            Row(Modifier.fillMaxWidth(),horizontalArrangement=Arrangement.spacedBy(10.dp)) {
                RadioKey("说话",R.drawable.ic_mic,Modifier.weight(1f).heightIn(min=66.dp),voice)
                ElderSecondaryButton("打字",Modifier.weight(1f).heightIn(min=66.dp),R.drawable.ic_type_dawn,search)
            }
        } else {
            Row(horizontalArrangement=Arrangement.spacedBy(12.dp)) {
                RadioKey("说话办事",R.drawable.ic_mic,Modifier.weight(1f).heightIn(min=70.dp),voice)
                ElderSecondaryButton("打字办事",Modifier.weight(1f).heightIn(min=70.dp),R.drawable.ic_type_dawn,search)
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

@Composable internal fun RowScope.TodayTask(label:String,image:Int,action:()->Unit) {
    val small=androidx.compose.ui.platform.LocalConfiguration.current.screenHeightDp < 750
    val shape=RoundedCornerShape(16.dp)
    Column(Modifier.weight(1f).heightIn(min=if(small) 100.dp else 128.dp)
        .elderClick(label,action=action).background(Paper,shape).border(1.5.dp,Color(0xFF9FAE9B),shape)
        .padding(vertical=if(small) 7.dp else 12.dp,horizontal=2.dp),
        horizontalAlignment=Alignment.CenterHorizontally,verticalArrangement=Arrangement.spacedBy(6.dp,Alignment.CenterVertically)) {
        Image(painterResource(image),null,Modifier.size(if(small) 44.dp else 52.dp))
        Text(label,fontSize=23.sp,lineHeight=31.sp,color=Ink,fontWeight=FontWeight.SemiBold,
            textAlign=androidx.compose.ui.text.style.TextAlign.Center)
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
