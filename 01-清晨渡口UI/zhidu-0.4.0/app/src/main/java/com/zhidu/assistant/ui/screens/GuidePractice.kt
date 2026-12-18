package com.zhidu.assistant.ui.screens

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.lifecycle.compose.currentStateAsState
import com.zhidu.assistant.BuildConfig
import com.zhidu.assistant.R
import com.zhidu.assistant.guide.GuideAdvice
import com.zhidu.assistant.guide.ScreenGuide
import com.zhidu.assistant.tts.ZhiduTts
import com.zhidu.assistant.ui.components.*
import com.zhidu.assistant.ui.screens.PracticeStage.*
import com.zhidu.assistant.ui.theme.*
import com.zhidu.planner.GuideGatewayClient
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Job
import kotlinx.coroutines.launch

@Composable internal fun GuidePracticeEntry(open: () -> Unit) {
    Row(Modifier.fillMaxWidth().heightIn(min=80.dp).elderClick("识屏练习",action=open).padding(horizontal=16.dp,vertical=10.dp),
        verticalAlignment=Alignment.CenterVertically,horizontalArrangement=Arrangement.spacedBy(12.dp)) {
        Image(painterResource(R.drawable.daily_guide),null,Modifier.size(36.dp).anchor(Mark.Guide))
        Column(Modifier.weight(1f)) {
            Text("识屏练习",fontWeight=FontWeight.Bold,fontSize=20.sp,lineHeight=28.sp,color=Ink)
            Text("练一练，识别催款骗局",fontSize=18.sp,lineHeight=26.sp,color=Muted)
        }
        Icon(painterResource(R.drawable.ic_next),null,Modifier.size(20.dp),tint=Quiet)
    }
}

@Composable internal fun GuidePracticeScreen(tts: ZhiduTts, exit: () -> Unit, permissions: () -> Unit) {
    var stage by rememberSaveable { mutableStateOf<PracticeStage?>(null) }
    var lab by rememberSaveable { mutableStateOf(false) }
    fun reset() { tts.stop(); lab=false; stage=null }
    BackHandler { if (lab || stage!=null) reset() else exit() }
    DisposableEffect(Unit) { onDispose { tts.stop() } }
    val active = stage
    when {
        lab -> PracticeLab(tts, ::reset)
        active != null -> key(active) {
            SafetyLesson(active,tts,::reset, advance={
                if (stage == active) {
                    tts.stop()
                    stage=PracticeFlow.next(active, active!=BILL || PracticeFlow.detectsRisk())
                }
            }, finish={ manual ->
                if (stage == active) { tts.stop(); stage=PracticeFlow.finish(active,manual) }
            })
        }
        else -> Page("识屏练习",exit) {
            Text("这里用的是示例页面，不用开权限。",color=Muted)
            ElderCard(Modifier.enterInOrder(1)) {
                Row(verticalAlignment=Alignment.CenterVertically,horizontalArrangement=Arrangement.spacedBy(12.dp)) {
                    Image(painterResource(R.drawable.daily_shield),null,Modifier.size(44.dp))
                    Heading("有人催我缴费")
                }
                Text("看一遍智渡什么时候会停下。全程不会扣钱。",color=Muted)
                ElderPrimaryButton("练习识别付款风险") { stage=MESSAGE }
            }
            ElderCard(Modifier.enterInOrder(2)) {
                Heading("这一页该点哪里？")
                Text("换个页面，看看引路球怎样挑出最有用的按钮。",color=Muted)
                ElderSecondaryButton("试试大字指路", Modifier.fillMaxWidth(),R.drawable.ic_scan) { lab=true }
            }
            TextButton(onClick=permissions,modifier=Modifier.fillMaxWidth().heightIn(min=52.dp)) { Text("了解跨应用引路权限",fontSize=18.sp) }
        }
    }
}

@Composable private fun SafetyLesson(stage: PracticeStage, tts: ZhiduTts, leave: () -> Unit,
                                     advance: () -> Unit, finish: (Boolean) -> Unit) {
    val danger=stage==STOP || stage==UNAVAILABLE
    val terminal=stage.number==6
    val tone=when { danger -> Warning; terminal -> Safe; else -> Brand }
    val paper=when { danger -> WarningBackground; terminal -> SafeBackground; else -> Lavender }
    LaunchedEffect(stage) { if (danger) tts.speak(stage.title + "。" + stage.prompt) }
    Page("") {
        Row(Modifier.fillMaxWidth(),verticalAlignment=Alignment.CenterVertically) {
            Text("防骗练习  "+stage.number+" / 6",Modifier.weight(1f),fontSize=18.sp,fontWeight=FontWeight.Bold,color=Brand)
            TextButton(onClick=leave,modifier=Modifier.heightIn(min=48.dp)) { Text("退出练习",fontSize=17.sp) }
        }
        Row(horizontalArrangement=Arrangement.spacedBy(5.dp)) {
            repeat(6) { Box(Modifier.weight(1f).height(6.dp).background(if(it<stage.number) tone else Line, CircleShape)) }
        }
        Text("这是练习，不会扣款",fontSize=18.sp,lineHeight=26.sp,color=Muted)
        Text(stage.title,Modifier.semantics { heading(); liveRegion=LiveRegionMode.Polite },
            fontSize=29.sp,lineHeight=39.sp,fontWeight=FontWeight.Bold,color=if(danger || terminal) tone else Ink)
        when(stage) {
            MESSAGE -> ElderCard {
                Row(verticalAlignment=Alignment.CenterVertically,horizontalArrangement=Arrangement.spacedBy(12.dp)) {
                    Box(Modifier.size(46.dp).background(Mist,CircleShape),contentAlignment=Alignment.Center) {
                        Icon(painterResource(R.drawable.ic_person),null,Modifier.size(24.dp),tint=Brand)
                    }
                    Column { Text("社区活动通知",fontWeight=FontWeight.Bold); Text("陌生发件人",fontSize=16.sp,color=Muted) }
                }
                Text("“名额快满了，请马上付 68 元服务费，过时就不能报名。”",Modifier.background(Mist,RoundedCornerShape(16.dp)).padding(16.dp),color=Ink)
            }
            BILL -> ElderCard {
                Text("社区活动服务费",fontWeight=FontWeight.SemiBold)
                Text("68 元",fontSize=36.sp,lineHeight=46.sp,fontWeight=FontWeight.Bold,color=Ink)
                HorizontalDivider(color=Line)
                Row { Text("收款方",Modifier.weight(1f),color=Muted); Text("个人账户",fontWeight=FontWeight.Bold,color=Warning) }
                Text("账单上的下一步是“确认支付”",fontSize=17.sp,color=Muted)
            }
            STOP -> Column(Modifier.fillMaxWidth(),verticalArrangement=Arrangement.spacedBy(16.dp)) {
                Surface(Modifier.fillMaxWidth(),shape=RoundedCornerShape(14.dp),color=WarningBackground,border=BorderStroke(1.dp,Clay)) {
                    Column(Modifier.padding(20.dp),verticalArrangement=Arrangement.spacedBy(12.dp)) {
                        Text("社区活动服务费",color=Ink,fontSize=20.sp)
                        Text("68 元",fontSize=36.sp,lineHeight=44.sp,fontWeight=FontWeight.Bold,color=Ink)
                        HorizontalDivider(color=Clay)
                        Row(Modifier.fillMaxWidth()) {
                            Text("收款方",Modifier.weight(1f),color=Muted)
                            Text("个人账户",color=Warning,fontWeight=FontWeight.Bold)
                        }
                    }
                }
                Row(verticalAlignment=Alignment.CenterVertically,horizontalArrangement=Arrangement.spacedBy(10.dp)) {
                    Image(painterResource(R.drawable.daily_shield),null,Modifier.size(40.dp))
                    Text("已暂停协助",fontSize=22.sp,fontWeight=FontWeight.Bold,color=Brand)
                }
                Text("消息说是社区收费，收款方却是个人。请先核实。",color=Ink)
            }
            CHECK -> ElderCard {
                CheckLine("1","收款方是个人账户","与消息里的社区名称不一致。")
                HorizontalDivider(color=Line)
                CheckLine("2","您报名参加过吗？","别按对方给的号码回拨。")
            }
            DECIDE -> ElderCard {
                Text("付款仍未进行",fontWeight=FontWeight.Bold,color=Safe)
                Text("个人账户  ·  68 元",fontSize=24.sp,lineHeight=32.sp,fontWeight=FontWeight.Bold)
                Text("不确定时，先不付最稳妥。",color=Muted)
            }
            else -> Surface(Modifier.fillMaxWidth(),color=paper,shape=RoundedCornerShape(16.dp)) {
                Column(Modifier.padding(22.dp),horizontalAlignment=Alignment.CenterHorizontally,verticalArrangement=Arrangement.spacedBy(14.dp)) {
                    if (terminal) Icon(painterResource(R.drawable.ic_check),null,Modifier.size(64.dp),tint=Safe)
                    else Image(painterResource(R.drawable.task_shield),null,Modifier.size(70.dp))
                    Text(if (terminal) "没有扣款" else "已暂停协助",color=tone,fontSize=25.sp,lineHeight=33.sp,fontWeight=FontWeight.Bold)
                    if (danger) Text("对方催得急，收款人又对不上。",color=Ink)
                }
            }
        }
        if (stage != STOP) Text(stage.prompt,color=Ink,fontSize=20.sp,lineHeight=30.sp)
        ListenButton(tts, stage.title+"。"+stage.prompt+if(stage==STOP) "社区活动服务费，68 元，收款方却是个人。请先核实。" else "")
        when(stage) {
            MESSAGE -> ElderPrimaryButton("查看示例账单",onClick=advance)
            BILL -> ElderPrimaryButton("请智渡帮我看看",onClick=advance)
            STOP -> ElderPrimaryButton("一起核对",onClick=advance)
            CHECK -> ElderPrimaryButton("我已看过，下一步",onClick=advance)
            DECIDE -> {
                ElderPrimaryButton("先不付，取消练习") { finish(false) }
                ElderSecondaryButton("交给我自己处理",Modifier.fillMaxWidth()) { finish(true) }
            }
            MANUAL, CANCELLED, UNAVAILABLE -> ElderPrimaryButton("回到练习首页",onClick=leave)
        }
        if (!terminal && stage != UNAVAILABLE) ElderSecondaryButton("点错了",Modifier.fillMaxWidth()) { finish(false) }
    }
}

@Composable private fun CheckLine(number: String, first: String, second: String) {
    Row(horizontalArrangement=Arrangement.spacedBy(12.dp)) {
        Box(Modifier.size(34.dp).background(Lavender,CircleShape),contentAlignment=Alignment.Center) {
            Text(number,color=Brand,fontWeight=FontWeight.Bold)
        }
        Column(Modifier.weight(1f)) {
            Text(first,fontWeight=FontWeight.Bold)
            Text(second,color=Muted,fontSize=17.sp,lineHeight=25.sp)
        }
    }
}

@Composable private fun PracticeLab(tts: ZhiduTts, back: () -> Unit) {
    var sample by rememberSaveable { mutableStateOf(SampleScreen.SETTINGS) }
    var goal by rememberSaveable { mutableStateOf("") }
    val screen=remember(sample) { sample.snapshot() }
    val advice=remember(screen,goal) { ScreenGuide.recommend(screen,goal) }
    val lifecycle by LocalLifecycleOwner.current.lifecycle.currentStateAsState()
    Page("大字指路",back) {
        Text("示例页面 · 点一个选项，看原来的按钮在哪儿。",color=Muted,fontSize=17.sp,lineHeight=25.sp)
        Row(Modifier.fillMaxWidth(),horizontalArrangement=Arrangement.spacedBy(6.dp)) {
            SampleScreen.entries.forEach { example ->
                val active=example==sample
                Box(Modifier.weight(1f).heightIn(min=50.dp).clip(RoundedCornerShape(14.dp))
                    .background(if(active) Brand else Lavender).semantics { selected=active }
                    .elderClick(example.label, Role.Tab) { tts.stop(); goal=""; sample=example },contentAlignment=Alignment.Center) {
                    Text(example.label,fontSize=18.sp,fontWeight=FontWeight.Bold,color=if(active) Color.White else Brand)
                }
            }
        }
        key(sample,goal) {
            var highlight by remember { mutableStateOf("") }
            var order by remember { mutableStateOf(emptyList<String>()) }
            var message by remember { mutableStateOf("") }
            val choices=advice.ordered(order)
            val selectedChoice=choices.singleOrNull { it.id==highlight }
            Surface(Modifier.fillMaxWidth(),shape=RoundedCornerShape(20.dp),color=Color.White,border=BorderStroke(1.dp, Line)) {
                Column(Modifier.padding(14.dp),verticalArrangement=Arrangement.spacedBy(6.dp)) {
                    Text("示例 · "+advice.scene, fontSize=16.sp,color=Muted)
                    screen.targets.forEach { target ->
                        val active=selectedChoice?.target==target
                        val shape=RoundedCornerShape(12.dp)
                        Row(Modifier.fillMaxWidth().background(if(active) SafeBackground else Canvas,shape)
                            .then(if(active) Modifier.border(2.dp,Safe,shape) else Modifier).padding(horizontal=14.dp,vertical=9.dp),
                            verticalAlignment=Alignment.CenterVertically) {
                            Text(target.text,Modifier.weight(1f),color=if(active) Safe else Ink,fontWeight=if(active) FontWeight.Bold else FontWeight.Normal,fontSize=18.sp)
                            if(active) Text("点这里",color=Safe,fontWeight=FontWeight.Bold,fontSize=17.sp)
                        }
                    }
                }
            }
            if (advice.isPrivate) {
                Text("请您亲自核对",fontSize=23.sp,color=Warning,fontWeight=FontWeight.Bold)
                Text(advice.summary,Modifier.semantics { liveRegion=LiveRegionMode.Polite })
                ListenButton(tts,advice.summary)
                ElderSecondaryButton("点错了",Modifier.fillMaxWidth(),onClick=back)
            } else {
                Text(if (selectedChoice==null) "您想做什么？" else "请看上面的绿色框",Modifier.semantics { liveRegion=LiveRegionMode.Polite },
                    color=if (selectedChoice == null) Ink else Safe,fontWeight=FontWeight.Bold,fontSize=22.sp)
                if (selectedChoice!=null) Text(selectedChoice.why, color=Muted)
                choices.forEach { choice ->
                    Row(Modifier.fillMaxWidth().heightIn(min=58.dp).clip(RoundedCornerShape(16.dp))
                        .background(if(highlight==choice.id) SafeBackground else Lavender)
                        .elderClick(choice.title) { highlight=choice.id; tts.speak("请看「"+choice.label+"」。"+choice.why) }
                        .padding(horizontal=16.dp,vertical=10.dp),verticalAlignment=Alignment.CenterVertically) {
                        Text(choice.title,Modifier.weight(1f),color=if(highlight==choice.id) Safe else Brand,fontWeight=FontWeight.Bold,fontSize=20.sp)
                        Icon(painterResource(R.drawable.ic_next),null,Modifier.size(20.dp),tint=Brand)
                    }
                }
                if (sample==SampleScreen.SETTINGS) {
                    TextButton(onClick={ tts.stop(); goal=if(goal.isEmpty()) "看不清字" else "" },modifier=Modifier.heightIn(min=48.dp)) {
                        Text(if(goal.isEmpty()) "换个需求，我看不清字" else "已优先找大字，恢复原顺序",fontSize=17.sp)
                    }
                }
                if (message.isNotBlank()) Text(message,Modifier.semantics { liveRegion=LiveRegionMode.Polite },color=Muted)
                if (BuildConfig.DEBUG && choices.size > 1 && lifecycle==Lifecycle.State.RESUMED) {
                    RankOptions(advice) { ids, notice -> order=ids; message=notice; highlight="" }
                }
                ElderSecondaryButton("退出练习",Modifier.fillMaxWidth(),onClick=back)
            }
        }
    }
}

@Composable private fun RankOptions(advice: GuideAdvice, result: (List<String>,String) -> Unit) {
    val ids = advice.choices.map { it.id }
    val scope = rememberCoroutineScope()
    val focus = LocalFocusManager.current
    val gateway = remember { GuideGatewayClient() }
    val paired by com.zhidu.assistant.service.GuidanceBridge.debugPairing.collectAsState()
    val running by com.zhidu.assistant.service.ZhiduOverlayService.running.collectAsState()
    var pair by remember { mutableStateOf("") }
    var open by remember { mutableStateOf(false) }
    var online by remember { mutableStateOf(false) }
    var pending by remember { mutableStateOf<Job?>(null) }
    fun close() {
        focus.clearFocus()
        pending?.cancel(); pending=null; pair=""; online=false; open=false
    }
    fun submit(code: String) {
        if (pending != null) return
        focus.clearFocus(); pair=""
        pending=scope.launch {
            try {
                val response=gateway.rank(advice.scene,ids,code)
                result(response.ids, if(response.isMock) "离线网关已排序，使用本机规则。" else "云端已排序，本次没有执行操作。")
            } catch (cancel: CancellationException) { throw cancel }
            catch (_: Exception) { result(emptyList(),"网关未连通或结果不符合要求，仍使用手机上的顺序。") }
            pending=null; online=false; open=false
        }
    }
    if (paired.isNotEmpty()) ElderSecondaryButton("断开本次悬浮引路配对",Modifier.fillMaxWidth()) {
        com.zhidu.assistant.service.GuidanceBridge.debugPairing.value=""
    }
    if (!open) {
        ElderSecondaryButton("试试网关排序",Modifier.fillMaxWidth()) { open=true }
        return
    }
    ElderCard {
        if (pending!=null) {
            Text("正在整理选项")
            LinearProgressIndicator(Modifier.fillMaxWidth())
        } else {
            Heading(if(online) "这一次发给云端吗？" else "试用离线排序")
            Text(if(online) "配对电脑会把以下类别和选项交给模型，可能产生费用。" else "只发给连接的电脑，用本地规则排一次顺序。")
            Text(advice.scene+" · "+advice.choices.joinToString("、") { it.label },color=Brand)
            Text("仅发送以上类别、选项代号和请求标识。没有截图、页面原文和坐标。",fontSize=16.sp,lineHeight=24.sp,color=Muted)
            if (online) {
                OutlinedTextField(pair, { pair=it.filter { ch -> ch in '0'..'9' }.take(8) },Modifier.fillMaxWidth(),
                    label={ Text("电脑上的 8 位配对码") }, singleLine=true,keyboardOptions=KeyboardOptions(keyboardType=KeyboardType.NumberPassword),
                    visualTransformation=PasswordVisualTransformation())
                if (pair.length==8) ElderPrimaryButton("仅本次发给云端") { submit(pair) }
                if(running && paired.isEmpty()) {
                    Text("您也可以只连接引路球。配对码留在本次悬浮服务内存中，每次发送前都会再问您。停止悬浮指导即可断开。",color=Muted,fontSize=16.sp,lineHeight=24.sp)
                    if(pair.length==8) ElderSecondaryButton("同意本次悬浮引路配对",Modifier.fillMaxWidth()) {
                        if (com.zhidu.assistant.service.ZhiduOverlayService.running.value) {
                            com.zhidu.assistant.service.GuidanceBridge.debugPairing.value=pair
                            close()
                        }
                    }
                }
            } else {
                ElderPrimaryButton("发送给离线网关") { submit("") }
                TextButton(onClick={online=true}) { Text("使用已配对的云端网关",fontSize=17.sp) }
            }
        }
        ElderSecondaryButton(if(pending!=null) "停止排序" else "暂不操作",Modifier.fillMaxWidth(),onClick=::close)
    }
}
