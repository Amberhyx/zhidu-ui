const phone=document.querySelector('article')
const keyName='zhidu.elder.ui.1',defaults={size:20,contrast:false,quiet:false,rate:1,list:false,side:0,haptic:true,autoRead:false,autoRenew:true,fakeClose:true,shakeBlock:true,payConfirm:true}
let pref={...defaults}
try{Object.assign(pref,JSON.parse(localStorage.getItem(keyName)||'{}'))}catch{}
const reduce=matchMedia('(prefers-reduced-motion:reduce)')
const stillMode=()=>pref.quiet||reduce.matches
function paint(){
 phone.style.setProperty('--s',pref.size/20)
 phone.classList.toggle('darkink',pref.contrast)
 phone.classList.toggle('quiet',stillMode())
 phone.classList.toggle("leftSide",pref.side===1)
 phone.dataset.big=String(pref.size>=24)
 try{localStorage.setItem(keyName,JSON.stringify(pref))}catch{}
}
const animate=(el,frames,ms=265,delay=0)=>!stillMode()&&el?.animate(frames,{duration:ms,delay,fill:'backwards',easing:'cubic-bezier(.18,.76,.3,1)'})
function stagger(root){
 root.querySelectorAll('[data-enter]').forEach((el,i)=>animate(el,[{opacity:0,transform:'translateY(11px)'},{opacity:1,transform:'none'}],225,Math.min(i,10)*38))
}
function travel(from,el,ms=415){
 if(!from||!el||stillMode())return
 const b=el.getBoundingClientRect()
 if(!b.width||!from.width)return
 const dx=from.x+from.width/2-b.x-b.width/2,dy=from.y+from.height/2-b.y-b.height/2
 animate(el,[{transform:`translate(${dx}px,${dy}px) scale(${from.width/b.width})`},{transform:'none'}],ms)
}
function roll(el,value){
 const old=el.dataset.last||'',str=String(value)
 if(old===str)return
 el.dataset.last=str;el.setAttribute('aria-label',str)
 el.replaceChildren()
 ;[...str].forEach((v,i)=>{
   const cell=document.createElement('span');cell.className='digit';cell.setAttribute('aria-hidden','true')
   const cur=document.createElement('span');cur.textContent=v;cell.append(cur);el.append(cell)
   if(old[i]&&old[i]!==v&&!stillMode()){
    const prev=document.createElement('span');prev.textContent=old[i];prev.className='old';cell.append(prev)
    const d=str<old?-100:100
    animate(prev,[{transform:'translateY(0)'},{transform:`translateY(${-d}%)`}],295).onfinish=()=>prev.remove()
    animate(cur,[{transform:`translateY(${d}%)`},{transform:'translateY(0)'}],295)
   }
 })
}
const svg=d=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="${d}"/></svg>`
icons.chat=svg("M3 6q0-3 3-3h12q3 0 3 3v9q0 3-3 3h-7l-5 4v-4q-3 0-3-3zM8 9v3m4-5v7m4-5v3")
icons.person=svg("M7 7a5 5 0 1 0 10 0a5 5 0 1 0-10 0M3 21c0-9 18-9 18 0z")
icons.rows=svg("M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11")
icons.pause=svg("M8 5v14M16 5v14")
icons.hang=svg("M2 14c1-7 19-7 20 0l-1 2-5-1v-3q-4-1-8 0v3l-5 1z")
icons.daily_machine=`<svg aria-hidden="true" viewBox="0 0 48 48"><rect x="7" y="4" width="34" height="40" rx="5" fill="#41634E"/><rect x="10" y="7" width="28" height="7" rx="2" fill="#EAF3E7"/><circle cx="16" cy="10.5" r="2" fill="#B96546"/><rect x="22" y="9" width="12" height="3" rx="1.5" fill="#78A18B"/><rect x="10" y="16" width="28" height="25" rx="3" fill="#FFFCF4"/><circle cx="24" cy="28.5" r="9.5" fill="#78A18B"/><circle cx="24" cy="28.5" r="5.5" fill="#EAF3E7"/><path d="M19.5 29q4.5-3.5 9 0" fill="none" stroke="#41634E" stroke-width="2.2" stroke-linecap="round"/></svg>`
icons.daily_learn=`<svg aria-hidden="true" viewBox="0 0 48 48"><path d="M5 10Q14 6 24 11V40Q14 35 5 39Z" fill="#DB9D67"/><path d="M43 10Q34 6 24 11V40Q34 35 43 39Z" fill="#F3CA87"/><path d="M8 13Q15 10 22 14V36Q15 32 8 35Z" fill="#FBEBDA"/><path d="M40 13Q33 10 26 14V36Q33 32 40 35Z" fill="#FFFCF4"/><path d="M24 11V40M11 19H19M11 25H18M29 19H37M29 25H36" fill="none" stroke="#9B462E" stroke-width="2.3" stroke-linecap="round"/></svg>`
tasks.push(['用家电','machine','家电'],['学过的','learn','技能'])
const nav=p=>'<nav>'+[['对话','home','chat'],['办事','tasks','grid'],['我的','我的','person']].map(([label,id,name])=>btn(`<span class="navIcon">${I(name)}</span>${label}`,id,'').replace('<button',id===p?'<button aria-current="page"':'<button')).join('')+'</nav>'
const dateCN=()=>new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',month:'long',day:'numeric',weekday:'long'}).format(new Date()).replace('星期','　星期')
function greetingCN(){
 const h=parseInt(new Intl.DateTimeFormat('zh-CN',{timeZone:'Asia/Shanghai',hour:'numeric',hour12:false}).format(new Date()),10)
 const hello=h>=5&&h<11?'早上好':h>=11&&h<14?'中午好':h>=14&&h<18?'下午好':h>=18&&h<24?'晚上好':'您好'
 return `${hello}，我是渡伯`
}
const headShape=`M266 156Q317 84 405 99Q496 110 521 228L531 250L524 258V294Q588 316 616 383Q638 445 621 486Q611 554 541 595L562 606Q555 623 524 621L531 672Q531 712 487 704Q433 705 429 687V620L371 612Q394 688 332 689L260 680Q257 665 270 652Q268 597 286 554Q253 501 256 467Q211 477 180 447L178 544L183 548L176 560L174 649Q199 680 167 688Q134 689 154 649L147 548L154 545L154 459L141 446L144 442Q114 429 143 374L155 369L151 288L139 266L145 259L117 206L128 205Q49 162 83 91Q105 43 181 32Q77 114 102 147L110 145L134 135L134 105L163 81L193 108L215 101L193 120L193 136L164 160L133 145L104 149L149 183L169 182Q262 122 194 67L168 61Q202 32 241 91Q274 167 187 202L207 206Q171 248 183 272L175 292L180 368L208 401Q247 435 283 360Q206 332 220 249L208 245L219 222L234 199L216 201L243 187Q255 167 266 156Z M205 404Q259 417 283 361Q279 384 270 427L208 420Z`
const clip=`<svg width="0" height="0" style="position:absolute;pointer-events:none" aria-hidden="true"><defs><clipPath id="duboClip" clipPathUnits="objectBoundingBox"><path transform="scale(.001302083333)" d="${headShape}"/></clipPath></defs></svg>`
const home=()=>`<div class="heading"><b>${logo}智渡</b>${btn('字号','font','','ic_font')}${btn('打字','search','','ic_type_dawn')}</div>
<button class="talk" data-to="call" aria-label="点一下说话，开始持续对话">
<span class="welcome" data-enter>${greetingCN()}</span><span class="when" data-enter>${dateCN()}</span>
<span class="harbour" data-enter>${scene}<span class="turtle"><img src="${stillMode()?still:mascot}" alt=""></span></span>
<span class="foot" data-enter><span class="mic">${I('ic_mic')}点一下说话</span><small>不用按住，可以接着聊</small></span></button>${clip}`
const arrow=`<span class="arrow">${I('ic_next')}</span>`
const iconFor=i=>`<span data-icon="${i}">${I('daily_'+tasks[i][1])}</span>`
const serviceHead=(i,title)=>`<div class="taskIcon">${iconFor(i)}<h1>${title}</h1></div>`
const rowButton=(text,dest,icon)=>btn(`<span>${text}</span>${arrow}`,dest,'line" data-enter="1',icon)
function services(){
 const colors=['#fce8de','#fff0c9','#e2f1fc','#e5f2e6','#eef0fa','#dff1ee','#e4f2f9','#f8eddd']
 return `<div class="bar"><h1>办事</h1>${btn('朗读','read','','ic_sound')}${btn(pref.list?'大图标':'列表','switchList','',pref.list?'grid':'rows')}</div>
 <div class="tiles ${pref.list?'list':''}">${tasks.map(([name,_,go],i)=>`<button data-enter data-to="${go}" style="--paint:${colors[i]}">${iconFor(i)}${name}${arrow}</button>`).join('')}</div>
 ${btn('打字找一找','search','secondary','ic_search')}`
}
const setting=(label,key,info='')=>`<button class="line" data-enter data-to="set-${key}" role="switch" aria-checked="${pref[key]}"><span><b>${label}</b>${info?`<small>${info}</small>`:''}</span><span class="switch">${pref[key]?'开':'关'}<i></i></span></button>`
const choose=(key,items)=>`<div class="prefs">${items.map((item,i)=>`<button data-to="${key}-${i}" aria-pressed="${pref[key]===i}">${item}</button>`).join('')}</div>`
function sizeBlock(){
 return `<div class="adjust">${btn('缩小','minus','') }<output></output>${btn('放大','plus','')}</div>`
}
function personal(){
 return `<div class="bar"><h1>我的</h1>${btn('恢复默认','reset','')}</div>
 <div data-enter><b>文字大小</b>${sizeBlock()}</div>
 <div class="group" data-enter><div class="spread"><b>朗读速度</b>${btn('试听','sample','link','ic_sound')}</div>${choose('rate',['慢一点','正常','快一点'])}</div>
 <div class="group" data-enter><h2>悬浮球靠哪边？</h2>${choose('side',['右边','左边'])}</div>
 ${setting('加深文字','contrast')}${setting('自动朗读回复','autoRead','渡伯说完自动念出来')}${setting('按键震动提示','haptic','点按钮时轻震一下')}${setting('减少动画','quiet','关闭转场、滚动和渡伯动图')}
 ${setting('办事用列表','list')}
 ${rowButton('防误触设置','安全设置','daily_shield')}${rowButton('练习看屏幕','大字指路','daily_guide')}${rowButton('我的蓝莓','我的蓝莓','ic_book')}${rowButton('看看渡伯的龟壳','orb','ic_person')}`
}
function safetyPage(){
 return `<div class="bar">${btn('返回','我的','','ic_back')}<h1>防误触设置</h1><span></span></div>
 <small data-enter>开启后，遇到容易误点的按钮会先提醒您确认。</small>
 ${setting('自动续费提醒','autoRenew','开通会员或扣费前先问您')}${setting('假关闭按钮拦截','fakeClose','挡住页面上的小叉号广告')}${setting('摇一摇跳转拦截','shakeBlock','不因为晃动手机跳去广告')}${setting('付款前再核对','payConfirm','转账或付款前弹出大字确认')}
 <small class="sample" data-enter>以上为设计原型开关，不会修改手机系统设置。</small>`
}
function berryPage(){
 return `<div class="bar">${btn('返回','我的','','ic_back')}<h1>我的蓝莓</h1><span></span></div>
 <div class="berryCard" data-enter><output class="rollNum" data-roll-target="12 颗">00 颗</output><small>每完成一次防骗或看屏练习，渡伯都会帮您记下。</small></div>
 <div class="group" data-enter><h2>最近完成</h2>
 <div class="line"><span><b>防骗练习：识别个人收款码</b><small>今天已完成，获得 2 颗</small></span></div>
 <div class="line"><span><b>家电面板：认识洗衣机常用键</b><small>本周已完成，获得 2 颗</small></span></div>
 </div>
 ${btn('再去练一练','p1','primary','daily_shield')}`
}
function fontPage(){return `<div class="bar">${btn('返回','home','','ic_back')}<h1>文字大小</h1><span></span></div><div class="readExample">您好，我是渡伯。<br>这些字看得清吗？</div><div class="sizeTier"></div>${sizeBlock()}${btn('调好了','home')}`}
const callView=()=>`<div class="callTop"><b>和渡伯说话</b><time></time>${btn('模拟切后台','minimize','')}</div><div class="conversation"><div class="callHead"><h1 role="status">我在听，您请说</h1><div class="bars" aria-hidden="true">${[10,21,32,19,27,12,20].map((n,i)=>'<i style="--amp:'+n+'px;--delay:-'+(i*115)+'ms"></i>').join('')}</div></div><div class="log" role="log"></div><div class="quickReplies" hidden></div><small class="sample">演示中，点消息可以听朗读</small></div><div class="controls">${btn('暂停','toggleMic','secondary','pause')}${btn('结束对话','home','hang','hang')}</div>`
