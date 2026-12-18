package com.zhidu.assistant.ui.components

import androidx.compose.animation.core.*
import androidx.compose.foundation.*
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.*
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.*
import com.zhidu.assistant.ui.theme.*
import com.zhidu.assistant.tts.ZhiduTts
import com.zhidu.assistant.R

@Composable fun Modifier.elderClick(label: String, roleType: Role = Role.Button, action: () -> Unit): Modifier {
    val haptic = LocalHapticFeedback.current
    val guard = LocalDryGuard.current
    val latest by rememberUpdatedState(action)
    var pressed by remember { mutableStateOf(false) }
    val scale by animateFloatAsState(if (pressed) .968f else 1f, tween(if (pressed) 90 else 210, easing = LinearOutSlowInEasing), label = "按下反馈")
    fun activate() { haptic.performHapticFeedback(HapticFeedbackType.TextHandleMove); latest() }
    return graphicsLayer { scaleX = scale; scaleY = scale }
        .semantics(mergeDescendants = true) {
            role = roleType
            onClick(label) { activate(); true }
        }.pointerInput(guard) {
            detectTapGestures(
                onPress = { pressed = true; try { tryAwaitRelease() } finally { pressed = false } },
                onLongPress = { if (!guard) activate() }, onTap = { activate() }
            )
        }
}

@Composable fun ElderCard(modifier: Modifier = Modifier, content: @Composable ColumnScope.() -> Unit) {
    Surface(modifier.fillMaxWidth(), shape = RoundedCornerShape(16.dp), color = Paper, border = BorderStroke(1.dp, Line)) {
        Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp), content = content)
    }
}

@Composable fun ElderPrimaryButton(text: String, modifier: Modifier = Modifier, icon: Int? = null, onClick: () -> Unit) {
    Row(modifier.fillMaxWidth().heightIn(min = 66.dp).elderClick(text, action = onClick)
        .clip(RoundedCornerShape(14.dp)).background(Brand).padding(horizontal = 18.dp, vertical = 14.dp),
        horizontalArrangement = Arrangement.spacedBy(10.dp, Alignment.CenterHorizontally), verticalAlignment = Alignment.CenterVertically) {
        if (icon != null) Icon(painterResource(icon), null, Modifier.size(28.dp), tint = Color.White)
        Text(text, color = Color.White, fontSize = 20.sp, lineHeight = 28.sp, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center)
    }
}

@Composable fun ElderSecondaryButton(text: String, modifier: Modifier = Modifier, icon: Int? = null, onClick: () -> Unit) {
    Row(modifier.heightIn(min = 56.dp).elderClick(text, action = onClick).clip(RoundedCornerShape(16.dp))
        .background(Lavender).padding(horizontal = 14.dp, vertical = 10.dp),
        horizontalArrangement = Arrangement.spacedBy(6.dp, Alignment.CenterHorizontally), verticalAlignment = Alignment.CenterVertically) {
        if (icon != null) Icon(painterResource(icon), null, Modifier.size(21.dp), tint = Brand)
        Text(text, color = Brand, fontSize = 18.sp, lineHeight = 26.sp, fontWeight = FontWeight.SemiBold, textAlign = TextAlign.Center)
    }
}

@Composable fun ListenButton(tts: ZhiduTts, text: String) {
    val speaking by tts.speaking.collectAsState()
    RadioKey(if (speaking) "停止朗读" else "读给我听", R.drawable.ic_sound) {
        if (speaking) tts.stop() else tts.speak(text)
    }
}
@Composable fun RadioKey(label: String, icon: Int, modifier: Modifier = Modifier, action: () -> Unit) {
    val shape = RoundedCornerShape(16.dp)
    Row(modifier.heightIn(min = 66.dp).elderClick(label, action = action)
        .background(KeyEdge, shape).padding(bottom = 2.dp)
        .background(Brand, shape).border(1.dp, Paper.copy(alpha = .55f), shape)
        .padding(horizontal = 16.dp, vertical = 12.dp),
        horizontalArrangement = Arrangement.spacedBy(10.dp, Alignment.CenterHorizontally),
        verticalAlignment = Alignment.CenterVertically) {
        Icon(painterResource(icon), null, Modifier.size(26.dp), tint = Color.White)
        Text(label, color = Color.White, fontSize = 21.sp, lineHeight = 30.sp,
            fontWeight = FontWeight.Bold, textAlign = TextAlign.Center)
    }
}

@Composable fun Heading(text: String) {
    Text(text, Modifier.semantics { heading() }, fontSize = 24.sp, lineHeight = 32.sp, fontWeight = FontWeight.Bold, color = Ink)
}
@Composable fun SettingToggle(label: String, checked: Boolean, change: (Boolean) -> Unit) {
    Row(Modifier.fillMaxWidth().heightIn(min = 56.dp).semantics { stateDescription = if (checked) "已开启" else "已关闭" }
        .elderClick(label, Role.Switch) { change(!checked) }, verticalAlignment = Alignment.CenterVertically) {
        Text(label, Modifier.weight(1f), fontSize = 20.sp)
        Switch(checked = checked, onCheckedChange = null, modifier = Modifier.sizeIn(minWidth = 48.dp, minHeight = 48.dp))
    }
}
