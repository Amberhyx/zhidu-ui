package com.zhidu.assistant.ui.screens

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.*
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.*
import com.zhidu.assistant.R
import com.zhidu.assistant.VoiceConversation
import com.zhidu.assistant.VoicePhase
import com.zhidu.assistant.ui.components.*
import com.zhidu.assistant.ui.theme.*

@Composable internal fun TalkScreen(call:VoiceConversation, start:()->Unit, type:()->Unit, open:(String)->Unit) {
    val shape=RoundedCornerShape(30.dp)
    val frame=Modifier.fillMaxWidth().clip(shape).background(Brush.verticalGradient(listOf(Paper,Color(0xFFD5E9DA))))
        .border(1.dp,Color(0xFF96B29E),shape)
    BoxWithConstraints(Modifier.fillMaxSize().padding(horizontal=16.dp,vertical=10.dp),contentAlignment=Alignment.TopCenter) {
        val height=maxHeight
        val faceSize=minOf(maxWidth*.58f,height*.33f,244.dp)
        if(!call.active) {
            Column(Modifier.widthIn(max=560.dp).fillMaxSize().verticalScroll(rememberScrollState())) {
                Row(Modifier.fillMaxWidth().heightIn(min=64.dp),verticalAlignment=Alignment.CenterVertically) {
                    Icon(painterResource(R.drawable.ic_sail),null,Modifier.size(34.dp),tint=Brand)
                    Text("智渡",Modifier.weight(1f).padding(start=8.dp),fontSize=26.sp,fontWeight=FontWeight.Bold,color=Brand)
                    Row(Modifier.heightIn(min=56.dp).elderClick("打字",action=type).padding(horizontal=8.dp),
                        verticalAlignment=Alignment.CenterVertically,horizontalArrangement=Arrangement.spacedBy(8.dp)) {
                        Icon(painterResource(R.drawable.ic_type_dawn),null,Modifier.size(26.dp),tint=Brand)
                        Text("打字",fontSize=20.sp,color=Brand)
                    }
                }
                Column(frame.heightIn(min=(height-70.dp).coerceAtLeast(340.dp)).elderClick("点一下说话，开始持续对话",action=start)
                    .padding(horizontal=14.dp,vertical=16.dp),
                    verticalArrangement=Arrangement.SpaceEvenly,horizontalAlignment=Alignment.CenterHorizontally) {
                    Column(horizontalAlignment=Alignment.CenterHorizontally) {
                        Text("您好，我是渡伯",fontSize=28.sp,lineHeight=40.sp,fontWeight=FontWeight.Bold,color=KeyEdge)
                        Text("今天想聊点什么？",fontSize=20.sp,lineHeight=30.sp,color=Brand)
                    }
                    Box(Modifier.fillMaxWidth().height(faceSize+34.dp),contentAlignment=Alignment.Center) {
                        androidx.compose.foundation.Canvas(Modifier.fillMaxSize()) {
                            val w=size.width
                            val h=size.height
                            drawCircle(Color(0xFFF6BC72),w*.066f,Offset(w*.855f,h*.46f))
                            for(i in 0..1) {
                                val path=Path().apply {
                                    moveTo(-45f,h*(.49f+i*.16f))
                                    cubicTo(.25f*w,h*.66f,w*.43f,h*1.28f,w+45f,h*(.44f+i*.22f))
                                    lineTo(w+45f,h*.99f);lineTo(-45f,h*.99f);close()
                                }
                                drawPath(path,if(i==0)Color(0xFFCADDCA) else Color(0xFFA5C7B2))
                            }
                            drawOval(Paper,Offset(w*.29f,h*.89f),Size(.42f*w,.08f*h),
                                style=androidx.compose.ui.graphics.drawscope.Stroke(2.dp.toPx()))
                        }
                        Image(painterResource(R.drawable.dubo_face),null,Modifier.size(faceSize))
                    }
                    Row(Modifier.fillMaxWidth().heightIn(min=76.dp).background(Color(0xFF226149),RoundedCornerShape(48.dp)),
                        horizontalArrangement=Arrangement.spacedBy(10.dp,Alignment.CenterHorizontally),verticalAlignment=Alignment.CenterVertically) {
                        Icon(painterResource(R.drawable.ic_mic),null,Modifier.size(32.dp),tint=Color.White)
                        Text("点一下说话",fontSize=26.sp,lineHeight=36.sp,fontWeight=FontWeight.Bold,color=Color.White)
                    }
                    Text("点一次就能一直聊\n语音识别可能联网，请勿说密码",Modifier.padding(top=10.dp),
                        textAlign=TextAlign.Center,color=Brand,fontSize=16.sp,lineHeight=24.sp)
                }
            }
        } else {
            val scroll=rememberScrollState()
            val phase=call.phase
            LaunchedEffect(call.lines.size,call.lines.lastOrNull(),call.partial,scroll.maxValue){scroll.scrollTo(scroll.maxValue)}
            Column(Modifier.widthIn(max=560.dp).fillMaxSize(),verticalArrangement=Arrangement.spacedBy(10.dp)) {
                Text("和渡伯说话",fontWeight=FontWeight.Bold,color=Brand,fontSize=22.sp)
                Column(frame.weight(1f).padding(12.dp),horizontalAlignment=Alignment.CenterHorizontally,
                    verticalArrangement=Arrangement.spacedBy(8.dp)) {
                    if(height>510.dp)LiveCompanion(phase==VoicePhase.TALK,Modifier.size(minOf(112.dp,height*.15f)))
                    Text(phase.title,Modifier.semantics { liveRegion=LiveRegionMode.Polite },fontSize=24.sp,lineHeight=32.sp,color=Brand,fontWeight=FontWeight.Bold)
                    Column(Modifier.fillMaxWidth().weight(1f).verticalScroll(scroll),verticalArrangement=Arrangement.spacedBy(10.dp)) {
                        call.lines.forEach { (me,line) ->
                            Text(line,Modifier.align(if(me) Alignment.End else Alignment.Start)
                                .background(if(me) Brand else Paper,RoundedCornerShape(16.dp)).padding(12.dp),
                                fontSize=21.sp,lineHeight=31.sp,color=if(me) Color.White else Ink)
                        }
                        if(call.partial.isNotBlank())Text(call.partial,color=Ink)
                        if(phase==VoicePhase.ERROR)ElderSecondaryButton("改用打字",onClick=type)
                        else call.target?.let { label -> ElderSecondaryButton(label) { open(label) } }
                    }
                }
                Row(Modifier.fillMaxWidth(),horizontalArrangement=Arrangement.spacedBy(10.dp)) {
                    val label=when(phase) {
                        VoicePhase.PAUSE -> "继续"
                        VoicePhase.TALK -> "打断"
                        VoicePhase.ERROR -> "重试语音"
                        else -> "暂停"
                    }
                    ElderSecondaryButton(label,Modifier.weight(1f).heightIn(min=72.dp)) {
                        if(phase==VoicePhase.ERROR)start() else call.toggle()
                    }
                    Box(Modifier.weight(1f).heightIn(min=72.dp).background(Warning,RoundedCornerShape(16.dp))
                        .elderClick("结束对话",action=call::end),contentAlignment=Alignment.Center) {
                        Text("结束对话",color=Color.White,fontSize=20.sp,fontWeight=FontWeight.Bold)
                    }
                }
            }
        }
    }
}
