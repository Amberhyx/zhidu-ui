package com.zhidu.assistant

import android.app.Activity
import android.content.Intent
import com.zhidu.assistant.permission.*
import android.os.Bundle
import android.speech.RecognizerIntent
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.activity.compose.BackHandler
import androidx.compose.animation.*
import androidx.compose.animation.core.tween
import androidx.compose.runtime.saveable.rememberSaveableStateHolder
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.*
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.lifecycle.compose.currentStateAsState
import com.zhidu.assistant.data.*
import com.zhidu.assistant.agent.PlanningSheet
import com.zhidu.planner.*
import com.zhidu.assistant.service.*
import com.zhidu.assistant.tts.*
import com.zhidu.assistant.ui.components.*
import com.zhidu.assistant.ui.screens.*
import com.zhidu.assistant.ui.screens.appliance.ApplianceExperience
import com.zhidu.assistant.ui.theme.*

object OverlayHostRequest { val mode=kotlinx.coroutines.flow.MutableStateFlow<String?>(null) }
class MainActivity: ComponentActivity() {
 private lateinit var repository: ZhiduRepository
 override fun onCreate(savedInstanceState: Bundle?) {
  super.onCreate(savedInstanceState)
  repository = ZhiduRepository(applicationContext)
  consumeOverlayIntent(intent)
  setContent { ZhiduApp(repository) }
 }

 override fun onNewIntent(intent: Intent) { super.onNewIntent(intent); consumeOverlayIntent(intent) }
 private fun consumeOverlayIntent(intent: Intent?) {
  intent?.getStringExtra("overlay_mode")?.let {
   intent.removeExtra("overlay_mode")
   if (it !in setOf("voice", "voice_settings", "record_voice", "guide_demo", "permissions", "aid")) return
   OverlayHostRequest.mode.value = it
  }
 }
}
@OptIn(ExperimentalMaterial3Api::class)
@Composable private fun ZhiduApp(repo: ZhiduRepository) {
 val c=LocalContext.current
 val s by repo.state.collectAsState()
 val tts=remember { ZhiduTts(c) }
 SideEffect { tts.rate=s.speechRate; tts.dialect=s.dialect }
 DisposableEffect(Unit) { onDispose { tts.close() } }
 var status by remember { mutableStateOf(permissionStatus(c)) }
 val running by ZhiduOverlayService.running.collectAsState()
 var refreshKey by remember { mutableIntStateOf(0) }
 val owner=LocalLifecycleOwner.current
 DisposableEffect(owner) {
  val observer=LifecycleEventObserver { _,event -> if(event==Lifecycle.Event.ON_RESUME) { status=permissionStatus(c); tts.refreshOfflineVoiceAvailability(); refreshKey++ } else if(event==Lifecycle.Event.ON_STOP) tts.stop() }
  owner.lifecycle.addObserver(observer); onDispose { owner.lifecycle.removeObserver(observer) }
 }
 var route by rememberSaveable { mutableStateOf("main") }
 var tab by rememberSaveable { mutableIntStateOf(0) }
 var backStack by rememberSaveable { mutableStateOf<List<String>>(emptyList()) }
 fun home() { route="main"; tab=0; backStack=emptyList() }
 var sheet by rememberSaveable { mutableStateOf("") }
 var recordingVoice by rememberSaveable { mutableStateOf(false) }
 val planningScope = rememberCoroutineScope()
 val planner = remember { PlannerController(planningScope, GatewayClient()) }
 val planning by planner.state.collectAsState()
 var tripSeed by rememberSaveable { mutableStateOf("") }
 var tripToken by rememberSaveable { mutableIntStateOf(0) }
 fun dismissSheet() {
  if (sheet == "voice") planner.reset()
  if (sheet == "voice" || sheet == "aid") tts.stop()
  sheet = ""
 }
 fun enterVoice() { planner.reset(); sheet = "voice" }
 var taskText by rememberSaveable { mutableStateOf("") }
 var wizardIndex by rememberSaveable { mutableIntStateOf(0) }
 fun returnToRecording() {
  if(GuidanceBridge.recordingRequested.value) {
   GuidanceBridge.annotating.value=false
   (c as? Activity)?.moveTaskToBack(true)
  }
 }
 val speechLauncher=rememberLauncherForActivityResult(ActivityResultContracts.StartActivityForResult()) { result ->
  val annotate=recordingVoice; recordingVoice=false
  if(result.resultCode==Activity.RESULT_OK) {
   val words=result.data?.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS)?.firstOrNull().orEmpty()
   if(annotate && words.isNotBlank() && GuidanceBridge.recordingRequested.value) {
    val safe = GuidePrivacy.annotation(words, s.profile)
    if (safe.isBlank()) c.notifyUser("这句话可能含有私人信息，未记入教程")
    else {
     val steps = GuidanceBridge.recordingSteps.value
     GuidanceBridge.recordingSteps.value = steps.mapIndexed { i, step -> if(i==steps.lastIndex) step.copy(voice=safe) else step }
     c.notifyUser("语音提示已记在刚才那一步")
    }
   } else if(!annotate && sheet=="voice" && words.isNotBlank()) planner.edit(words,InputSource.VOICE)
  }
  if(annotate) returnToRecording()
 }
 fun launchSpeech() {
  runCatching { speechLauncher.launch(Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL,RecognizerIntent.LANGUAGE_MODEL_FREE_FORM).putExtra(RecognizerIntent.EXTRA_LANGUAGE,"zh-CN").putExtra(RecognizerIntent.EXTRA_PROMPT,"例如：明天上午九点去文化馆，记一下再查公交")) }.onFailure { if(recordingVoice) returnToRecording(); recordingVoice=false; c.notifyUser("本机没有可用的系统语音识别服务") }
 }
 val voiceAvailable=remember(refreshKey) { c.supportsVoiceInput() }
 var askSpeech by rememberSaveable { mutableStateOf(false) }
 val notificationSettings = rememberPermissionPrompt(PermissionKind.NOTIFICATIONS, manage=true, tts=tts)
 fun recognize() {
  if (voiceAvailable) askSpeech=true
  else if (recordingVoice) {
   recordingVoice=false
   c.notifyUser("本机没有语音服务，可以继续录制操作")
   returnToRecording()
  }
 }
 fun navigate(value: String) {
  dismissSheet()
  if (value == "notify") notificationSettings()
  else if (value != route) {
   backStack=backStack + route
   route=value
  }
 }
 val call=remember(tts){ VoiceConversation(c,tts) }
 var requestingMic by remember { mutableStateOf(false) }
 val requestMic=rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { allowed ->
  if(requestingMic && route=="main" && tab==0 && sheet.isEmpty() && owner.lifecycle.currentState.isAtLeast(Lifecycle.State.STARTED)) {
   if(allowed)call.start() else call.fail("未获得麦克风权限，请允许使用麦克风或改用打字。")
  }
  requestingMic=false
 }
 fun startCall() {
  if(requestingMic || route!="main" || tab!=0 || sheet.isNotEmpty())return
  if(c.checkSelfPermission(android.Manifest.permission.RECORD_AUDIO)==android.content.pm.PackageManager.PERMISSION_GRANTED)call.start()
  else {
   requestingMic=true
   requestMic.launch(android.Manifest.permission.RECORD_AUDIO)
  }
 }
 DisposableEffect(owner,call) {
  val observer=LifecycleEventObserver { _,event ->
   if(event==Lifecycle.Event.ON_STOP){requestingMic=false;call.end()}
  }
  owner.lifecycle.addObserver(observer)
  onDispose {owner.lifecycle.removeObserver(observer);call.end()}
 }
 LaunchedEffect(route,tab,sheet) {
  if(route!="main" || tab!=0 || sheet.isNotEmpty()){requestingMic=false;call.end()}
 }
 val hostMode by OverlayHostRequest.mode.collectAsState()
 LaunchedEffect(hostMode) {
  if(hostMode!=null){requestingMic=false;call.end()}
  when(val mode=hostMode) {
   "voice" -> { enterVoice(); recognize() }
   "voice_settings" -> navigate("voice")
   "guide_demo", "permissions" -> navigate(requireNotNull(mode))
   "aid" -> { dismissSheet(); sheet="aid" }
   "record_voice" -> if(GuidanceBridge.annotating.value && !recordingVoice) { recordingVoice=true; recognize() }
  }
  OverlayHostRequest.mode.value=null
 }
 fun goBack() {
  when {
   sheet.isNotEmpty() -> dismissSheet()
   route=="welcomeTwo" -> route="welcome"
   route=="welcomeReplayTwo" -> route="welcomeReplay"
   route=="welcomeReplay" -> { route="settings"; backStack=listOf("main") }
   route=="welcome" -> route="permissions"
   route=="notify" && !s.onboardingSeen -> route="permissions"
   route=="main" -> tab=0
   else -> {
    route=backStack.lastOrNull() ?: "main"
    backStack=backStack.dropLast(1)
   }
  }
 }
 fun startTrip(place: String = "") {
  tripSeed = place
  tripToken++
  navigate("taxi")
 }
 fun task(value: String) { if(value=="出门打车") startTrip() else {taskText=value; sheet="task"} }
 fun choose(id: String, title: String, original: String) {
  when (id) {
   "taxi" -> startTrip(IntentRouter.destination(original, s.profile).ifBlank { LocalPlanner.parse(original).destination.orEmpty() })
   "hospital", "pension" -> { dismissSheet(); task(title) }
   "appliance" -> { dismissSheet(); home(); tab=1 }
   "family" -> navigate("family")
   "aid" -> { dismissSheet(); sheet="aid" }
   else -> if(id.startsWith("lesson/")) {
    if(c.playLesson(s,id.substringAfter('/').toInt())) dismissSheet()
   } else navigate(id)
  }
 }
 val installedApps=remember(refreshKey) { elderApps.filter { c.packageManager.getLaunchIntentForPackage(it.second)!=null } }
 fun finishOnboarding() {
  if (!s.onboardingSeen) repo.update {it.copy(onboardingSeen=true)}
  home()
 }
 ZhiduTheme(s.largeFont,s.drySkinGuard) {
  if (route.startsWith("welcome")) PreferHighRefreshRate()
  BackHandler(route!="main" || sheet.isNotEmpty() || tab!=0) { goBack() }
  BackHandler(call.active) { call.end() }
  val window = (c as? Activity)?.window
  SideEffect {
   window?.statusBarColor = when {
    route.startsWith("welcome") -> OpeningPaper
    route == "notify" -> Canvas
    route == "settings" -> ProfileSky
    route == "chooseApp" -> androidx.compose.ui.graphics.Color.White
    route == "gift" -> androidx.compose.ui.graphics.Color(0xFFEEE9DB)
    else -> Canvas
   }.toArgb()
  }
  val pages = rememberSaveableStateHolder()
  CompositionLocalProvider(LocalEdgeGuard provides s.edgeGuard, LocalPermissionTts provides tts) {
   Scaffold(containerColor = Canvas, bottomBar = {
    if ((route == "main" && tab != 1 && !call.active) || route == "settings") {
     MainTabBar(if(route=="settings") 4 else tab) { index ->
      when(index) {
       4 -> if(route!="settings") navigate("settings")
       3 -> navigate("skills")
       else -> { home(); tab=index }
      }
     }
    }
   }) { padding ->
    // CameraX owns the system bars. Dispose it immediately when leaving the scanner.
    if (route == "main" && tab == 1) {
     ApplianceExperience(repo, tts) { tab = 0 }
    } else {
     val page = if (route != "main") route else if(tab==0) "talk" else "home"
     SharedPages(page, Modifier.fillMaxSize().padding(padding)) {
     AnimatedContent(page, modifier = Modifier.fillMaxSize(), transitionSpec = {
      fadeIn(tween(220)) togetherWith fadeOut(tween(145))
     }, label = "切换页面") { destination ->
      PageAnchors(destination) {
      pages.SaveableStateProvider(destination) {
       when (destination) {
        "welcome", "welcomeReplay", "welcomeTwo", "welcomeReplayTwo" -> {
         val replay = destination.startsWith("welcomeReplay")
         val second = destination.endsWith("Two")
         fun leaveWelcome(target: String) {
          if (route != destination) return
          if (replay) { route = "settings"; backStack=listOf("main") } else route = target
         }
         WelcomeScene(page=if (second) 1 else 0,replay=replay,close={leaveWelcome("permissions")},next={
          if (second) leaveWelcome("notify") else if (route == destination) route = destination + "Two"
         })
        }
        "notify" -> NotifyIntro { goBack() }
        "gift" -> GiftPage(s.berries,::goBack) { navigate("skills") }
        "permissions" -> PermissionOnboardingScreen(status, ::finishOnboarding) { finishOnboarding(); navigate("batch") }
        "fraud_practice" -> GuidePracticeScreen(tts, exit = {
            if (route == destination) {
                pages.removeState(destination)
                goBack()
            }
        }, direct = true) { navigate("permissions") }
        "guide_demo" -> GuidePracticeScreen(tts, ::goBack) { navigate("permissions") }
        "settings" -> SettingsScreen(s, repo, tts, ::navigate, ::home)
        "taxi" -> key(tripToken) { TripScreen(s.profile, ::goBack, initialDestination = tripSeed) { navigate("profile") } }
        "profile" -> ProfileScreen(s, repo,::goBack)
        "voice" -> VoiceSettingsScreen(s, repo, tts,::goBack)
        "safety" -> SafetyScreen(s, repo, status,::goBack)
        "batch" -> key(refreshKey) { BatchElderModeScreen(::goBack) { if(installedApps.isEmpty()) c.notifyUser("本机没有安装列表中的软件") else { wizardIndex = 0; sheet = "wizard" } } }
        "skills" -> SkillPassbookScreen(s, repo,::goBack)
        "family" -> FamilyGuideScreen(s,repo,::goBack) { navigate("chooseApp") }
        "chooseApp" -> AppPicker(installedApps,::goBack) { pkg -> if(c.launchLesson(pkg,record=true)) goBack() }
        "talk" -> TalkScreen(call,::startCall,{call.end();enterVoice()}) { label ->
         call.end()
         when(label) {
          "医院挂号" -> task("去医院挂号")
          "出门叫车" -> task("出门打车")
          "查养老金" -> task("查社保养老金")
          "防骗练习" -> navigate("fraud_practice")
          "检查手机" -> sheet="aid"
          else -> tab=2
         }
        }
        else -> HomeScreen(s, repo, status, running, tts, ::navigate, ::task, ::enterVoice) { sheet = "aid" }
       }
      }
      }
     }
     }
    }
   }
  }
  if(sheet.isNotEmpty()) ModalBottomSheet(onDismissRequest=::dismissSheet,containerColor=Canvas,
      shape=RoundedCornerShape(topStart=32.dp,topEnd=32.dp),scrimColor=Ink.copy(alpha=.33f),
      sheetState=rememberModalBottomSheetState(skipPartiallyExpanded=true)) {
   val sheetScroll = rememberScrollState()
   LaunchedEffect(sheet, planning.phase, planning.session?.current) { sheetScroll.scrollTo(0) }
   Column(Modifier.fillMaxWidth().imePadding().verticalScroll(sheetScroll).padding(24.dp),verticalArrangement=Arrangement.spacedBy(16.dp)) {
    when(sheet) {
     "voice" -> PlanningSheet(planner, planning, s, tts, voiceAvailable, ::recognize, ::choose)
     "task" -> {
      val skill=s.skills.firstOrNull { it.title==taskText && it.id in listOf("hospital","pension") }
      Heading(taskText)
      if(skill==null) Text("这项任务需要重新录制教程。")
      else if(skill.id=="hospital" && s.profile.hospital.isBlank()) {
       Text("请先填写要去的医院全名，可选填科室和医生。")
       ElderPrimaryButton("填写常去医院") { navigate("profile") }
      } else {
       if(skill.id=="hospital") Text(parseIntent(taskText,s.profile).first)
       Text(if(skill.id=="hospital") "将打开微信，请在医院官方服务内办理。" else "将打开支付宝，请在当地社保服务里查询。",color=Muted)
       Text("智渡按步骤提示，可识别的按钮会亮起。身份验证、提交和付款由您亲自完成。",color=Muted)
       ElderPrimaryButton("确认，打开软件为我引路") {
        if (c.packageManager.getLaunchIntentForPackage(planFor(skill.id,s.profile).pkg) != null &&
            (!status.overlay || !status.accessibility)) navigate("permissions")
        else if(c.launchTask(skill,s.profile)) sheet=""
       }
      }
     }
     "aid" -> PhoneAidSheet(::dismissSheet)
     "wizard" -> {
      val entry=installedApps.getOrNull(wizardIndex)
      if(entry==null) Text("暂无可检查的软件") else {
       val (name,pkg)=entry
       Heading("第 "+(wizardIndex+1)+" / "+installedApps.size+" 个 · "+name)
       Text("请在软件的设置中查找长辈模式、关怀模式或字体大小。调整完后返回智渡。",color=Muted)
       ElderSecondaryButton("打开$name") {c.launchPackage(pkg)}
       val last=wizardIndex==installedApps.lastIndex
       ElderPrimaryButton(if(last) "我已检查，结束" else "已查看，继续下一个") {
        if(!last) wizardIndex++ else {repo.update {it.copy(elderModeSeen=true)};sheet=""}
       }
      }
     }
    }
    ElderSecondaryButton(if (sheet == "task") "点错了" else "收起", Modifier.fillMaxWidth(), onClick = ::dismissSheet)
    Spacer(Modifier.height(24.dp))
   }
  }
  // Attach the explanation above the planner sheet, including launches from a floating window.
  val voicePrompt = rememberPermissionPrompt(PermissionKind.VOICE, tts=tts) { allowed ->
   if (allowed && (sheet == "voice" || recordingVoice)) launchSpeech()
   else if (recordingVoice) { recordingVoice=false; returnToRecording() }
  }
  val hostLifecycle by owner.lifecycle.currentStateAsState()
  LaunchedEffect(askSpeech,hostLifecycle) {
   if (askSpeech && hostLifecycle==Lifecycle.State.RESUMED) {
    withFrameNanos { }
    askSpeech=false
    if (recordingVoice || sheet=="voice") voicePrompt()
   }
  }
 }
}
