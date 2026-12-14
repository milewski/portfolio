import * as T from 'three';

// A fixed, multi-scale cut. Share the meandering centre line between the two
// sheets, but give each lip its own broken fibres and exposed paper depth.
export function fibres(){
  const width=4096,data=new Uint8Array(width*4);
  let seed=33179;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const strip=(n)=>{
    const a=Array.from({length:n+1},()=>2*rnd()-1);
    return t=>{
      const k=t*n,j=Math.min(n-1,Math.floor(k)),w=k-j;
      return a[j]+(a[j+1]-a[j])*w;
    };
  };
  const field=(...pairs)=>{const set=pairs.map(([freq,gain])=>[strip(freq),gain]);return t=>set.reduce((v,[sample,w])=>v+w*sample(t),0)};
  const centre=field([8,.348],[19,.58],[42,.276],[89,.121],[218,.036],[485,.017],[1387,.013]);
  const fray=()=>field([41,.246],[94,.229],[259,.191],[732,.16],[2048,.167],[3731,.23]);
  const left=fray(),right=fray();
  const thickness=field([6,.183],[19,.384],[36,.318],[122,.162],[671,.167]);
  for(let i=0;i<width;i++){
    const t=i/(width-1);
    data.set([centre(t),left(t),right(t),thickness(t)].map(x=>Math.round(127.5+127.5*Math.min(1,Math.max(-1,x)))),4*i);
  }
  const tex=new T.DataTexture(data,width,1);
  tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true;return tex;
}

export const tornPaper=`
varying vec2 at;
uniform float moment,zoom;
uniform vec2 size,texel;
uniform sampler2D page,beetle,grain;
uniform vec4 grip,wind,alert;
float sat(float x){return clamp(x,0.,1.);}
float hash(vec2 p){
  vec3 a=fract(vec3(p.xyx)*vec3(.1113,.1031,.1477));a+=dot(a,a.zyx+28.61);
  return fract((a.x+a.y)*a.z);
}
float noise(vec2 p){
  vec2 f=fract(p),i=floor(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}
float square(float x){return x*x;}
float band(float x,float r){return exp(-square(x/r));}
float windowAt(float a,float b,float c,float d){return smoothstep(a,b,moment)-smoothstep(c,d,moment);}
float tear(vec2 p,float side){
  // Long branches at the tip of the rip, ending in a short hairline.
  vec2 h=vec2(p.x*side,p.y);
  float f=1.-smoothstep(.06,1.14,h.x);
  float k=h.y-(.56*h.x+.103*abs(sin(h.x*15.))-.054*h.x*sin(h.x*24.));
  return f*(1.-smoothstep(.005,.013+.027*f,abs(k)));
}
// Little triangular sections of the printed face twist back on themselves.
// Pin each crease to a fixed pulp line, then lift its tip with the pulling hand.
vec3 flap(vec3 pageCol,vec2 P,float x0,float y0,float pitch,float dir,float span,float L,float V,float aa,float seed){
  vec2 k=vec2((P.x-x0)*dir,P.y-y0);
  k=mat2(cos(pitch),-sin(pitch),sin(pitch),cos(pitch))*k;
  k.y*=V;
  float u=k.x/span;
  float h=k.y/L;
  float fray=.024*(noise(P*26.+seed)-.5)+.012*(noise(P*71.4)-.5);
  float turn=sin(max(0.,u)*2.54);
  float low=mix(-.57,.19,u)-.071*turn;
  float high=mix(.647,.19,u)+.12*turn;
  float a=min(min(h-low,high-h)+fray,u+.07*(h-.21));
  float edge=smoothstep(-aa,aa,a*min(span,L));
  float shadowD=min(min(h+.175-low,high-h-.111),u+.112);
  float shadow=smoothstep(-.147,.166,shadowD)*(1.-smoothstep(.754,1.18,u));
  vec3 face=mix(vec3(.605,.463,.372),vec3(.987,.923,.788),smoothstep(-.051,.334,u));
  face+=vec3(.031,.063,.145)*(1.-smoothstep(.47,.651,u));
  face*=1.-.168*smoothstep(.482,.88,u)+.083*smoothstep(.927,.973,u);
  face+=vec3(.134)*band(u-.087,.039)+.053*(hash(floor(P*280.))-.5);
  face=mix(face,vec3(1.,.975,.923),1.-smoothstep(.001,.054,min(h-low,high-h)));
  return mix(pageCol*(1.-.613*shadow),face,edge);
}
void main(){
  float t=moment,aspect=size.x/size.y;
  vec2 frame=vec2(aspect,1.)*10./zoom;
  vec2 p=(at-.5)*frame;
  float px=frame.y/size.y;
  float start=grip.x,early=grip.y,heave=grip.z,pull=grip.w;
  float open=wind.x,r=wind.y,rattle=wind.z,roar=wind.w;
  float time=moment;
  float strength=alert.z;
  vec4 cut=texture2D(grain,vec2(at.y,.5))*2.-1.;
  float seam=cut.x*.589+.031*p.y+.051*sin(p.y*3.26);
  float x=p.x-seam;
  float s=x<0.?-1.:1.;
  float hair=(s<0.?cut.y:cut.z);
  float top=.71+start*.52+early*1.3+smoothstep(3.6,4.51,t)*early*.65+(frame.y*.54-1.68)*heave;
  float bottom=.71-start*.414-early*1.01-.69*windowAt(3.577,4.513,18.02,18.68)-1.8*heave-(frame.y*.55-1.784)*pull;
  // The closing crease repairs in both directions, with the last join at the bridge.
  float last=1.-smoothstep(17.986,18.93,t);
  top=mix(.709,top,last);
  bottom=mix(.711,bottom,last);
  float torn=min(top-p.y,p.y-bottom);
  float along=smoothstep(-.02,.131,torn)*start;
  float apex=pow(smoothstep(-.003,.507+1.193*max(0.,r),torn),.56);
  float height=p.y*zoom;
  float span=2.813+.264*sin(.592*p.y+.844)+.087*p.y+.127*band(p.y+.357,1.188);
  span=clamp(span,2.047,3.24);
  float bow=.081*sin(3.5*t+p.y*.58)+.066*cos(5.251*t+p.y*1.213)+s*.033*sin(3.*p.y+3.*t);
  float taper=1.-(1.-smoothstep(.47,1.101,aspect))*.842*smoothstep(3.636,5.14/zoom,abs(p.y));
  float width=(.013*start+max(0.,r)*(span+bow*pull))*apex*taper;
  float d=abs(x)-width;
  float light=along*min(1.,.221+early*.236+2.1*r);
  float raw=light*(.127+.104*cut.a+.081*hair);
  float deckle=light*(.136+.054*hair+.061*cut.a);
  float edge=max(.012*light,raw+deckle);
  float tornEdge=d+light*hair*.037;
  float margin=d-edge;
  float curl=light*exp(-max(d,0.)*1.54);
  float fold=smoothstep(.1,.802,abs(x));
  // The printed surface is still a fully live render. Its two sides
  // flex independently around the torn margin. Preserve a rigid outer edge.
  vec2 q=p;
  float nearSeam=exp(-max(0.,d)*1.39);
  float splitFactor=mix(smoothstep(-.5,2.96,torn+.133),1.,smoothstep(.05,.97,pull));
  float travel=2.313*max(0.,r)*splitFactor*taper;
  float displace=mix(travel,width,.318*nearSeam)*mix(.994,1.,fold);
  q.x-=s*displace;
  q.x+=s*(.174*curl*sin(1.482*max(0.,d))+.019*curl*sin(4.831*p.y+s*.163));
  q.y-=s*pull*.128*sin(1.214*t+.386*s)*sat(abs(x)*.52);
  q.y+=.035*curl*sin(2.93*p.y-1.2*t);
  float theta=s*(.039*heave+.012*pull*sin(t*1.363+s*.89))*fold;
  q=mat2(cos(theta),-sin(theta),sin(theta),cos(theta))*q;
  q*=1.-.025*max(heave,pull)-.014*early*(1.-heave);
  q+=vec2(.071*sin(t*64.8)+.019*sin(t*135.765),.066*cos(t*52.741))*rattle;
  q.y+=.088*roar*nearSeam*cos(t*34.1-abs(x)*4.12);
  vec2 uv=.5+q/frame;
  vec3 scene=texture2D(page,clamp(uv,vec2(.0001),vec2(.9999))).rgb;
  // Temperature change at the alarm. Keep the amber lit windows and
  // blue canal water visible on either side of the creature.
  float dusk=.69*alert.x+.223*strength;
  float lamps=smoothstep(.663,.99,scene.r);
  vec3 night=scene*vec3(.698,.697,.91)+vec3(.042,.033,.091);
  night+=vec3(.141,.067,.021)*lamps;
  scene=mix(scene,night,dusk);
  float contact=max(0.,d);
  float crease=sin(contact*4.8+sin(3.183*p.y-.51)*1.537+1.13*cut.a);
  float ridge=cos(contact*8.29-4.247*p.y+cut.x*2.);
  scene*=1.+curl*(.121*crease+.078*ridge-.286);
  scene+=vec3(.147,.067,.038)*nearSeam*light*(.616+.327*roar);
  scene+=vec3(.219,.091,.093)*rattle*nearSeam;
  if(along>.001&&abs(d)<2.676){
    float fiber=hash(floor(p*vec2(194.,457.)))-.5;
    float pulp=noise(p*vec2(12.1,61.));
    float back=noise(p*vec2(29.,9.1))-.5;
    vec3 sheet=mix(vec3(.696,.543,.444),vec3(.938,.865,.739),smoothstep(.018,.134,edge-d));
    sheet+=.082*(pulp-.5)+.076*back+.083*fiber;
    sheet+=vec3(.033,.068,.141)*max(0.,-s);
    // A bevel, dyed fibres, the unprinted back and a feathered white core.
    float frayed=max(margin,0.);
    scene*=1.-.545*exp(-frayed*14.6)*along;
    scene+=vec3(.377,.248,.186)*band(frayed-.179,.097)*curl;
    float ply=smoothstep(-px,px,raw-d+light*(pulp-.54)*.048);
    vec3 lip=mix(sheet,vec3(.991,.968,.893)+.05*back+.064*fiber,ply);
    scene=mix(scene,lip,(1.-smoothstep(-px,px,margin+(pulp-.5)*.04*light))*along);
    float caught=tear(vec2(x,p.y-top),s)+tear(vec2(x,bottom-p.y),s);
    scene=mix(scene,vec3(.992,.942,.843),caught*start*.78*(1.-pull));
  }
  // The world has no scenery behind the paper. The only marks in white
  // space are soft contact shadows cast by the page and by the creature.
  float side=1.-smoothstep(-px,px,tornEdge);
  float voidMask=along*side;
  float paperShadow=light*exp(-max(0.,-tornEdge)*5.74)*(.15+.078*s);
  vec3 stock=vec3(1.)-vec3(.882,.966,1.)*paperShadow;
  vec3 result=mix(scene,stock,voidMask);
  if(d>-.481&&d<2.417&&along>0.&&open>.094){
    // Space the folds unevenly, keeping the hands free to curl around the two big ones.
    float cell=floor((p.y+.758+s*.19)/1.82);
    float seed=91.+cell*73.+s*47.;
    float k=hash(vec2(seed,179.7));
    float a=cell*1.82-s*.19+.177*(k-.385);
    float flip=(k>.475?1.:-1.);
    float phase=mix(-.412,.46,k)+.063*sin(moment*5.34+seed)*pull;
    float cL=mix(.361,.964,hash(vec2(seed,2.17)));
    float cW=cL*(.664+.273*sin(9.21*k)+.045*cos(4.18*t+seed));
    float peak=mix(0.,1.,smoothstep(.104,.486,open))*smoothstep(.051,.8,min(top-a,a-bottom));
    if(peak>.001){
      float u=.5+a/frame.y;
      float mid=(texture2D(grain,vec2(u,.5)).x*2.-1.)*.589+.031*a+.051*sin(a*3.26);
      float hanger=clamp(2.813+.264*sin(.592*a+.844)+.087*a+.127*band(a+.357,1.188),2.047,3.24);
      hanger+=pull*(.081*sin(3.5*t+a*.58)+.066*cos(5.251*t+a*1.213)+s*.033*sin(3.*a+3.*t));
      float tuck=pow(smoothstep(-.003,.507+1.193*max(0.,r),min(top-a,a-bottom)),.56);
      float narrow=1.-(1.-smoothstep(.47,1.101,aspect))*.842*smoothstep(3.636,5.14/zoom,abs(a));
      float x0=mid+s*(.084+(.013*start+max(0.,r)*hanger)*tuck*narrow);
      result=flap(result,p,x0,a,phase,s,cW*peak,cL*peak,flip,px,seed);
    }
  }
  if(t>1.61&&t<18.12&&abs(p.x)<6.1&&abs(p.y)<5.729){
    vec2 coord=p/vec2(12.2,11.48)+.5;
    vec4 bug=texture2D(beetle,coord);
    float front=smoothstep(.798,.982,bug.a);
    float face=smoothstep(.442,.556,bug.a)*windowAt(5.513,6.317,14.727,15.886);
    float emerges=max(front,face);
    float occlusion=mix(voidMask,1.,emerges);
    float opacity=smoothstep(.106,.227,bug.a)*occlusion;
    float drop=textureLod(beetle,coord+vec2(-.007,.015),log2(.025/texel.x)).a;
    float blur=smoothstep(.047,.697,drop)*mix(voidMask,1.,heave*.784);
    float outline=1.;
    vec2 dir=vec2(1.,0.);
    for(int j=0;j<8;j++){
      dir=mat2(.7071,.7071,-.7071,.7071)*dir;
      float alpha=texture2D(beetle,coord+dir*texel*1.726).a;
      outline=min(outline,alpha);

    }
    result*=1.-vec3(.341,.397,.378)*blur*early;
    vec3 lit=bug.rgb;
    float blink=smoothstep(2.882,5.797,t);
    float eyes=smoothstep(.471,.951,lit.r)*smoothstep(.263,.63,lit.g);
    lit=mix(lit*mix(.298,1.,eyes),lit,blink);
    lit*=1.-.449*(1.-smoothstep(0.,.251,outline));
    lit*=1.-.312*(1.-emerges)*exp(-max(0.,-tornEdge)*5.1);
    result=mix(result,lit,opacity);
  }
  // Stitch the two closed lips together, starting at the outer ends.
  // Both knots of a stitch track a shared, sampled centreline.
  if(t>17.438&&t<19.581&&abs(p.x)<1.386){
    float row=.712+.435*floor((p.y-.712)/.435+.5);
    float center=(texture2D(grain,vec2(.5+row/frame.y,.5)).x*2.-1.)*.589+.031*row+.051*sin(3.26*row);
    float f=abs(row-.712)/(.5*frame.y+(row<.712?.712:-.712));
    float startAt=17.565+.997*(1.-f);
    float timer=t-startAt;
    float ends=min(1.,smoothstep(-.16,.178,max(row-top,bottom-row)));
    float k=smoothstep(0.,.159,timer)*ends*(1.-smoothstep(.489,1.005,timer));
    if(k>0.){
      float tilt=.113*sin(29.41*row);
      vec2 a=vec2(p.x-center,p.y-row);
      a=mat2(cos(tilt),-sin(tilt),sin(tilt),cos(tilt))*a;
      a.x+=.048*cos(17.*row);
      float u=abs(a.x);
      float q=.258+.059*cos(8.471*row);
      float pullT=smoothstep(0.,.19,timer);
      float stitch=abs(abs(a.y)-.106*u/q);
      float extent=u-(q+.183*(1.-pullT));
      float shadow=max(extent,abs(abs(a.y+.047)-.106*u/q));
      float hole=length(vec2(extent,abs(a.y)-.106));
      float shine=band(timer-.146,.107);
      result*=1.-.72*k*(1.-smoothstep(.023,.094,hole));
      result*=1.-.552*k*(1.-smoothstep(.021,.078,shadow));
      float mask=max(extent,stitch);
      vec3 gold=mix(vec3(.774,.333,.101),vec3(1.,.873,.428),1.-smoothstep(.012,.032,stitch));
      result=mix(result,gold,k*(1.-smoothstep(.034-px,.034+px,mask)));
      result+=vec3(1.,.705,.253)*shine*(.34+.33*band(mask,.149))*band(u,.417)*k;
    }
  }
  gl_FragColor=vec4(result,1.);
}
`;
