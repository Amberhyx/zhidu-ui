const a=phone
a.innerHTML=status+'<section tabindex="-1"></section><footer></footer>'
let p='',state={net:true,vol:false,touch:false,report:''},fromSwitchList=false
const page=a.querySelector('section')
let session,floating,reading=null
const sizeTierNames={18:'标准',20:'偏大',22:'大字',24:'特大',26:'超大'}
function tapFeedback(){if(pref.haptic)navigator.vibrate?.(15)}
function stop(){
 if(reading){reading.classList.remove('reading');reading=null;window.speechSynthesis?.cancel()}
}
function toast(msg){
 a.querySelector('.toast')?.remove()
 let tip=document.createElement('div');tip.className='toast';tip.role='status';tip.textContent=msg;a.append(tip);setTimeout(()=>tip.remove(),2500)
}
const speech=window.speechSynthesis
speech?.getVoices()
function readPage(b,text,silent=false){
 const same=reading===b;stop();if(same)return
 const voice=speech?.getVoices().find(v=>v.localService&&/^(zh|cmn)/i.test(v.lang))
 if(!voice){if(!silent)toast('设备没有可用的本地中文语音，请看文字。');return}
 const m=new SpeechSynthesisUtterance(text)
 m.voice=voice;m.lang='zh-CN';m.rate=[.68,.93,1.13][pref.rate]
 reading=b;b.classList.add('reading')
 m.onend=()=>{if(reading===b)stop()}
 m.onerror=()=>{if(reading===b){stop();if(!silent)toast('朗读暂时不可用，请看文字。')}}
 speech.speak(m)
}
function syncSize(){
 const out=page.querySelector('output')
 if(!out||out.classList.contains('rollNum'))return
 roll(out,pref.size+' 号')
 const tier=page.querySelector('.sizeTier')
 if(tier)tier.textContent='当前字号：'+(sizeTierNames[pref.size]||'自定义')
 page.querySelector('[data-to=minus]').disabled=pref.size<=18
 page.querySelector('[data-to=plus]').disabled=pref.size>=26
}
function show(dest,focus=false){
 stop()
 const prev=p
 const captured=[...a.querySelectorAll('[data-icon],.bubble,.turtle,nav button')].map(el=>[el.dataset.icon!==undefined?'[data-icon="'+el.dataset.icon+'"]':el.closest('nav')?'nav [data-to="'+el.dataset.to+'"]':el.matches('.bubble')?'.turtle':'.bubble',el.getBoundingClientRect()])
 floating?.close();floating=null;session?.dispose();session=null
 a.querySelector('.toast')?.remove()
 p=dest;a.dataset.screen=p
 const idx=tasks.findIndex(x=>x[2]===p)
 let body=view(p,state)
 if(idx>=0&&p!=='p1')body=body.replace(/<h1>([^<]+)<\/h1>/,(_,name)=>serviceHead(idx,name))
 if(p==='p1')body=body.replace('<b>防骗练习','<b class="spread">'+iconFor(3)+'防骗练习')
 if(idx>=0||/^p\d$/.test(p))body=body.replaceAll('data-to="home"','data-to="tasks"').replaceAll('返回首页','返回办事').replaceAll('回到对话首页','回到办事')
 if(['安全设置','大字指路','我的蓝莓'].includes(p))body=body.replace('data-to="home"','data-to="我的"')
 page.innerHTML='<div class="page">'+body+'</div>';page.scrollTop=0
 a.querySelector('footer').innerHTML=['home','我的','tasks'].includes(p)?nav(p):''
 if(p==='call'){session=conversation(page,{onBotMessage:(el,text)=>{if(pref.autoRead)readPage(el,text,true)}});floating=addCompanion(a,page,session)}
 syncSize()
 if(p==='我的蓝莓'){
  const berryOut=page.querySelector('.rollNum')
  if(berryOut){
   roll(berryOut,'00 颗')
   setTimeout(()=>roll(berryOut,berryOut.dataset.rollTarget||'12 颗'),100)
  }
 }
 if(p==='aid'||/^p\d$/.test(p)){
  page.querySelectorAll('.statusline,.ticket,.notice,.divider').forEach(el=>el.setAttribute('data-enter',''))
 }
 if(prev&&prev!==p){
  for(const [sel,rect] of captured){
   const el=a.querySelector(sel)
   if(!el)continue
   if(sel==='.bubble'){
    const r={...rect.toJSON(),x:rect.x+rect.width*.27,y:rect.y+rect.height*.10,width:rect.width*.42,height:rect.height*.42}
    travel(r,el,510)
   }else if(sel==='.turtle'){travel(rect,el,430)}
   else if(!sel.startsWith('nav'))travel(rect,el,360)
  }
  if(p!=='home'&&p!=='call'&&!page.querySelector('[data-icon]'))animate(page.firstChild,[{opacity:.4,transform:'translateY(8px)'},{opacity:1,transform:'none'}],195)
 }
 if(!fromSwitchList&&prev!=='')stagger(page)
 fromSwitchList=false
 if(focus)page.focus({preventScroll:true})
 if(p==='search')page.querySelector('input').focus()
}
a.addEventListener('click',ev=>{
 const b=ev.target.closest('button')
 if(!b)return
 let go=b.dataset.to
 if(!go)return
 tapFeedback()
 if(go==='read'||go==='message'||go==='sample'){
  const text=go==='message'?b.innerText:go==='sample'?'您好，我是渡伯。您听这个速度合适吗？':p==='aid'?'现在能听清声音吗？':page.innerText.replaceAll('\n','。')
  return readPage(b,text)
 }
 stop()
 if(go==='minimize'||go==='restore')return floating.minimize(go==='minimize')
 if(go==='bubbleToggle')return floating.toggle()
 if(go==='toggleMic')return session?.toggle()
 if(go==='orb')return inspectOrb()
 if(go==='reply')return b.dataset.q==='replay'?session?.replay():session?.ask(b.dataset.q,b.dataset.a)
 if(go==='pickDay'){
  const dates=b.closest('.dates')
  dates?.querySelectorAll('button.picked').forEach(el=>el.classList.remove('picked'))
  b.classList.add('picked')
  const note=a.querySelector('.calNote')
  if(note){
   const d=b.dataset.day
   note.textContent=d==='18'?'12月18日（今天）：暂无提醒，点渡伯可随时继续对话。':`12月${d}日：暂无日程提醒（示例日历）。`
  }
  return
 }
 if(go==='plus'||go==='minus'){
  pref.size=Math.min(26,Math.max(18,pref.size+(go==='plus'?2:-2)))
  paint();syncSize();return
 }
 if(go==='reset'){
   Object.assign(pref,defaults);paint();show(p);toast('已恢复默认设置');return
 }
 if(go.startsWith('set-')){
  const k=go.slice(4);pref[k]=!pref[k];paint()
  b.setAttribute('aria-checked',pref[k]);b.querySelector('.switch').firstChild.textContent=pref[k]?'开':'关'
  return
 }
 if(/^(side|rate)-/.test(go)){
  const [k,n]=go.split('-');pref[k]=+n
  b.parentNode.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',el===b));paint();return
 }
 if(go==='switchList'){
  const rects=[...page.querySelectorAll('[data-icon]')].map(el=>el.getBoundingClientRect())
  fromSwitchList=true;pref.list=!pref.list;paint();show('tasks')
  page.querySelectorAll('[data-icon]').forEach((el,i)=>travel(rects[i],el,320))
  return
 }
 if(go==='toggle'){state[p]=!state[p];state.report='示例设置已更新。';go='aid'}
 if(go==='check'){state.report='已重新检查示例设备。';go='aid'}
 if(go==='home')state.report=''
 if(go!==p)show(go,true)
})
page.addEventListener('input',ev=>{
 if(p!=='search')return
 const q=ev.target.value.trim();let n=0
 page.querySelectorAll('.menu button').forEach((b,i)=>{b.hidden=!(b.textContent+['医院挂号看病','打车出行','社保','安全防骗付款','网络声音读屏音量','指导屏幕引路','家电洗衣机','技能学习'][i]).includes(q);if(!b.hidden)n++})
 page.querySelector('.empty').hidden=!!n
})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('dialog').open)show('home')})
window.addEventListener('pagehide',stop)
reduce.addEventListener('change',()=>{paint();if(p==='home')show(p)})
paint()
show('home')
