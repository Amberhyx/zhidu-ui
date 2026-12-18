attribute vec3 position, normal;
attribute float material;
uniform mediump vec4 pose; // yaw, pitch, seconds, activity
varying mediump vec3 N, localN, point;
varying mediump float tag; varying mediump vec3 face; varying mediump float blink;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
void main(){
 vec3 p=position,n=normal;
 float t=pose.z;
 float id=material;tag=material;face=p;blink=smoothstep(.964,.999,cos(1.67*t+1.6));
 if(id==1. && p.z>-.08){p.z=(p.z+.08)*.32-.08;}
 if(id==7.0){
   float d=(abs(p.x)-.316)/.175;
   p.y=mix(p.y,.086-.035*d*d,.944*blink);
   p.z-=.056*blink;
 }
 if(id==11.0) p.y+=.006*sin(3.34*t)+.026*pose.w;
 if(id==15.0){
   p.z-=.763;p.xz=rot(1.0439*t)*p.xz;p.z+=.763;n.xz=rot(1.0439*t)*n.xz;
 }
 if(id==16.0){
   p-=vec3(0.,-.746,.763);
   mat2 a=rot(1.22+.13*sin(1.67*t)),b=rot(.33+.27*cos(1.67*t));
   p.yz=a*p.yz;n.yz=a*n.yz;p.xy=b*p.xy;n.xy=b*n.xy;
   p+=vec3(0.,-.746,.763);
 }
 localN=n; p.z-=.139;
 p.yz=rot(pose.y)*p.yz;n.yz=rot(pose.y)*n.yz;
 p.zx=rot(pose.x)*p.zx;n.zx=rot(pose.x)*n.zx;
 N=n; point=p;
 p.y+=.022*sin(t*1.67);
 gl_Position=vec4(p.xy*.838,-p.z*.47,1.);
}
