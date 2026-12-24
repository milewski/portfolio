// Surface treatment for the Blender paper stage. The silhouettes, bone
// weights, corners of the tear and all object tracks come from the GLBs.
import * as T from 'three';

const vertex=`
  #include <morphtarget_pars_vertex>
  #include <skinning_pars_vertex>
  #ifdef FROM_QUAY
  attribute vec3 pigment;
  attribute vec4 properties;
  #endif
  varying vec2 paper;
  varying vec3 n,here,swatch;
  varying float kind;
  void main(){
    vec3 transformed=position,objectNormal=normal;
    #include <morphtarget_vertex>
    #include <morphnormal_vertex>
    #include <skinbase_vertex>
    #include <skinnormal_vertex>
    #include <skinning_vertex>
    vec4 v=modelViewMatrix*vec4(transformed,1.);
    here=(modelMatrix*vec4(transformed,1.)).xyz;
    n=normalMatrix*objectNormal;
    paper=(uv*vec2(1.,-1.)+vec2(-.5,.5))*80.;
    swatch=vec3(.0);kind=0.;
    #ifdef FROM_QUAY
    swatch=pigment;
    kind=properties.x;
    #endif
    gl_Position=projectionMatrix*v;
  }`;
const grain=`
  float sat(float x){return clamp(x,0.,1.);}
  float sq(float x){return x*x;}
  float hash(vec2 p){
    vec3 a=fract(vec3(p.xyx)*vec3(.103,.0973,.1099));
    a+=dot(a,a.zyx+17.341);return fract((a.x+a.z)*a.y);
  }
  float noise(vec2 p){
    vec2 a=floor(p),f=fract(p);f*=f*(3.-2.*f);
    return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),mix(hash(a+vec2(0,1)),hash(a+1.),f.x),f.y);
  }`;
const surface=`
  uniform float t,alarm,style,shock;
  uniform vec3 dye;
  varying vec3 n,here,swatch;
  varying float kind;
  ${grain}
  void main(){
    vec3 N=normalize(n);
    if(N.z<0.)N=-N;
    vec3 c=dye;
    int k=int(style+.5);
    #ifdef FROM_QUAY
    c=swatch;
    k=kind==11.?4:kind==3.?7:0;
    #endif
    vec3 key=normalize(vec3(-.557,.81,.597));
    vec3 gold=normalize(vec3(.787,.452,-.418));
    float a=max(0.,dot(key,N)),back=max(dot(N,gold),0.);
    float blue=max(0.,dot(N,normalize(vec3(-.594,-.076,-.428))));
    float spec=pow(max(0.,dot(N,normalize(key+vec3(0.,0.,1.)))),34.);
    float graze=pow(1.-sat(N.z),3.);
    vec3 daylight=vec3(.596,.562,.781)+vec3(.511,.521,.308)*a+.071*N.y;
    daylight+=vec3(.078,.048,.017)*max(0.,-N.y);
    vec3 base=c*daylight;
    float wet=smoothstep(17.03,17.32,t)-smoothstep(19.11,19.824,t);
    float skin=float(k==1||k==2);
    base+=spec*(.094+.112*wet)*skin*vec3(.764,.885,1.);
    if(k==1)base+=.052*smoothstep(1.141,4.226,here.z)*vec3(.833,.98,1.);
    if(k==3)base+=spec*.198;
    base+=vec3(.676,.303,.12)*back*back*(.64+.353*c);
    base+=vec3(.077,.249,.317)*blue*blue;
    base+=graze*mix(vec3(.169,.201,.294),vec3(.847,.409,.195),back)*.716;
    base*=1.-.263*pow(1.-sat(N.z),6.);
    if(k==4)base=c*(.85+.216*a);
    if(k==5)base=c*(.79+.216*a)+spec*.071;
    if(k==6)base=c*vec3(1.13,1.07,.98)+spec*.055;
    if(k==7)base=c*1.117+.061;
    if(k==8)base=c*(.789+.34*a)+.346*graze+.19*spec;
    if(k==9)base=c*(.487+.773*a+.463*abs(N.x))+.249*spec+vec3(.286,.121,.055)*graze;
    base+=.097*shock;
    float lamp=smoothstep(3.373,4.875,t);
    float iris=float(k==6||k==5||k==7);
    base*=mix(mix(vec3(.138,.199,.342),vec3(1.07,.927,.655),iris),vec3(1.),lamp);
    base+=vec3(.738,.386,.096)*iris*(1.-lamp)*.215;
    // A little reflected water dances over the lower half of the mantle.
    if(k<3)base+=vec3(.019,.056,.069)*sin(5.6*here.z+.477*here.x+.792*sin(t*5.1+here.y*1.81)+3.59*t)*(1.-smoothstep(-4.,-.2,here.z));
    gl_FragColor=vec4(base,1.);
  }`;
const printed=`
  uniform sampler2D live;
  uniform vec2 extent;
  uniform float t,style,alarm,shock,damage,curtain;
  varying vec2 paper;
  varying vec3 n,here;
  ${grain}
  void main(){
    vec2 st=paper/extent+.5;
    vec3 picture=texture2D(live,clamp(st,.0005,.9995)).rgb;
    float lamps=smoothstep(.626,.894,picture.r);
    vec3 deep=picture*vec3(.521,.506,.76)+vec3(.023,.027,.105);
    deep+=lamps*vec3(.121,.062,.022);
    picture=mix(picture,deep,.922*alarm);
    // The ink rolls across the quay on manual replays outside the loading
    // window. At the cut the whole surface is wet. No camera flash.
    if(curtain>0.){
      float d=length((st-.5)*vec2(1.431,1.));
      float f=noise(paper*1.41)+.33*noise(paper*7.79);
      float flow=smoothstep(.007,.282,1.491*curtain-d-.211*f);
      vec3 wash=mix(vec3(.045,.067,.148),vec3(.109,.169,.271),f*.6+.319*exp(-d*6.));
      picture=mix(picture,wash,flow);
    }
    float grain=noise(paper*vec2(42.,71.))-.5;
    float gap=length(paper*vec2(1.,.093));
    float ridge=sin(gap*9.72+2.13*noise(paper*3.2));
    float gloom=damage*exp(-gap*1.924)*smoothstep(.014,.083,abs(here.x-paper.x));
    float shadow=smoothstep(1.,.0,clamp(abs(paper.x)*.612,0.,1.));
    float d=t<3.522?.59+.368*smoothstep(1.93,2.9,t):1.;
    float seam=abs(here.x-paper.x);
    float strength=damage*smoothstep(.011,.179,seam);
    if(t>5.&&t<20.631)strength=1.;
    float angle=sat(dot(normalize(n),vec3(.138,.673,.726)));
    if(style>.5){
      vec3 cotton=mix(vec3(.857,.692,.577),vec3(.997,.947,.822),.284+.638*angle);
      if(style>1.5)cotton=vec3(.98,.964,.901);
      if(style>2.5)cotton=vec3(.587,.368,.251)+vec3(.291,.346,.402)*angle;
      cotton+=.113*grain+.096*(hash(floor(paper*315.))-.5);
      picture=mix(picture,cotton,strength*d);
    }else{
      picture*=1.+gloom*(.19*ridge+.052*grain-.56);
      picture+=vec3(.227,.107,.037)*gloom;
    }
    picture+=vec3(.097,.046,.069)*shock;
    gl_FragColor=vec4(picture,1.);
  }`;
const rim=`
  uniform sampler2D film,zbuf;
  uniform vec2 pitch,extent;
  uniform float t,damage,shock;
  varying vec2 v;
  ${grain}
  void main(){
    vec2 p=(v-.5)*extent;
    vec3 color=texture2D(film,v).rgb;
    float z=texture2D(zbuf,v).x;
    float ink=0.,occlusion=0.;
    float silhouette=0.;
    vec2 a=vec2(1,0);
    float u=max(1.,.013/(pitch.y*extent.y));
    for(int j=0;j<6;j++){
      float here=texture2D(zbuf,v+a*pitch*u).r;
      ink=max(ink,smoothstep(.0023,.016,here-z));
      silhouette=max(silhouette,smoothstep(.019,.139,here-z));
      vec2 sampleUV=v+(vec2(-.138,.189)+a*.225)/extent;
      float shadow=z-texture2D(zbuf,sampleUV).r;
      occlusion+=smoothstep(.008,.068,shadow)/6.;
      a=mat2(.5,-.866,.866,.5)*a;
    }
    vec3 tinted=color*vec3(.80,.828,.889);
    if(z>.975){
      float chirp=noise(p*vec2(2.58,6.43)+vec2(t*.114,0.));
      color=vec3(1.,.981,.922)+vec3(.023,.033,.037)*chirp;
    }
    color*=1.-damage*vec3(.258,.294,.291)*occlusion;
    color=mix(color,color*vec3(.413,.428,.504),damage*(.583*ink+.399*silhouette));
    gl_FragColor=vec4(color,1.);
  }`;
const swatches={skin:1,web:2,enamel:3,ink:4,pupil:5,iris:6,opal:7,spray:8,gold:9,star:7};
export function plate(paper){
  const layers=new T.WebGLRenderTarget(2,2,{depthTexture:new T.DepthTexture(2,2)});
  const u={live:{value:paper.texture},film:{value:layers.texture},zbuf:{value:layers.depthTexture},
    t:{value:-1},extent:{value:new T.Vector2()},pitch:{value:new T.Vector2()},alarm:{value:0},curtain:{value:0},damage:{value:0},shock:{value:0}};
  const cache=new Map();
  function material(m,prop=false){
    const key=prop?'quay':m.name;
    if(cache.has(key))return cache.get(key);
    const {tone,finish}=m.userData;
    const cut={page:0,margin:1,deckle:2,fold:3}[finish];
    const style=cut??swatches[finish]??0;
    const dye=new T.Color('#'+(tone||'ffe7c8')).convertLinearToSRGB();
    const mat=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:cut==null?surface:printed,
      uniforms:{...u,style:{value:style},dye:{value:dye}},side:T.DoubleSide,blending:T.NoBlending,
      defines:prop?{FROM_QUAY:1}:{}});
    cache.set(key,mat);return mat;
  }
  const finish=new T.ShaderMaterial({uniforms:u,blending:T.NoBlending,depthWrite:false,depthTest:false,
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:rim});
  const scene=new T.Scene(),cam=new T.Camera();
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),finish);
  quad.frustumCulled=false;scene.add(quad);
  return {u,material,layers,scene,cam};
}
