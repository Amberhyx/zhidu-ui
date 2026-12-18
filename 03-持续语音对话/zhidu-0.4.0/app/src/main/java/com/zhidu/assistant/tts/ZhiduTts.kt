package com.zhidu.assistant.tts

import android.content.Context
import android.media.MediaPlayer
import androidx.annotation.RawRes
import com.zhidu.assistant.data.hasReader
import android.os.Handler
import android.os.Looper
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import android.speech.tts.Voice
import android.widget.Toast
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import java.util.Locale

private const val START_TIMEOUT_MS = 4_000L
private const val MISSING_VOICE = "暂时不能朗读，请先看文字。请检查手机是否装有离线中文语音包。"
private const val NO_RESPONSE = "朗读服务没有响应，请先看文字，稍后可以重试。"
private const val PLAYBACK_FAILED = "暂时不能朗读，请先看文字，稍后可以重试。"

private fun Voice.isInstalledOffline() = !isNetworkConnectionRequired &&
    TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED !in features.orEmpty()

/** Derived from the project's zhidu-next/voice/Reader. Only installed offline voices are eligible. */
internal fun localVoice(voices: Set<Voice>, wanted: Locale): Voice? {
    val installed = voices.filter { it.isInstalledOffline() }
    return installed.firstOrNull { it.locale == wanted }
        ?: installed.firstOrNull { it.locale == Locale.SIMPLIFIED_CHINESE }
        ?: installed.firstOrNull { it.locale.language in setOf("zh", "cmn") }
}

class ZhiduTts(context: Context) {
    private data class Request(val text: String, val inline: Boolean, @RawRes val recording: Int = 0, val finished: ((Boolean)->Unit)? = null)
    private val app = context.applicationContext
    private val main = Handler(Looper.getMainLooper())
    private val mutable = MutableStateFlow(false)
    val speaking = mutable.asStateFlow()
    private val failure = MutableStateFlow<String?>(null)
    val problem = failure.asStateFlow()
    // A registered engine may expose only network voices or a language pack awaiting download.
    private val installed = MutableStateFlow<Boolean?>(null)
    val offlineVoiceAvailable = installed.asStateFlow()
    private var ready: Boolean? = null
    private var pending: Request? = null
    private var closed = false
    private var sequence = 0L
    private var currentId: String? = null
    private var current: Request? = null
    private var player: MediaPlayer? = null
    private val startupTimeout = Runnable {
        if (!closed && ready == null) {
            ready = false
            installed.value = false
            val item = pending
            pending = null
            if (item != null) unavailable(item, NO_RESPONSE)
        }
    }
    // Some vendor engines accept speak() but never deliver onStart or onDone.
    private val utteranceTimeout = Runnable {
        val item = current ?: return@Runnable
        val started = mutable.value
        stop()
        // Once any speech has started, avoid repeating a whole recording unexpectedly.
        if (started) reportProblem(item, NO_RESPONSE) else unavailable(item, NO_RESPONSE)
    }
    var rate = 1
    var dialect = "普通话"
    private var engine: TextToSpeech? = runCatching {
        TextToSpeech(app) { status -> main.post { initialized(status) } }
    }.getOrNull()

    init {
        if (engine == null) {
            ready = false
            installed.value = false
        } else main.postDelayed(startupTimeout, START_TIMEOUT_MS)
        engine?.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
            override fun onStart(id: String?) { main.post {
                if (id != null && id == currentId) {
                    mutable.value = true
                    main.removeCallbacks(utteranceTimeout)
                    val length = current?.text?.length ?: 0
                    main.postDelayed(utteranceTimeout, (15_000L + length * 600L).coerceAtLeast(30_000L))
                }
            } }
            override fun onDone(id: String?) = complete(id, false)
            @Deprecated("Android callback") override fun onError(id: String?) = complete(id, true)
            override fun onError(id: String?, errorCode: Int) = complete(id, true)
            override fun onStop(id: String?, interrupted: Boolean) = complete(id, false)
        })
    }

    private fun initialized(status: Int) {
        if (closed) return
        main.removeCallbacks(startupTimeout)
        ready = status == TextToSpeech.SUCCESS
        refreshOfflineVoiceAvailability()
        pending?.let { read(it) }
    }

    fun refreshOfflineVoiceAvailability() {
        if (closed || ready == null) return
        installed.value = ready == true && runCatching {
            localVoice(engine?.voices.orEmpty(), preferredLocale()) != null
        }.getOrDefault(false)
    }

    private fun complete(id: String?, failed: Boolean) {
        main.post {
            // A delayed callback from an earlier dialog cannot stop a new utterance.
            if (!closed && id != null && id == currentId) {
                main.removeCallbacks(utteranceTimeout)
                currentId = null
                mutable.value = false
                val item = current
                current = null
                if (failed && item != null) unavailable(item, PLAYBACK_FAILED)
                else item?.finished?.invoke(true)
            }
        }
    }

    private fun playRecording(item: Request): Boolean {
        if (item.recording == 0 || closed) return false
        val clip = runCatching { MediaPlayer.create(app, item.recording) }.getOrNull() ?: return false
        player = clip
        return runCatching {
            clip.setOnCompletionListener {
                if (player === it) stop()
            }
            clip.setOnErrorListener { failed, _, _ ->
                if (player === failed) {
                    stop()
                    reportProblem(item, PLAYBACK_FAILED)
                }
                true
            }
            clip.start()
            mutable.value = true
            true
        }.getOrElse { stop(); false }
    }

    private fun reportProblem(item: Request, message: String) {
        if (item.finished != null) { item.finished.invoke(false); return }
        if (item.inline) failure.value = message else Toast.makeText(app, message, Toast.LENGTH_LONG).show()
    }

    private fun unavailable(item: Request, message: String = MISSING_VOICE) {
        main.removeCallbacks(utteranceTimeout)
        mutable.value = false
        currentId = null
        current = null
        if (!playRecording(item)) reportProblem(item, message)
    }

    internal fun speakTurn(text:String, finished:(Boolean)->Unit) = read(Request(text, true, finished=finished))
    fun speak(text: String) = read(Request(text, false, fallbackRecording(text)))
    fun readExplanation(text: String, @RawRes recording: Int = fallbackRecording(text)) = read(Request(text, true, recording))

    private fun preferredLocale() = when (dialect) {
        "粤语" -> Locale.forLanguageTag("yue-HK")
        "四川话" -> Locale.forLanguageTag("zh-CN-x-sichuan")
        "东北话" -> Locale.forLanguageTag("zh-CN-x-dongbei")
        "上海话" -> Locale.forLanguageTag("wuu-CN")
        "河南话" -> Locale.forLanguageTag("zh-CN-x-henan")
        else -> Locale.SIMPLIFIED_CHINESE
    }

    private fun read(item: Request) {
        if (closed || item.text.isBlank()) return
        stop()
        if (ready == null && item.recording != 0 && !runCatching { app.hasReader() }.getOrDefault(false)) {
            return unavailable(item)
        }
        if (ready == null) {
            pending = item
            return
        }
        val e = engine
        if (e == null || ready != true) return unavailable(item)
        val locale = preferredLocale()
        val voice = runCatching { localVoice(e.voices.orEmpty(), locale) }.getOrNull()
        installed.value = voice != null
        if (voice == null) return unavailable(item)
        runCatching {
            check(e.setVoice(voice) == TextToSpeech.SUCCESS)
            // A few engines return success but silently substitute another voice.
            // A null result has no extra information beyond the checked voice and setVoice result.
            e.voice?.let { active ->
                if (!active.isInstalledOffline() || active.name != voice.name || active.locale != voice.locale) {
                    installed.value = false
                    return unavailable(item)
                }
            }
            if (!item.inline && dialect != "普通话" && voice.locale != locale) {
                Toast.makeText(app, "本机没有此方言语音包，先用普通话播报", Toast.LENGTH_LONG).show()
            }
            e.setSpeechRate(listOf(0.7f, 0.9f, 1.1f)[rate.coerceIn(0, 2)])
            val id = "zhidu_read_" + ++sequence
            currentId = id
            current = item
            check(e.speak(item.text, TextToSpeech.QUEUE_FLUSH, null, id) == TextToSpeech.SUCCESS)
            main.postDelayed(utteranceTimeout, START_TIMEOUT_MS)
        }.onFailure { unavailable(item, PLAYBACK_FAILED) }
    }

    fun stop() {
        main.removeCallbacks(utteranceTimeout)
        pending = null
        currentId = null
        current = null
        val clip = player
        player = null
        runCatching { clip?.release() }
        mutable.value = false
        failure.value = null
        if (ready == true) runCatching { engine?.stop() }
    }

    fun close() {
        closed = true
        main.removeCallbacks(startupTimeout)
        stop()
        runCatching { engine?.shutdown() }
        engine = null
    }
}
