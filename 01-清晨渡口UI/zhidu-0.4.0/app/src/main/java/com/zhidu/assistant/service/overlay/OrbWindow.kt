package com.zhidu.assistant.service.overlay

import android.animation.ValueAnimator
import android.annotation.SuppressLint
import android.content.Context
import android.graphics.PixelFormat
import android.graphics.drawable.GradientDrawable
import android.view.*
import android.widget.*
import com.zhidu.assistant.service.sense.OrbState
import kotlin.math.abs
import com.zhidu.assistant.ui.components.DuboOrb

// The artwork is a 2 × 2 sheet. Only show the shield for a real warning.
internal fun duboBadge(context: Context, warning: Boolean): android.graphics.Bitmap {
 val sheet = android.graphics.BitmapFactory.decodeResource(context.resources, com.zhidu.assistant.R.drawable.dubo_states)
 val side = sheet.width / 2
 val start = if (warning) side else 0
 return android.graphics.Bitmap.createBitmap(sheet, start, start, side, side)
}

@SuppressLint("ClickableViewAccessibility", "RtlHardcoded")
class OrbWindow(private val context: Context, private val interact: () -> Unit, private val open: () -> Unit) {
 private val wm=context.getSystemService(WindowManager::class.java)
 private val d=context.resources.displayMetrics.density
 private fun dp(n: Float)=(n*d).toInt()
 private val metrics get()=context.resources.displayMetrics
 private val root=LinearLayout(context).apply { orientation=LinearLayout.HORIZONTAL; gravity=Gravity.CENTER }
 private val surface=GradientDrawable().apply { setColor(0xFFFFFDF6.toInt()); cornerRadius=dp(20f).toFloat() }
 private val label=TextView(context).apply { textSize=16f; gravity=Gravity.CENTER; setTextColor(0xFF10483F.toInt()); contentDescription="智渡指导悬浮球" }
 private val still=ImageView(context).apply {
  setImageResource(com.zhidu.assistant.R.drawable.dubo_face)
  importantForAccessibility=View.IMPORTANT_FOR_ACCESSIBILITY_NO
 }
 private val orb=DuboOrb(context).apply {
  onFirstFrame={ still.visibility=View.INVISIBLE }
  onFallback={ still.visibility=View.VISIBLE }
 }
 private val handle=FrameLayout(context).apply {
  contentDescription="智渡悬浮指导，点按查看当前页面"
  addView(still,FrameLayout.LayoutParams(dp(68f),dp(68f),Gravity.CENTER))
  addView(orb,FrameLayout.LayoutParams(-1,-1))
  elevation=dp(5f).toFloat()
 }
 private val help=Button(context).apply { text="帮我看看"; setOnClickListener { interact(); open() } }
 private val dismiss=Button(context).apply { text="收起"; setOnClickListener { interact(); render(OrbState.READY) } }
 private val params=WindowManager.LayoutParams(-2,-2,WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,PixelFormat.TRANSLUCENT).apply { gravity=Gravity.TOP or Gravity.LEFT; x=0; y=(metrics.heightPixels*0.44f).toInt() }
 private var mounted=false
 private var state=OrbState.READY
 private var keyboardTop: Int?=null
 private var video=false
 private var applianceAvoid=false
 fun avoidApplianceDrawer(avoid: Boolean) { if(applianceAvoid!=avoid) { applianceAvoid=avoid; if(avoid) params.y=dp(72f); dock(false) } }
 private var animator: ValueAnimator?=null
 private var downX=0f; private var downY=0f; private var originX=0; private var originY=0; private var moved=false
 init {
  root.addView(handle,LinearLayout.LayoutParams(dp(68f),dp(68f)))
  root.addView(label); root.addView(help); root.addView(dismiss)
  val activate=View.OnClickListener { interact(); render(OrbState.READY); dock(false); open() }
  handle.setOnClickListener(activate)
  label.setOnClickListener(activate)
  val drag=View.OnTouchListener { target,event ->
   when(event.actionMasked) {
    MotionEvent.ACTION_DOWN -> { animator?.cancel(); interact(); downX=event.rawX; downY=event.rawY; originX=params.x; originY=params.y; moved=false }
    MotionEvent.ACTION_MOVE -> { if(abs(event.rawX-downX)+abs(event.rawY-downY)>dp(8f)) moved=true; if(moved) { orb.look((event.rawX-downX)/dp(88f)); params.x=originX+(event.rawX-downX).toInt(); params.y=originY+(event.rawY-downY).toInt(); update() } }
    MotionEvent.ACTION_UP -> { orb.look(0f); if(moved) { interact(); dock(false) } else target.performClick() }
    MotionEvent.ACTION_CANCEL -> { orb.look(0f); dock(false) }
   }; true
  }
  handle.setOnTouchListener(drag)
  label.setOnTouchListener(drag)
  render(OrbState.READY)
 }
 fun show(): Boolean { if(mounted) return true; params.flags=params.flags or WindowManager.LayoutParams.FLAG_HARDWARE_ACCELERATED; mounted=runCatching { wm.addView(root,params); true }.getOrDefault(false); return mounted }
 fun setHidden(hidden:Boolean) {
  val visibility=if(hidden) View.GONE else View.VISIBLE
  if(root.visibility!=visibility) { root.visibility=visibility; if(hidden) { orb.look(0f); animator?.cancel() } }
 }
 fun environment(pkg: String, keyboard: Int?) { val next=pkg in setOf("com.ss.android.ugc.aweme","com.smile.gifmaker","com.ss.android.ugc.aweme.lite"); val changed=next!=video || keyboard!=keyboardTop; video=next; keyboardTop=keyboard; if(changed) dock(state==OrbState.EDGE) }
 fun render(next: OrbState) {
  if(state==next && mounted) return
  state=next
  val ask=next==OrbState.ASK
  root.background=if(ask) surface else null
  root.elevation=if(ask) dp(6f).toFloat() else 0f
  handle.visibility=if(ask) View.GONE else View.VISIBLE
  label.visibility=if(ask) View.VISIBLE else View.GONE
  label.text="需要带您\n看这页吗？"
  label.layoutParams=LinearLayout.LayoutParams(dp(92f),dp(56f))
  orb.animatePrompt(next==OrbState.BREATHING, rest=next==OrbState.EDGE)
  help.visibility=if(ask) View.VISIBLE else View.GONE; dismiss.visibility=help.visibility
  help.layoutParams=LinearLayout.LayoutParams(dp(92f),dp(52f)); dismiss.layoutParams=LinearLayout.LayoutParams(dp(72f),dp(52f))
  root.alpha=if(next==OrbState.EDGE) 0.82f else 1f
  dock(next==OrbState.EDGE)
 }
 private fun dock(hidden: Boolean) {
  val width=dp(if(state==OrbState.ASK) 256f else 68f)
  val left=video || params.x+width/2 < metrics.widthPixels/2
  val target=if(left) (if(hidden) -width*0.22f else 0f).toInt() else metrics.widthPixels-width+(if(hidden) width*0.22f else 0f).toInt()
  if(applianceAvoid) params.y=dp(72f)
  else if(video) params.y=(metrics.heightPixels*0.44f).toInt()
  val maxY=minOf((if(applianceAvoid) (metrics.heightPixels*.45f).toInt() else metrics.heightPixels-dp(116f))-dp(68f),(keyboardTop ?: metrics.heightPixels)-dp(16f)-dp(68f)).coerceAtLeast(dp(24f))
  params.y=params.y.coerceIn(dp(24f),maxY)
  animator?.cancel()
  animator=ValueAnimator.ofInt(params.x,target).apply { duration=260; interpolator=android.view.animation.DecelerateInterpolator(); addUpdateListener { params.x=it.animatedValue as Int; update() }; start() }
 }
 private fun update() { if(mounted) runCatching { wm.updateViewLayout(root,params) } }
 fun close() { animator?.cancel(); root.animate().cancel(); if(mounted) runCatching { wm.removeViewImmediate(root) }; mounted=false }
}
