import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const {chromium}=await import(process.env.PLAYWRIGHT_PATH||'playwright-core')
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
const page=await browser.newPage({viewport:{width:390,height:844}})
const errors=[]
page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
await page.addInitScript(()=>{
 window.readers=[]
 window.SpeechRecognition=class {
  start(){readers.push(this);this.onstart()}
  abort(){this.onend()}
 }
 window.speakWords=(s,final=true)=>readers.at(-1).onresult({resultIndex:0,results:[{0:{transcript:s},isFinal:final}]})
 Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[{localService:true,lang:'zh-CN'}],speak:m=>window.msg=m,cancel(){}}})
 window.SpeechSynthesisUtterance=class {constructor(text){this.text=text}}
})
await page.goto(pathToFileURL(resolve('智渡·和渡伯说话.html')).href)
page.setDefaultTimeout(2200)
const click=to=>page.locator('[data-to="'+to+'"]').first().click()
const count=()=>page.evaluate(()=>readers.length)
const speak=s=>page.evaluate(s=>speakWords(s),s)
const shot=async name=>{if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+name+'.png'})}
await shot('home')
assert.equal(await count(),0)
await page.locator('.talk').click({position:{x:22,y:40}})
assert.equal(await count(),1)
await page.evaluate(()=>speakWords('挂',false))
assert.equal(await page.locator('.draft').textContent(),'挂')
await speak('我要挂号')
await page.waitForTimeout(400)
assert.equal(await count(),1)
await page.evaluate(()=>msg.onend())
await page.waitForFunction(()=>readers.length===2)
await speak('中心医院')
assert.match(await page.locator('.log').innerText(),/核对医院/)
await page.evaluate(()=>msg.onend())
await page.waitForFunction(()=>readers.length===3)
await shot('call')
await click('toggleMic')
await speak('不应收到')
assert.doesNotMatch(await page.locator('.log').innerText(),/不应收到/)
await click('toggleMic')
await speak('医院挂号')
await click('toggleMic')
assert.equal(await count(),5)
await page.evaluate(()=>{msg.onend();readers.at(-1).onerror({error:'no-speech'})})
await page.waitForFunction(()=>readers.length===6)
await speak('现在几点')
await click('home')
await page.evaluate(()=>msg.onend())
await page.waitForTimeout(500)
assert.equal(await count(),6)
await click('call')
await speak('再见')
await click('call')
await page.evaluate(()=>readers.at(-1).onerror({error:'not-allowed'}))
await page.locator('input').fill('帮我叫车')
await page.locator('form button').click()
await click('出门叫车')
await click('home')
await click('tasks')
await shot('tasks')
assert.equal(await page.locator('.tasks button').count(),6)
await click('p1');await click('home')
await click('search');await page.locator('input').fill('挂号')
assert.equal(await page.locator('.menu button:visible').count(),1)
await click('home')
for(const [width,height] of [[320,600],[360,720],[390,844],[430,910],[1280,800]]){
 await page.setViewportSize({width,height})
 for(const s of [1,1.2]){
  await page.locator('article').evaluate((a,s)=>a.style.setProperty('--s',s),String(s))
  const size=await page.evaluate(()=>{const page=document.querySelector('section');return [page.scrollWidth-page.clientWidth,page.scrollHeight-page.clientHeight,document.querySelector('.startText').getBoundingClientRect().bottom-page.getBoundingClientRect().bottom]})
  console.log(width,s,size);assert.ok(size[0]<=1&&size[2]<=0)
  if(width===320&&s===1.2)await shot('narrow')
 }
}

await page.setViewportSize({width:320,height:600})
await click('call')
await page.evaluate(()=>readers.at(-1).onerror({error:'network'}))
await shot('denied')
await click('toggleMic')
await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')))
assert.equal(await page.locator('.talk').count(),1)
const stopped=await count()
await speak('帮我挂号')
await page.waitForTimeout(500)
assert.equal(await count(),stopped)
await page.evaluate(()=>{window.SpeechRecognition=undefined;window.webkitSpeechRecognition=undefined})
await click('call')
assert.match(await page.locator('.log').innerText(),/不支持语音识别/)
await click('home')
assert.deepEqual(errors,[])
console.log('连续两轮、打断、暂停、静音重试、结束、授权失败、打字、导航和布局检查通过')
}finally{await browser.close()}
