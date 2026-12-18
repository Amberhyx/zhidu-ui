package com.zhidu.assistant

import android.Manifest
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import androidx.compose.runtime.*
import com.zhidu.assistant.tts.ZhiduTts

internal data class SpokenReply(val text:String, val target:String?=null)

internal class LocalConversation {
    private var last:SpokenReply?=null
    private var topic:String?=null
    fun answer(input:String):SpokenReply? {
        val w=input.filterNot { it.isWhitespace() || it in "，。！？,.?!" }
        fun has(vararg words:String)=words.any { w.contains(it) }
        fun task(name:String,text:String):SpokenReply {
            topic=name
            return SpokenReply(text,name)
        }
        val reply=when {
            w in listOf("结束对话","挂断","再见","不聊了") -> return null
            has("再说一遍","没听清","重复一下") && last!=null -> requireNotNull(last)
            has("几点","时间","星期几","几号") -> SpokenReply(java.text.SimpleDateFormat("M月d日 E HH:mm",java.util.Locale.CHINA).format(java.util.Date()))
            has("挂号","看医生","去医院看病") -> task("医院挂号","您想挂哪家医院的号？")
            has("叫车","打车","出租车") -> task("出门叫车","您想坐车去哪里？")
            has("养老金","社保","退休金") -> task("查养老金","点下方的查养老金，我陪您在支付宝里找。")
            has("防骗","被骗","诈骗") -> task("防骗练习","我们可以用一条模拟消息练习识别骗局。")
            has("检查手机","没网","手机没声音","音量","连不上") -> task("检查手机","是听不见声音，还是连不上网？")
            has("教我操作","引路","看屏幕") -> task("教我操作","可以在办事页开启手机操作指导。")
            has("你好","您好","谢谢","你是谁","能做什么") -> SpokenReply("我是渡伯。我能陪您学用手机，您可以说我要挂号，或帮我叫车。")
            has("算了","不用了","换一个") -> { topic=null; SpokenReply("好，您还想聊什么？") }
            topic=="医院挂号" -> SpokenReply("点下方的医院挂号，核对医院全名后再选科室。",topic)
            topic=="出门叫车" -> SpokenReply("点下方的出门叫车，填好目的地，确认上车地点。",topic)
            topic=="检查手机" -> SpokenReply(if(has("声音","听不")) "点检查手机，再看媒体音量。" else "点检查手机，看看网络有没有连上。",topic)
            else -> SpokenReply("这件事我还不会。您可以问我几点了，也可以说检查手机。")
        }
        last=reply
        return reply
    }
}

internal enum class VoicePhase(val title:String) {
    OFF(""), WAIT("准备听您说…"), LISTEN("我在听，您请说"), TALK("渡伯在说话"),
    PAUSE("已暂停收音"), ERROR("语音已停止")
}

// Only one recognizer or utterance owns the microphone turn. Late callbacks lose their generation.
internal class VoiceConversation(private val context:Context,private val tts:ZhiduTts) {
    private val handler=Handler(Looper.getMainLooper())
    private var generation=0L
    private var recognizer:SpeechRecognizer?=null
    private var dialog=LocalConversation()
    private var shortFailures=0
    var phase by mutableStateOf(VoicePhase.OFF)
        private set
    val active get()=phase!=VoicePhase.OFF
    val lines=mutableStateListOf<Pair<Boolean,String>>()
    var partial by mutableStateOf("")
        private set
    var target by mutableStateOf<String?>(null)
        private set
    private fun clearTurn() {
        generation++
        handler.removeCallbacksAndMessages(null)
        val old=recognizer
        recognizer=null
        runCatching { old?.cancel() }
        runCatching { old?.destroy() }
        tts.stop()
        partial=""
    }
    fun end() {
        if(!active)return
        clearTurn()
        phase=VoicePhase.OFF
        lines.clear()
        dialog=LocalConversation()
        target=null
    }
    fun fail(message:String) {
        clearTurn()
        phase=VoicePhase.ERROR
        partial=message
    }
    fun toggle() {
        when(phase) {
            VoicePhase.PAUSE,VoicePhase.TALK -> start()
            VoicePhase.WAIT,VoicePhase.LISTEN -> {clearTurn();phase=VoicePhase.PAUSE}
            else -> Unit
        }
    }
    fun start() {
        shortFailures=0
        listen()
    }
    private fun retry(delay:Long) {
        clearTurn()
        phase=VoicePhase.WAIT
        handler.postDelayed({listen()},delay)
    }
    private fun respond(words:String) {
        clearTurn()
        shortFailures=0
        val reply=dialog.answer(words) ?: return end()
        if(lines.size>=20){lines.removeAt(0);lines.removeAt(0)}
        lines.add(true to words)
        lines.add(false to reply.text)
        target=reply.target
        phase=VoicePhase.TALK
        val id=generation
        tts.speakTurn(reply.text) { spoken ->
            if(id==generation) {
                retry(if(spoken) 320L else 1600L)
                if(!spoken)partial="暂无本地中文语音，请看文字。"
            }
        }
    }
    private fun listen() {
        clearTurn()
        if(context.checkSelfPermission(Manifest.permission.RECORD_AUDIO)!=PackageManager.PERMISSION_GRANTED)
            return fail("请允许智渡使用麦克风，或改用打字。")
        if(!SpeechRecognizer.isRecognitionAvailable(context))
            return fail("手机没有可用的语音服务，请改用打字。")
        phase=VoicePhase.WAIT
        val id=generation
        var readyAt=0L
        fun silent() {
            if(id!=generation)return
            shortFailures=if(readyAt==0L || android.os.SystemClock.elapsedRealtime()-readyAt<900)shortFailures+1 else 0
            if(shortFailures>=3)fail("语音服务没有响应，请稍后重试。") else retry(500)
        }
        try {
            val service=SpeechRecognizer.createSpeechRecognizer(context)
            recognizer=service
            service.setRecognitionListener(object:RecognitionListener {
                override fun onReadyForSpeech(params:Bundle?) {
                    if(id!=generation)return
                    readyAt=android.os.SystemClock.elapsedRealtime()
                    phase=VoicePhase.LISTEN
                }
                override fun onResults(results:Bundle?) {
                    if(id!=generation)return
                    val words=results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull()?.trim().orEmpty()
                    if(words.isBlank())silent() else respond(words)
                }
                override fun onPartialResults(results:Bundle?) {
                    if(id==generation)partial=results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull().orEmpty()
                }
                override fun onError(error:Int) {
                    if(id!=generation)return
                    when(error) {
                        SpeechRecognizer.ERROR_NO_MATCH,SpeechRecognizer.ERROR_SPEECH_TIMEOUT -> silent()
                        SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS -> fail("请允许智渡使用麦克风。")
                        SpeechRecognizer.ERROR_NETWORK,SpeechRecognizer.ERROR_NETWORK_TIMEOUT -> fail("请检查网络，再试一次。")
                        else -> fail("语音服务暂时不可用，您可以重试或打字。")
                    }
                }
                override fun onEndOfSpeech(){if(id==generation)phase=VoicePhase.WAIT}
                override fun onBeginningOfSpeech()=Unit
                override fun onBufferReceived(buffer:ByteArray?)=Unit
                override fun onEvent(eventType:Int,params:Bundle?)=Unit
                override fun onRmsChanged(rmsdB:Float)=Unit
            })
            handler.postDelayed({if(id==generation)fail("语音服务没有响应，请重试。")},65000)
            service.startListening(Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
                .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL,RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                .putExtra(RecognizerIntent.EXTRA_LANGUAGE,"zh-CN")
                .putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS,true))
        } catch (_:RuntimeException) {if(id==generation)fail("无法启动麦克风，请重试或打字。")}
    }
}
