import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const {chromium}=await import(process.env.PLAYWRIGHT_PATH||'playwright-core')
const browser=await chromium.launch({channel:'chrome'})
try{
 const file=resolve('智渡·全身渡伯与悬浮球交互稿.html')
 const page=await browser.newPage({viewport:{width:390,height:844}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(pathToFileURL(file).href)
 page.setDefaultTimeout(3000)
 const click=t=>page.locator('[data-to="'+t+'"]:visible').first().click()
 const shot=async n=>{if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/'+n+'.png'})}
 assert.ok(!readFileSync(file,'utf8').includes('SpeechRecognition'))
 assert.equal(await page.locator('.bubble').count(),0)
 await page.locator('.friend img').evaluate(im=>im.decode())
 const asset=readFileSync('渡伯·全身眨眼与蓝晶闪光.webp')
 assert.equal(asset.toString('latin1').split('ANMF').length-1,84)
 assert.ok(readFileSync(file,'utf8').includes(asset.toString('base64')))
 assert.ok(readFileSync(file,'utf8').includes(readFileSync('渡伯·悬浮球.png').toString('base64')))
 for(const [width,height] of [[320,600],[360,720],[390,844],[430,920],[1280,800],[1440,900]]){
  await page.setViewportSize({width,height})
  for(const size of [1,1.2]){
   await page.locator('article').evaluate((el,s)=>el.style.setProperty('--s',s),String(size))
   const data=await page.evaluate(()=>{const el=document.querySelector('section');return [el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight,document.querySelector('.startText').getBoundingClientRect().bottom-el.getBoundingClientRect().bottom]})
   console.log(width,size,data)
   assert.ok(data[0]<2&&data[2]<=0)
  }
 }
 await page.setViewportSize({width:390,height:844})
 await page.locator('article').evaluate(el=>el.removeAttribute('style'))
 await shot('one')
 await page.locator('.friend img').click()
 await page.waitForSelector('.bubble')
 await click('minimize')
 assert.ok(await page.locator('.calendar').isVisible())
 const orb=page.locator('.bubble'),box=await orb.boundingBox()
 await page.mouse.move(box.x+32,box.y+36);await page.mouse.down()
 await page.mouse.move(50,502,{steps:14});await page.mouse.up()
 assert.ok((await orb.boundingBox()).x<10)
 await orb.click();await click('bubbleToggle')
 assert.equal(await page.locator('.bubbleMenu b').textContent(),'已暂停')
 await click('bubbleToggle');await click('restore')
 await page.waitForFunction(()=>document.querySelectorAll('.log p').length>=2)
 await click('toggleMic')
 assert.equal(await page.locator('.conversation h1').textContent(),'已暂停')
 await click('toggleMic');await click('minimize')
 await orb.click();await page.locator('.bubbleMenu .hang').click()
 assert.equal(await page.locator('.bubble').count(),0)
 await click('tasks')
 assert.equal(await page.locator('.tasks button').count(),6)
 await click('home')
 assert.deepEqual(errors,[])
 console.log('首页动图、点按、切页、悬浮、拖动贴边、暂停、继续、退出和办事入口均通过')
 if(process.env.SHOTS){
  await page.setViewportSize({width:1314,height:930})
  await page.addStyleTag({content:'main{gap:34px;padding:34px}article{max-width:390px;height:844px}body{background:#e3e9e3}.calendar p{margin-top:211px}'})
  await page.evaluate(()=>{
   const a=document.querySelector('article')
   document.querySelector('main').prepend(a.cloneNode(true))
   a.querySelector('.talk').click()
  })
  await page.waitForFunction(()=>document.querySelectorAll('.log p').length===4,null,{timeout:10000})
  await page.waitForTimeout(2000)
  await page.evaluate(()=>{
   const a=document.querySelector('[data-screen=call]')
   a.before(a.cloneNode(true))
   a.querySelector('[data-to=minimize]').click()
   a.querySelector('.bubble').click()
  })
  await page.waitForTimeout(790)
  await shot('board')
 }
}finally{await browser.close()}
