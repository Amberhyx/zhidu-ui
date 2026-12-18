precision mediump float;
varying vec3 N,localN,point;
varying float tag; varying vec3 face; varying float blink;
uniform vec4 pose;
float hex(vec2 uv){
 vec2 k=vec2(1.,1.732);
 vec2 a=mod(uv,k)-k*.5,b=mod(uv+k*.5,k)-k*.5;
 vec2 p=abs(dot(a,a)<dot(b,b)?a:b);
 return max(p.x,dot(p,vec2(.5,.866)));
}
float spot(vec2 p,vec2 r){p/=r;return exp(-dot(p,p));}
float grain(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float noise2(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(grain(i),grain(i+vec2(1,0)),f.x),mix(grain(i+vec2(0,1)),grain(i+vec2(1)),f.x),f.y);
}
void main(){
 float id=floor(tag+.5); vec3 n=normalize(N),v=normalize(localN);
 vec3 L=normalize(vec3(-.45,.68,.76));
 float key=max(0.,dot(n,L)),rim=pow(1.-max(0.,n.z),3.);
 vec3 base=vec3(.665,.702,.409);
 float metal=0.,gloss=.16,emit=0.;
 float t=pose.z;
 if(id==1.){
   float h=hex(v.xy*2.45);
   base=mix(vec3(.022,.178,.166),vec3(.045,.408,.312),.55+.38*v.y);
   if(h>.427){base=vec3(.016,.084,.081);}
   if(h>.475){base=vec3(.97,.71,.29);metal=1.;}
   if(h>.394 && h<.422){base=vec3(.09,.83,1.);emit=.58;}
   if(length(v.xy)<.144){base=mix(vec3(.065,.21,.85),vec3(.46,1.,1.),pow(max(0.,1.-length(v.xy-vec2(-.035,.04))*6.),2.));emit=.38;}
   gloss=.62;
 }else if(id==2.||id==16.){metal=1.;base=vec3(1.,.722,.33);}
 else if(id==3.){base=vec3(.12,.89,1.);emit=.54+.2*sin(t*3.34);}
 else if(id==4.){base=vec3(.014,.134,.127);}
 else if(id==5.)base=vec3(.94,.71,.38);
 else if(id==6.)base=vec3(.812,.791,.52);
 else if(id==7.)base=vec3(1.,.969,.853);
 else if(id==8.){base=vec3(.34,.176,.066);gloss=.34;}
 else if(id==9.){base=vec3(.064,.044,.033);gloss=.07;}
 else if(id==10.){base=vec3(1.);emit=1.;}
 else if(id==11.)base=vec3(.995,.965,.88);
 else if(id==12.)base=vec3(.23,.119,.046);
 else if(id==13.)base=vec3(.945,.565,.284);
 else if(id==14.)base=vec3(.434,.475,.205);
 else if(id==17.){base=vec3(.038,.416,.99);emit=.5;gloss=1.4;}
 else if(id==15.){
   float facet=floor((atan(v.z,v.x)+3.142)*1.273);
   base=mix(vec3(.02,.17,.82),vec3(.218,1.,1.),fract(.618*facet+step(.0,v.y)*.4));
   emit=.48;gloss=.8;
 }
 if(id>=7. && id<=10.)base=mix(base,vec3(.12,.076,.052),smoothstep(.97,.996,cos(1.67*t+1.6)));
 vec3 r=reflect(vec3(0.,0.,-1.),n);
 float spec=pow(max(0.,dot(r,L)),22.);
 vec3 col=base*(.63+.42*key+.11*n.y)+gloss*spec+rim*vec3(.125,.19,.135);
 if(id==0. || id==6.)col*=.9+.1*smoothstep(-.55,.4,v.y);
 if(metal>.5){
   float env=.54+.33*sin(8.*r.y+1.)+.11*cos(14.*r.x)+.42*key;
   col=base*env+.87*spec+vec3(.38,.27,.17)*rim;
 }
 vec2 q=vec2(abs(face.x),face.y);
 vec2 e=q-vec2(.316,.052);
 float D=length(e/vec2(.168,.103));
 if(id==0.){
   float g=noise2(face.xy*95.)-.5;
   float m=noise2(face.xy*29.)-.5;
   vec3 skin=vec3(.733,.759,.496);
   skin=mix(skin,vec3(.929,.851,.591),.83*spot(q-vec2(0.,-.235),vec2(.344,.248)));
   skin=mix(skin,vec3(.984,.615,.416),.68*spot(q-vec2(.485,-.184),vec2(.143,.087)));
   float freckles=spot(q-vec2(.344,.54),vec2(.042,.028))+spot(q-vec2(.41,.503),vec2(.020,.014))+spot(q-vec2(.49,.41),vec2(.038,.045));
   skin*=1.-.14*freckles+.028*g+.021*m;
   float ao=1.-.32*spot(e,vec2(.216,.156))-.16*spot(q-vec2(.315,.368),vec2(.213,.067));
   ao-=.19*spot(q-vec2(.309,-.28),vec2(.056,.059));
   ao-=.22*spot(q-vec2(.078,-.167),vec2(.028,.03));
   ao-=.095*spot(vec2(length(q-vec2(.329,.043))-.275,0.),vec2(.039,1.));
   ao-=.1*spot(q-vec2(.577,.023),vec2(.068,.037));
   float mouth=-.358+.059*(q.x/.304)*(q.x/.304)-.009*cos(q.x*16.);
   ao-=.194*spot(vec2(0.,q.y-mouth),vec2(1.,.021))*(1.-smoothstep(.284,.326,q.x));
   ao-=.129*spot(vec2(0.,q.y-mouth+.018),vec2(1.,.033))*(1.-smoothstep(.28,.345,q.x));
   ao-=.110*spot(vec2(D-1.,0.),vec2(.146,1.));
   ao-=.042*spot(vec2(D-1.38,0.),vec2(.091,1.))*smoothstep(.014,.08,abs(e.y));
   ao-=.11*spot(vec2(q.x-.32+.36*(q.y+.312),q.y+.312),vec2(.019,.062));
   ao-=.14*spot(q-vec2(.28,.356),vec2(.213,.051));
   ao-=.19*spot(q-vec2(.0,-.56),vec2(.56,.09));
   ao+=.074*spot(q-vec2(.0,-.435),vec2(.232,.058));
   ao+=.093*spot(q-vec2(.043,-.117),vec2(.097,.051));
   ao+=.108*spot(q-vec2(.413,-.154),vec2(.128,.077));
   col=skin*(.677+.359*key+.115*n.y)*ao+.058*spec+.059*rim;
   col+=vec3(.033,.026,.012)*max(0.,-n.y);
 }
 if(id==7.){
   vec2 a=(face.xy-vec2(sign(face.x)*.299,.054))/vec2(.115,.117);
   float d=length(a);
   float light=clamp(.27-.75*a.y,.0,1.);
   vec3 iris=mix(vec3(.148,.075,.038),vec3(.56,.342,.155),light);
   iris+=.08*(noise2(vec2(atan(a.y,a.x)*35.,d*4.))-.5);
   iris*=1.-.61*smoothstep(.82,1.,d);
   iris=mix(vec3(.058,.036,.027),iris,smoothstep(.68,.741,d));
   iris+=vec3(.144,.147,.163)*smoothstep(.04,.96,a.y);
   col=mix(vec3(.983,.947,.839)*(.88+.12*key),iris,1.-smoothstep(.954,1.,d));
   col*=1.-.58*smoothstep(.74,1.12,D)-.24*smoothstep(.19,1.,a.y);
   vec2 h=a-vec2(-.29,.382);h.x-=.27*h.y;
   col=mix(col,vec3(1.,.99,.96),.96*(1.-smoothstep(.065,.206,max(abs(h.x),abs(h.y)*1.23))));
   col+=vec3(.123,.134,.158)*spot(a-vec2(-.21,.34),vec2(.42,.21));
   col+=vec3(.56)*spot(a-vec2(.359,-.244),vec2(.069));
   col+=vec3(.11,.095,.07)*spot(a-vec2(.08,-.61),vec2(.5,.109));
   col+=vec3(.25)*spot(a-vec2(-.10,.46),vec2(.042,.137));
   col=mix(col,vec3(.207,.111,.058),smoothstep(.39,.81,blink));
 }
 if(id==11.){
   float u=(q.x-.112)/.505;
   float path=.38+.056*sin(4.807*u)-.053*u+.038*pow(clamp(u,0.,1.),9.);
   float strand=sin(512.*(q.y-path)+.92*sin(17.*u));
   col=vec3(1.,.974,.92)*(.76+.267*key+.103*n.y+.016*strand)+.055*spec;
 }
 if(id==12.)col=vec3(.192,.104,.04)*(.68+.52*key);
 col+=base*emit*(1.+.35*pose.w);
 gl_FragColor=vec4(col,1.);
}
