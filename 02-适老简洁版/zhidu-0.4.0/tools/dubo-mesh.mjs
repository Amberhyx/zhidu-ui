// Rebuild with node tools/dubo-mesh.mjs from zhidu-0.4.0. Coordinates face +Z.
import {writeFileSync} from 'node:fs'
const {cos:C,sin:S,PI}=Math, T=2*PI, verts=[], ids=[]
const add=(p,q)=>p.map((v,i)=>v+q[i]), mul=(p,k)=>p.map(v=>v*k)
function grid(m,n,mat,fn){
 const base=verts.length/7
 for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
   const [p,v]=fn(i/m,j/n)
   verts.push(...p,...mul(v,1/Math.hypot(...v)),mat)
   const a=base+j*(m+1)+i,b=a+m+1
   if(i<m&&j<n)ids.push(a,a+1,b,b,a+1,b+1)
 }
}
function ball(mat,p,r,m=24,n=16){
 grid(m,n,mat,(u,v)=>{
   const a=T*u,b=PI*(v-.5), f=[S(a)*C(b),S(b),C(a)*C(b)]
   return [add(p,f.map((x,i)=>x*r[i])),f.map((x,i)=>x/r[i])]
 })
}
function hoop(mat,p,r,w,m=64,n=10){
 grid(m,n,mat,(u,v)=>{
   const a=T*u,b=T*v,f=[C(a)*C(b),S(a)*C(b),S(b)]
   return [add(add(p,[r*C(a),r*S(a),0]),mul(f,w)),f]
 })
}
function arch(mat,fn,r){
 grid(28,10,mat,(u,v)=>{
   const [dx,dy]=add(fn(u+.001),mul(fn(u-.001),-1)), l=Math.hypot(dx,dy)
   const f=[-dy*C(T*v)/l,dx*C(T*v)/l,S(T*v)]
   return [add(fn(u),mul(f,r(u))),f]
 })
}
// Shell, brass bezel and recessed enamel.
ball(1,[0,0,-.08],[.98,.98,.89],64,40)
grid(88,8,4,(u,v)=>{const r=.967-.055*v;return [[r*C(T*u),r*S(T*u),-.092+.336*v],[C(T*u),S(T*u),.16]]})
hoop(2,[0,0,-.952],.152,.018,48)
ball(17,[0,0,-.946],[.137,.137,.068])
hoop(2,[0,0,.24],.914,.03,96)
hoop(3,[0,0,.295],.87,.021,96)
ball(4,[0,0,.26],[.87,.87,.095],48,20)
ball(5,[0,-.57,.39],[.49,.285,.26])
// Face surface. The unmodified silhouette meets the original collar and glasses.
const {abs,exp,sqrt,max,min,pow}=Math
const G=(x,y,w,h)=>exp(-((x/w)**2+(y/h)**2))
const mouth=x=>-.358+.059*(x/.304)**2-.009*C(x*16)
function relief(x,y) {
 const d=abs(x), e=d-.316, h=y-.06, R=Math.hypot(e/.193,h/.152)
 return .145*G(x,y+.248,.299,.175) +.072*G(x,y+.167,.123,.106)
   +.142*G(d-.49,y+.182,.186,.169)+.183*G(x,y+.428,.346,.128)
   -.051*G(e,h,.182,.146)+.023*G(R-1.03,0,.28,1)
   -.009*G(R-1.29,0,.105,1)*G(e,h+.178,.24,.106)
   -.038*G(d-.306,y+.29,.051,.054)-.014*G(y-mouth(x),0,.029,1)*G(x,y+.35,.38,.13)
   -.016*G(d-.078,y+.167,.025,.019)
   +.022*G(e,y-.384,.238,.064)
   -.009*G(y-.505+.012*C(17*x),0,.011,1)*G(x,0,.176,1)
   -.006*G(y-.559+.011*C(21*x),0,.010,1)*G(x,0,.145,1)
}
function depth(x,y) {
 const z=sqrt(max(0,1-(x/.745)**2-((y-.08)/.696)**2))
 return .443+.396*z+relief(x,y)*min(1,z*2.5)
}
function sculpt(mat,m,n,fn){
 grid(m,n,mat,(u,v)=>{
  const diff=(x,y)=>add(fn(u+x,v+y),mul(fn(u-x,v-y),-1))
  const [a,b,c]=diff(.0001,0),[d,e,f]=diff(0,.0001)
  const N=[b*f-c*e,c*d-a*f,a*e-b*d]
  return [fn(u,v), Math.hypot(...N)<1e-14?[0,v>.5?1:-1,0]:N]
 })
}
sculpt(0,148,106,(u,v)=>{
 const theta=(u-.5)*T,a=theta-.468*S(theta),b=(v-.5)*PI,x=.745*S(a)*C(b),y=.08+.696*S(b)
 return [x,y,C(a)>=0?depth(x,y):.443+.33*C(a)*C(b)]
})
for(const s of [-1,1]){
 // A convex cornea inset into the sculpted lids. The aperture closes along a curved seam.
 sculpt(7,48,28,(u,v)=>{
  const r=2*u-1,w=sqrt(max(0,1-r*r)),x=s*.316+.168*r
  const y=.058-.015*r*s +w*((v-.5)*.206-.002)
  return [x,y,depth(x,y)+.006+.100*(1-r*r)*4*v*(1-v)]
 })
 hoop(2,[s*.329,.053,1.034],.275,.032)
 ball(2,[s*.64,.066,.907],[.065,.038,.047])
 arch(2,u=>[s*(.648+.081*S(PI*u)),.07-.04*u,.925-.55*u],()=>.018)
 // Swept ivory locks, tapered at both ends and grounded in the brow ridge.
 for(let i=0;i<4;i++){
   arch(11,u=>{
    const x=.116+.497*u-.038*i*u+.012*i
    const y=.38+.056*S(PI*1.53*u)-.053*u+.038*u**9+.034*i*S(PI*u)
    return [s*x,y,depth(x,y)+.047+.016*S(PI*u)+.012*S(i*1.38)]
   },u=>(.043-i*.004)*pow(max(0,S(PI*u**.70)),.63)*(1.16-.59*u))
 }
 const X=s*.078,Y=-.167
 arch(12,u=>[X+s*.029*(u-.5),Y+.024*(u-.5)+.004*S(PI*u),depth(X,Y)+.006],u=>.010*S(PI*u)**.5)
}
arch(2,u=>[.14*u-.07,.065+.039*S(PI*u),1.049],()=>.026)
grid(84,12,12,(u,v)=>{
 const x=.312*(2*u-1),y=mouth(x),w=.008*pow(S(PI*u),.32)
 return [[x,y+w*C(T*v),depth(x,y)+.008+.012*S(T*v)],[0,C(T*v),S(T*v)]]
})
// Jewel and miniature orbital rail at the foot of the shell.
hoop(2,[0,-.746,.688],.183,.028,48)
ball(4,[0,-.746,.679],[.18,.18,.046])
grid(8,2,15,(u,v)=>[[.148*C(T*u)*S(PI*v),-.746+.154*C(PI*v),.763+.148*S(T*u)*S(PI*v)],[C(T*u)*S(PI*v),C(PI*v),S(T*u)*S(PI*v)]])
hoop(16,[0,-.746,.763],.214,.015)
if(verts.length/7>=65536)throw Error("mesh index overflow")
const bytes=Buffer.concat([Buffer.from(new Uint32Array([verts.length/7,ids.length]).buffer),Buffer.from(new Float32Array(verts).buffer),Buffer.from(new Uint16Array(ids).buffer)])
writeFileSync('app/src/main/assets/dubo/orb.bin',bytes)
console.log(verts.length/7,ids.length/3,bytes.length)
