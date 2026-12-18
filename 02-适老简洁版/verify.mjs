import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const mesh=readFileSync('zhidu-0.4.0/app/src/main/assets/dubo/orb.bin')
const count=mesh.readUInt32LE(), indices=mesh.readUInt32LE(4)
assert.equal(mesh.length,8+count*28+indices*2)
assert.ok(count<65536)
for(let i=8+count*28;i<mesh.length;i+=2)assert.ok(mesh.readUInt16LE(i)<count)
import {createHash} from 'node:crypto'
const retained=createHash('sha256')
for(let i=8;i<8+count*28;i+=28){
 for(let j=0;j<28;j+=4)assert.ok(Number.isFinite(mesh.readFloatLE(i+j)))
 if([1,2,3,4,5,15,16,17].includes(mesh.readFloatLE(i+24)))retained.update(mesh.subarray(i,i+28))
}
assert.equal(retained.digest('hex'),'e2ad487c0f96660b57a831e00cd026c55f77142c1f97a5400af115072df36e11','第一版外圈、胸甲、眼镜和蓝晶顶点')
console.log('网格、索引和第一版保留部件通过',count,indices/3)

import {existsSync,readdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
const root='zhidu-0.4.0/app/src/main/'
const ui=root+'java/com/zhidu/assistant/ui/'
const source=f=>readFileSync(f,'utf8')
const xml=root+'res/drawable/'
const vectors=readdirSync(xml).filter(f=>f.endsWith('.xml'))
execFileSync('xmllint',['--noout',...vectors.map(f=>xml+f)])
const screen=source(ui+'screens/CompanionScreens.kt')+source(ui+'screens/Home.kt')+source(ui+'screens/GuidePractice.kt')
for(const [,name] of screen.matchAll(/R\.drawable\.((?:daily_|dawn_|ferry_|ic_type_|dubo_face)\w*)/g)){
 assert.ok(existsSync(xml+name+'.xml')||existsSync(root+'res/drawable-nodpi/'+name+'.png'),name)
}
for(const key of ['task("去医院挂号")','task("出门打车")','task("查社保养老金")','navigate("fraud_practice")','R.drawable.daily_help,aid','打字办事','说话办事','医院挂号','出门叫车','查养老金','教我操作','防骗练习','检查手机','核对收款人','PracticeFlow.detectsRisk()','finish(false)','finish(true)','先别付款','退出练习'])assert.ok(screen.includes(key),key)
const aid=source(root+'java/com/zhidu/assistant/aid/PhoneAidSheet.kt')
for(const key of ['open(Issue.WIFI)','open(Issue.SOUND)','openReader()','recheck()','Lifecycle.Event.ON_RESUME'])assert.ok(aid.includes(key),key)
const html=source('智渡·适老简洁版.html')
assert.ok(html.includes(mesh.toString('base64')))
for(const ext of ['vert','frag'])assert.ok(html.includes(JSON.stringify(source(root+'assets/dubo/orb.'+ext))))
assert.ok(!html.includes('https://'))
const theme=source(ui+'theme/ZhiduTheme.kt')
function lum(name){
 const h=theme.split('val '+name+' = Color(0xFF')[1].slice(0,6)
 return h.match(/../g).reduce((l,c,i)=>{const v=parseInt(c,16)/255;return l+[.2126,.7152,.0722][i]*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4)},0)
}
for(const [a,b] of [['Ink','Canvas'],['Muted','Canvas'],['Brand','Paper'],['Brand','Lavender'],['Warning','WarningBackground']]){
 const ratio=(lum(b)+.05)/(lum(a)+.05)
 assert.ok(ratio>=4.5)
 console.log(a,b,ratio.toFixed(2))
}
console.log(vectors.length,'个矢量资源、页面入口、急救回调、离线模型一致性通过')

const home=source(ui+'screens/Home.kt')
assert.ok(!/BerryIcon|dawn_ferry|您好，我是智渡/.test(home))
const activity=source(root+'java/com/zhidu/assistant/MainActivity.kt')
assert.ok(activity.includes('"fraud_practice" -> GuidePracticeScreen'))
assert.ok(activity.includes('pages.removeState(destination)') && activity.includes('direct = true'))
assert.ok(!html.includes('手机急救'))
assert.ok(home.includes('RadioKey("说话"') && home.includes('ElderSecondaryButton("打字"'))
assert.ok(source(ui+'screens/HostScreens.kt').includes('navigate("safety")'))
assert.equal((source(ui+'screens/CompanionScreens.kt').match(/TodayTask\(/g)||[]).length,6)
