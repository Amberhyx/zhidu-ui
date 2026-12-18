// The same indexed model and GLSL ES program as the Android overlay.
function mountOrb(canvas,mesh,vert,frag){
 const gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:true,preserveDrawingBuffer:true})
 if(!gl)return null
 const p=gl.createProgram()
 for(const [type,src] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]){
  const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader)
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
  gl.attachShader(p,shader)
 }
 gl.linkProgram(p)
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
 gl.useProgram(p)
 const buf=Uint8Array.from(atob(mesh),s=>s.charCodeAt(0)).buffer
 const [v,n]=new Uint32Array(buf,0,2)
 for(const [type,array] of [[gl.ARRAY_BUFFER,new Float32Array(buf,8,7*v)],[gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(buf,8+28*v,n)]]){
  gl.bindBuffer(type,gl.createBuffer());gl.bufferData(type,array,gl.STATIC_DRAW)
 }
 for(const [i,name] of ['position','normal','material'].entries()){
  const loc=gl.getAttribLocation(p,name)
  gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,i===2?1:3,gl.FLOAT,false,28,i*12)
 }
 gl.enable(gl.DEPTH_TEST)
 const u=gl.getUniformLocation(p,'pose')
 return function draw(yaw=0,pitch=0,t=0,speaking=0){
  gl.viewport(0,0,canvas.width,canvas.height)
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform4f(u,yaw,pitch,t,speaking)
  gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_SHORT,0)
  if(gl.getError())throw Error('WebGL draw failed')
 }
}
