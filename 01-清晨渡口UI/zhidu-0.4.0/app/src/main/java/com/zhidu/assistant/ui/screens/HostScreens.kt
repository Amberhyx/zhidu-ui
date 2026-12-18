package com.zhidu.assistant.ui.screens

// Content ranking: voice is Home's primary action; direct tasks are secondary; settings are quiet.

import android.content.*
import com.zhidu.assistant.permission.PermissionKind
import com.zhidu.assistant.permission.rememberPermissionPrompt
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.*

import com.zhidu.assistant.R

import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.tween
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.*
import androidx.compose.ui.graphics.*
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.*
import com.zhidu.assistant.data.*
import com.zhidu.assistant.tts.*
import com.zhidu.assistant.ui.components.*
import com.zhidu.assistant.ui.theme.*

internal val ProfileSky=com.zhidu.assistant.ui.theme.Canvas
internal val ProfileBlue=Brand

@Composable fun SettingsScreen(s:ZhiduState,repo:ZhiduRepository,tts:ZhiduTts,navigate:(String)->Unit,back:()->Unit) {
    val days=visitDays()
    val learned=s.skills.sumOf { it.learned }
    val context=LocalContext.current
    val status=permissionStatus(context)
    val permissionsReady=status.accessibility && status.overlay
    Box(Modifier.fillMaxSize().background(ProfileSky),contentAlignment=Alignment.TopCenter) {
        Column(Modifier.widthIn(max=600.dp).fillMaxSize().verticalScroll(rememberScrollState())) {
            Column(Modifier.fillMaxWidth().background(ProfileSky).padding(horizontal=16.dp)) {
                Box(Modifier.size(48.dp).elderClick("返回",action=back),contentAlignment=Alignment.Center) {
                    Icon(painterResource(R.drawable.ic_back),"返回",Modifier.size(21.dp),tint=ProfileBlue)
                }
                Row(Modifier.fillMaxWidth().elderClick("修改常用信息"){navigate("profile")}.padding(bottom=14.dp),verticalAlignment=Alignment.CenterVertically,horizontalArrangement=Arrangement.spacedBy(16.dp)) {
                    Image(painterResource(R.drawable.dubo_face),null,Modifier.size(78.dp))
                    Column(Modifier.weight(1f)) {
                        Row(verticalAlignment=Alignment.CenterVertically) {
                            Text("我的智渡",fontSize=28.sp,lineHeight=38.sp,fontWeight=FontWeight.Bold,color=Ink)
                            Icon(painterResource(R.drawable.ic_next),null,Modifier.padding(start=8.dp).size(16.dp),tint=ProfileBlue)
                        }
                        Text("管理家人和常用地点",fontSize=18.sp,lineHeight=26.sp,color=Muted)
                    }
                }
                Surface(Modifier.fillMaxWidth(),shape=RoundedCornerShape(17.dp),color=Paper,border=BorderStroke(1.dp,Line)) {
                    Row(Modifier.padding(vertical=13.dp),verticalAlignment=Alignment.CenterVertically) {
                        MyStat(s.berries.toString(),"我的蓝莓",R.drawable.ic_sail,Modifier.weight(1f).elderClick("我的蓝莓"){navigate("gift")})
                        Box(Modifier.width(.8.dp).height(62.dp).background(Line))
                        MyStat(learned.toString()+" 步","已学会",R.drawable.ic_book,Modifier.weight(1f).elderClick("已学会"){navigate("skills")})
                        Box(Modifier.width(.8.dp).height(62.dp).background(Line))
                        MyStat(days.toString()+" 天","连续学习",R.drawable.ic_check,Modifier.weight(1f))
                    }
                }
                Spacer(Modifier.height(12.dp))
                Surface(Modifier.fillMaxWidth().elderClick("查看引路权限"){navigate("permissions")},color=Paper,shape=RoundedCornerShape(16.dp),border=BorderStroke(.9.dp,Line)) {
                    Row(Modifier.heightIn(min=52.dp).padding(horizontal=16.dp,vertical=8.dp),verticalAlignment=Alignment.CenterVertically,horizontalArrangement=Arrangement.spacedBy(10.dp)) {
                        Icon(painterResource(R.drawable.ic_guide),null,Modifier.size(24.dp),tint=ProfileBlue)
                        Text("智渡引路",Modifier.weight(1f),fontSize=17.sp,lineHeight=23.sp,fontWeight=FontWeight.SemiBold,color=Ink)
                        Text(if(permissionsReady) "权限已开启" else "去设置",fontSize=15.sp,color=if(permissionsReady) Safe else ProfileBlue,fontWeight=FontWeight.SemiBold)
                    }
                }
                Spacer(Modifier.height(14.dp))
            }
            Column(Modifier.padding(horizontal=16.dp)) {
                MyMenuItem("通知设置",R.drawable.ic_guide,0) { navigate("notify") }
                MyMenuItem("家人教学",R.drawable.ic_family,1) { navigate("family") }
                MyMenuItem("识屏练习",R.drawable.ic_scan,2) { navigate("guide_demo") }
                MyMenuItem("我的技能存折",R.drawable.ic_book,3) { navigate("skills") }
                MyMenuItem("重看欢迎动画",R.drawable.ic_play,4) { navigate("welcomeReplay") }
                MyMenuItem("长辈习惯与常用信息",R.drawable.ic_person) { navigate("profile") }
                MyMenuItem("常用软件大字设置",R.drawable.ic_font) { navigate("batch") }
                MyMenuItem("安全防护与拦截权限",R.drawable.ic_check) { navigate("safety") }
                MyMenuItem("方言与语速",R.drawable.ic_sound) { navigate("voice") }
                Row(Modifier.padding(start=16.dp),verticalAlignment=Alignment.CenterVertically) {
                    Text(s.dialect+" · "+listOf("慢速","中速","快速")[s.speechRate],Modifier.weight(1f),color=Muted,fontSize=16.sp)
                    TextButton(onClick={ tts.speak("您好，我是智渡。慢慢来，我陪您一步一步办。") }) { Text("试听") }
                }
                HorizontalDivider(color=Line)
                Text("字体与防误触",Modifier.padding(vertical=14.dp),fontSize=18.sp,fontWeight=FontWeight.Bold,color=Ink)
                ElderSecondaryButton(if(s.largeFont) "已选特大号字，点此切换" else "已选标准大字，点此切换") { repo.update { it.copy(largeFont=!it.largeFont) } }
                SettingToggle("干皮防误长按",s.drySkinGuard) { value->repo.update { it.copy(drySkinGuard=value) } }
                SettingToggle("屏幕边缘防误触",s.edgeGuard) { value->repo.update { it.copy(edgeGuard=value) } }
                Spacer(Modifier.height(24.dp))
            }
        }
    }
}

@Composable private fun MyStat(value:String,label:String,icon:Int,modifier:Modifier) {
    Column(modifier,horizontalAlignment=Alignment.CenterHorizontally,verticalArrangement=Arrangement.spacedBy(4.dp)) {
        when(icon) {
            R.drawable.ic_sail -> BerryIcon(Modifier.size(21.dp).anchor(Mark.Berry))
            R.drawable.ic_book -> Icon(painterResource(icon),null,Modifier.size(21.dp).anchor(Mark.Book),tint=ProfileBlue)
            else -> Icon(painterResource(icon),null,Modifier.size(21.dp),tint=ProfileBlue)
        }
        RollingLabel(value, Modifier, Ink, 17.sp)
        Text(label,fontSize=14.sp,lineHeight=19.sp,color=Muted)
    }
}

@Composable private fun MyMenuItem(title:String,icon:Int,order:Int=5,action:()->Unit) {
    Row(Modifier.fillMaxWidth().enterInOrder(order).heightIn(min=60.dp).elderClick(title,action=action).padding(horizontal=14.dp,vertical=9.dp),
        verticalAlignment=Alignment.CenterVertically,horizontalArrangement=Arrangement.spacedBy(16.dp)) {
        Icon(painterResource(icon),null,Modifier.size(22.dp),tint=Ink)
        Text(title,Modifier.weight(1f),fontSize=19.sp,lineHeight=28.sp,color=Ink)
    }
}

@Composable private fun ChoiceList(options: List<String>, selected: Int, select: (Int) -> Unit) {
    MenuGroup {
        options.forEachIndexed { i, label ->
            val active = i == selected
            val fill by animateColorAsState(if (active) Lavender else Color.White, tween(220), label = "选项底色")
            Row(Modifier.fillMaxWidth().semantics { this.selected = active }
                .elderClick(label, Role.RadioButton) { select(i) }.background(fill)
                .padding(horizontal = 20.dp, vertical = 14.dp), verticalAlignment = Alignment.CenterVertically) {
                Text(label, Modifier.weight(1f), fontSize = 20.sp, fontWeight = if (active) FontWeight.Bold else FontWeight.Normal, color = if (active) Brand else Ink)
                if (active) Icon(painterResource(R.drawable.ic_check), "已选", tint = Brand)
            }
        }
    }
}

@Composable fun VoiceSettingsScreen(s: ZhiduState, repo: ZhiduRepository, tts: ZhiduTts, back: () -> Unit) {
    val dialects = listOf("普通话", "四川话", "粤语", "东北话", "上海话", "河南话")
    val c=LocalContext.current
    Page("方言与语速", back) {
        val offlineVoice by tts.offlineVoiceAvailable.collectAsState()
        if(offlineVoice == false || !c.hasReader()) ElderCard {
            Heading("本机缺少离线中文语音")
            Text("请在系统朗读设置里安装或启用中文语音包。您仍可用文字办事。",color=Muted)
            ElderSecondaryButton("查看系统朗读设置") { c.safeStart(Intent("com.android.settings.TTS_SETTINGS")) }
        }
        Heading("选择熟悉的乡音")
        ChoiceList(dialects, dialects.indexOf(s.dialect)) { i -> repo.update { it.copy(dialect = dialects[i]) } }
        Text("方言依赖本机语音包。未安装时会提示并使用普通话。", color = Muted)
        Heading("语速")
        ChoiceList(listOf("慢速", "中速", "快速"), s.speechRate) { i -> repo.update { it.copy(speechRate = i) } }
        ListenButton(tts, "您好，我是智渡。慢慢来，一步一步办。")
    }
}
@Composable fun ProfileScreen(s: ZhiduState,repo: ZhiduRepository,back: ()->Unit) {
 var family by androidx.compose.runtime.saveable.rememberSaveable { mutableStateOf("") }; var place by androidx.compose.runtime.saveable.rememberSaveable { mutableStateOf("") }
 fun edit(p: ElderProfile) { repo.update { it.copy(profile=p) } }
 Page("长辈习惯与常用信息",back) {
  ElderCard { Heading("家人称呼"); s.profile.family.forEachIndexed { index,name -> Row(verticalAlignment=Alignment.CenterVertically) { OutlinedTextField(name,{ value -> edit(s.profile.copy(family=s.profile.family.mapIndexed { i,old -> if(i==index) value else old })) },modifier=Modifier.weight(1f),label={Text("家人称呼")}); ElderSecondaryButton("删除") { edit(s.profile.copy(family=s.profile.family.filterIndexed { i,_->i!=index })) } } }; OutlinedTextField(family,{family=it},label={Text("例如：儿子·小明")},modifier=Modifier.fillMaxWidth()); ElderSecondaryButton("添加家人") { if(family.isNotBlank()) { edit(s.profile.copy(family=s.profile.family+family.trim())); family="" } } }
  ElderCard { Heading("常去医院"); OutlinedTextField(s.profile.hospital,{edit(s.profile.copy(hospital=it))},label={Text("医院")},modifier=Modifier.fillMaxWidth()); OutlinedTextField(s.profile.department,{edit(s.profile.copy(department=it))},label={Text("科室")},modifier=Modifier.fillMaxWidth()); OutlinedTextField(s.profile.doctor,{edit(s.profile.copy(doctor=it))},label={Text("医生")},modifier=Modifier.fillMaxWidth()) }
  ElderCard { Heading("常去地点"); OutlinedTextField(s.profile.homeAddress,{ edit(s.profile.copy(homeAddress=it)) },label={Text("家庭地址（选填）")},modifier=Modifier.fillMaxWidth()); s.profile.destinations.forEachIndexed { index,name -> Row(verticalAlignment=Alignment.CenterVertically) { Text(name,Modifier.weight(1f)); ElderSecondaryButton("删除") { edit(s.profile.copy(destinations=s.profile.destinations.filterIndexed { i,_->i!=index })) } } }; OutlinedTextField(place,{place=it},label={Text("地点名称或地址")},modifier=Modifier.fillMaxWidth()); ElderSecondaryButton("添加地点") { if(place.isNotBlank()) { edit(s.profile.copy(destinations=s.profile.destinations+place.trim())); place="" } }; SettingToggle("优先选择特惠快车",s.profile.discountTaxi) {edit(s.profile.copy(discountTaxi=it))}; SettingToggle("提醒我不要开启免密支付",s.profile.forbidPasswordless) {edit(s.profile.copy(forbidPasswordless=it))} }
 }
}
@Composable fun SafetyScreen(s: ZhiduState,repo: ZhiduRepository,status: PermissionStatus,back: ()->Unit) {
 val accessibility = rememberPermissionPrompt(PermissionKind.ACCESSIBILITY, manage = true)
 val overlay = rememberPermissionPrompt(PermissionKind.OVERLAY, manage = true)
 Page("安全防护与拦截权限",back) {
  ElderCard { Heading("安心守护，本地记数"); Text("已拦 ${s.blockedCount} 次",fontSize=28.sp,color=Safe); Text("保护记录只保存累计次数；节点识别与晃动检测均在本机进行。",color=Muted) }
  ElderCard { SettingToggle("假关闭拦截",s.fakeClose) {v->repo.update {it.copy(fakeClose=v)}}; SettingToggle("摇一摇跳转拦截",s.shakeJump) {v->repo.update {it.copy(shakeJump=v)}}; SettingToggle("自动续费强提醒",s.renewal) {v->repo.update {it.copy(renewal=v)}} }
  ElderCard {
   Text("悬浮权限：${if(status.overlay) "已开启" else "未开启"}")
   ElderSecondaryButton("打开悬浮设置", onClick = overlay)
   Text("引路护栏：${if(status.accessibility) "已开启" else "未开启"}")
   ElderSecondaryButton("打开无障碍设置", onClick = accessibility)
   Text("若看到两个小球，关掉系统里的“智渡引路护栏快捷方式”即可。",color=Muted)
  }
 }
}
val elderApps=listOf("微信" to "com.tencent.mm","支付宝" to "com.eg.android.AlipayGphone","高德地图" to "com.autonavi.minimap","美团" to "com.sankuai.meituan","抖音" to "com.ss.android.ugc.aweme")
@Composable fun BatchElderModeScreen(back: ()->Unit,begin: ()->Unit) {
 val c=LocalContext.current
 Page("常用软件大字设置",back) {
  Text("逐个查看软件的长辈模式。由您确认后再打开，不会擅自修改。",color=Muted)
  elderApps.forEach { (name,pkg) -> val installed=runCatching { c.packageManager.getPackageInfo(pkg,0); true }.getOrDefault(false); ElderCard { Heading(name); Text(if(installed) "已安装 · 可以前往开启" else "未安装",color=if(installed) Safe else Muted) } }
  ElderPrimaryButton("逐个检查已安装的软件",onClick=begin)
 }
}
@Composable fun SkillPassbookScreen(s: ZhiduState,repo: ZhiduRepository,back: ()->Unit) {
 Page("我的技能存折",back) {
  ManageFavorites(repo, s)
  val total = s.skills.sumOf { it.learned }
  val time = remember(total) { androidx.compose.animation.core.Animatable(if(total==0) MotionTimeline.REWARD_MS.toFloat() else 0f) }
  LaunchedEffect(total) {
   if(total>0) time.animateTo(MotionTimeline.REWARD_MS.toFloat(),tween(MotionTimeline.REWARD_MS,easing=androidx.compose.animation.core.LinearEasing))
  }
  Surface(color=Lavender,shape=RoundedCornerShape(16.dp)) {
   Column(Modifier.fillMaxWidth().padding(16.dp),horizontalAlignment=Alignment.CenterHorizontally) {
    Heading("每学会一步，都是进步")
    BerryCounter(total,time,Modifier.fillMaxWidth().height(128.dp))
    Text("已经学会 $total 步",fontSize=20.sp)
   }
  }
  s.skills.forEachIndexed { index, skill -> ElderCard(Modifier.enterInOrder(index+1)) {
   val progress by animateFloatAsState((skill.learned.toFloat() / skill.steps.coerceAtLeast(1)).coerceIn(0f,1f), label="学习进度")
   Heading(skill.title); Text("已学会 ${skill.learned} / ${skill.steps} 步"); LinearProgressIndicator(progress={progress},modifier=Modifier.fillMaxWidth(),color=Brand,trackColor=Lavender); ElderSecondaryButton("${if(skill.preference==SkillPreference.SELF) "已选：" else ""}我自己来（少打扰）") {repo.preference(skill.id,SkillPreference.SELF)}; ElderSecondaryButton("${if(skill.preference==SkillPreference.DELEGATE) "已选：" else ""}" + if(skill.id.startsWith("family_")) "加入首页，可选择自动引路" else "放到首页，优先帮我引路") {repo.preference(skill.id,SkillPreference.DELEGATE)} } }
 }
}

