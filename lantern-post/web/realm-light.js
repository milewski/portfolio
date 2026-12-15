// All visible surfaces come from the two Blender takes. These materials
// control the glass, shutters, water, depth haze and the change of light
// as Kite crosses the tide mirrors.
export const realmVertex=`
  attribute vec4 _lamp;
  varying vec3 p,n,dye,light;
  varying vec3 local;
  uniform float flip;
  void main() {
    vec4 origin=modelMatrix*vec4(position,1.);
    p=origin.xyz;
    n=mat3(modelMatrix)*normal;
    n.z*=flip;p.z*=flip;
    local=position;
    dye=pow(max(color.rgb,vec3(.00001)),vec3(.45455));
    light=vec3(floor(_lamp.x*255.+.5),_lamp.yz);
    gl_Position=projectionMatrix*viewMatrix*origin;
  }
`;
const common=`
  const float tau=6.28318531;
  float noise2(vec2 xy){
    vec3 k=fract(vec3(xy.xyx)*vec3(.1031,.11369,.13787));
    k+=dot(k,k.yzx+19.19);
    return fract((k.x+k.y)*k.z);
  }
  float rule(float v,float w){
    float d=abs(fract(v+.5)-.5),a=max(fwidth(v),.001);
    return 1.-smoothstep(w-a*.5,w+a*.5,d);
  }
  float ring(float d,float r,float w){
    return 1.-smoothstep(0.,w,abs(d-r));
  }
  vec3 haze(vec3 eye){
    float rise=clamp(eye.z+.011,0.,1.);
    vec3 morning=mix(vec3(.094,.323,.59),vec3(.58,.251,.566),
         .5-.5*cos(eye.x*4.+eye.y*1.77));
    vec3 col=mix(morning,vec3(.047,.101,.293),smoothstep(-.26,.386,rise));
    col=mix(col,vec3(.023,.044,.139),smoothstep(.25,.91,rise));
    float lens=pow(max(dot(eye,normalize(vec3(.293,.944,.278))),0.),34.);
    float next=pow(max(dot(eye,normalize(vec3(.41,-.91,.28))),0.),29.);
    return col+vec3(.81,.263,.19)*lens+vec3(.637,.38,.223)*next;
  }
`;

export const realmFragment=`
  varying vec3 p,n,dye,light,local;
  uniform float time,flip,stamp,wire;
  uniform vec4 rings;
  uniform float lastRing;
`+common+`
  void main(){
    vec3 eye=cameraPosition;eye.z*=flip;
    vec3 N=normalize(n),V=normalize(eye-p);
    float z=length(eye-p);
    if(dot(N,V)<0.)N=-N;
    float kind=light.x,power=light.y,seed=light.z;
    int mode=int(kind+.5);
    if(p.z<-.17&&mode!=6)discard;
    float clock=time*tau/48.;
    float F=pow(1.-max(0.,dot(N,V)),3.);
    vec3 atmosphere=haze(-V);
    if(mode==6){
      // The aurora lives on the inside of the native sky dome.
      vec2 xy=vec2(atan(-V.x,-V.y),asin(clamp(-V.z,-1.,1.)));
      float wisp=.57+.21*sin(xy.x*6.-clock)+.137*cos(xy.x*13.+clock);
      float pulse=max(.0,1.-abs(xy.y-wisp)*4.);
      float ripple=.5+.5*sin(41.*xy.x+2.35*sin(xy.x*5.+clock*2.)-6.*xy.y);
      vec3 col=atmosphere+mix(vec3(.015,.219,.225),vec3(.152,.052,.195),
          sin(4.*xy.x)*.5+.5)*pulse*pulse*(.46+.383*ripple);
      vec2 uv=xy*vec2(122.,135.);
      vec2 star=fract(uv)-.5;
      float k=noise2(floor(uv));
      col+=vec3(.39,.58,.81)*smoothstep(.958,1.,k)*(1.-smoothstep(.02,.179,length(star)))
          *(.7+.3*sin(clock*5.+k*114.))*smoothstep(.12,.5,-V.z);
      gl_FragColor=vec4(col,0.);
      return;
    }
    if(mode==7){
      float u=local.z;
      float gap=1.-smoothstep(-11.,8.,u);
      if(u<4.&&fract(u*.394)<.031+.479*gap)discard;
      vec3 col=mix(dye,vec3(1.,.937,.774),smoothstep(-6.,19.,u));
      gl_FragColor=vec4(col,.73);
      return;
    }
    vec3 lacquer=mix(vec3(.268,.329,.555),vec3(1.12,1.171,1.396),
         .5+.5*dot(N,normalize(vec3(-.594,-.601,.889))));
    vec3 gleam=mix(vec3(.04,.565,.891),vec3(.882,.115,.48),.5+.5*N.x);
    float wave=.5+.5*sin(p.y*.177+.521*p.x+1.25);
    float strip=.5+.5*sin(.55*p.z+sin(p.y*.531));
    vec3 reflection=mix(vec3(.005,.079,.152),vec3(.275,.035,.124),wave);
    vec3 col=dye*lacquer+F*gleam*.204+reflection*(.143+.451*strip);
    float glow=0.;
    if(mode==1){
      vec3 refl=reflect(-V,N);
      float spec=pow(max(dot(refl,normalize(vec3(-.78,.12,.64))),.0),24.);
      col+=.31*spec+.105*haze(refl)+.066*gleam*(.5+.5*sin(p.z*1.2));
    }
    if(mode==3&&abs(N.z)<.32){
      float axis=abs(N.x)>.72?p.y:p.x;
      vec2 unit=vec2(axis*(1.19+seed*.69),p.z*1.381);
      vec2 xy=floor(unit);
      float pilot=noise2(xy+floor(seed*73.));
      float on=smoothstep(.4,.65,pilot+.145*sin(clock*2.+pilot*61.+seed));
      vec2 q=abs(fract(unit)-.5);
      vec2 aa=fwidth(unit)*.5;
      vec2 mask=1.-smoothstep(vec2(.337,.293)-aa,vec2(.337,.293)+aa,q);
      float window=mask.x*mask.y;
      float bars=max(rule(unit.x*.25,.017),rule(unit.y*.25,.023));
      float shade=.63+.37*noise2(vec2(xy.y,seed));
      vec3 lamp=mix(vec3(.194,.587,.887),vec3(.986,.682,.482),
             smoothstep(.731,.854,noise2(floor(xy/vec2(2.,5.))+seed)));
      lamp=mix(lamp,vec3(.588,.343,.964),step(.87,seed));
      float screen=window*on*shade;
      col*=.735-.276*bars;
      col+=screen*lamp*(.514+.201*strip)+.041*lamp*bars;
      glow=.247*screen;
    }
    if(mode==2||mode==5||mode==17||mode==19||mode==21){
      float gain=power;
      vec3 tone=dye;
      if(mode==5||mode==19){
        float u=p.z*(mode==5?.257:.693)+clock*(mode==5?5.:7.)/tau+seed*26.;
        gain*=.29+.95*pow(fract(u),3.);
        if(mode==19){
          vec2 pix=vec2(p.x+p.y,p.z)*vec2(13.,9.);
          gain*=step(.362,noise2(floor(pix+vec2(.0,time*2.))));
        }
      }
      if(mode==21)gain*=.58+.38*sin(seed*226.+clock*6.);
      if(mode==17){
        int index=int(seed*255.+.5);
        float visited=index==1?rings.x:index==2?rings.y:index==3?rings.z:index==4?rings.w:lastRing;
        tone=mix(dye,vec3(1.,.65,.24),visited);
        gain*=.716+.117*sin(clock*9.+p.x+p.z);
      }
      col=tone*(.236+.891*gain)+vec3(.053,.062,.063)*gain;
      glow=gain;
    }
    if(mode==15){
      float pulse=.5+.5*cos(clock*3.+local.z*.84);
      col=mix(vec3(.026,.091,.323),vec3(.044,.409,.603),F+.135*pulse);
      col+=smoothstep(.81,1.,F)*vec3(.24,.91,1.);
      col+=.039*rule(local.z*3.45-.58*time,.086);
      glow=.195+.54*F;
    }
    if(mode==16){
      col=dye*(.251+.71*power)+gleam*.32+.25*F;
      glow=.413*power+.191*F;
    }
    if(mode==18){
      vec2 circle=vec2(local.x,local.z-3.86);
      float r=length(circle),a=atan(circle.x,circle.y+.00001);
      vec2 polar=vec2(a/tau,1./max(.24,r));
      float arc=rule(polar.y*9.+time,.044);
      float stripe=rule(polar.x*24.+.43*polar.y-.48*sin(clock),.031);
      float tunnel=.37*arc+.13*stripe;
      col=mix(vec3(.249,.073,.292),dye*.69,smoothstep(.21,1.29,r));
      col+=tunnel*dye+vec3(.158,.234,.268)*ring(r,3.978,.37);
      float focus=1.-smoothstep(.21,2.26,r);
      col=mix(col,vec3(1.,.916,.76),focus);
      glow=.52+.421*focus+.231*arc;
    }
    float mist=1.-exp(-pow(z*(.01142+.0023*(1.-clamp(p.z*.036,0.,1.))),1.893));
    if(mode==21)mist*=.14;
    mist*=1.-min(.44,.331*glow);
    col=mix(col,atmosphere,mist);
    col+=.026*gleam*max(0.,1.-p.z*.229);
    if(wire>.5)col=.4*col+vec3(.686,.517,.131);
    gl_FragColor=vec4(col,glow*(1.-mist));
  }
`;

export const seaFragment=`
  uniform sampler2D mirror;
  uniform vec2 pitch;
  uniform float time;
  varying vec3 p;
`+common+`
  void main(){
    vec2 uv=gl_FragCoord.xy*pitch;
    vec3 V=normalize(cameraPosition-p);
    float z=length(cameraPosition-p);
    float t=time*.91;
    vec2 current=vec2(sin(3.*p.y+.71*p.x+t)+.52*cos(-6.*p.y+p.x-t*.583),
      sin(8.*p.x+7.22*p.y-t*.814)+cos(-11.*p.y+2.41*p.x-t*.928));
    vec2 d=vec2(.0016,.0059)*current*min(1.,9./z);
    vec3 c=texture2D(mirror,clamp(uv+d,.001,.999)).rgb;
    vec3 r=texture2D(mirror,clamp(uv-d,.001,.999)).rgb;
    float angle=pow(1.-clamp(V.z,0.,1.),2.);
    vec3 reflection=mix(r,c,.62)*vec3(.654,.825,.94);
    vec3 col=mix(vec3(.013,.124,.236),reflection,.566+.42*angle);
    vec2 grid=p.xy/2.75;
    float line=max(rule(grid.x,.008),rule(grid.y,.008));
    float moving=pow(.5+.5*sin(p.y*.66-t*1.993+p.x*.138),4.);
    float fade=1.-smoothstep(17.,62.,z);
    col+=vec3(.031,.315,.426)*line*(.421+.456*moving)*fade;
    vec2 tile=floor(grid);
    float seq=noise2(tile);
    float scan=rule(grid.x*4.,.025)*smoothstep(.972,.988,seq);
    col+=scan*.44*vec3(.245,.535,.82)*fade*moving;
    float lane=ring(abs(p.x),4.539,.1)*smoothstep(.3,.39,fract(p.y*.281-time*.72));
    col+=vec3(.023,.639,.626)*lane*fade;
    col+=.34*vec3(.16,.874,.742)*pow(max(0.,1.-abs(p.x)*.21),4.)*moving*fade;
    gl_FragColor=vec4(col,.163*line*fade+.493*lane*fade);
  }
`;

export const kiteVertex=`
  attribute vec3 pigment;
  attribute vec4 properties;
  uniform float flip;
  varying vec3 p,n,dye;
  varying vec2 parts;
  #include <morphtarget_pars_vertex>
  void main(){
    vec3 transformed=position,objectNormal=normal;
    #include <morphtarget_vertex>
    #include <morphnormal_vertex>
    vec4 origin=modelMatrix*vec4(transformed,1.);
    p=origin.xyz;
    n=mat3(modelMatrix)*objectNormal;
    p.z*=flip;n.z*=flip;
    dye=pigment;parts=properties.yz;
    gl_Position=projectionMatrix*viewMatrix*origin;
  }
`;
export const kiteFragment=`
  uniform float flip;
  varying vec3 p,n,dye;
  varying vec2 parts;
  void main(){
    vec3 eye=cameraPosition;eye.z*=flip;
    vec3 N=normalize(n),V=normalize(eye-p);
    float rim=pow(max(0.,1.-abs(dot(N,V))),2.62);
    float sky=.5+.5*dot(N,normalize(vec3(-.72,-.44,.98)));
    vec3 base=dye*(.52+.48*parts.y/255.);
    vec3 col=base*mix(vec3(.386,.493,.72),vec3(1.04,1.064,1.105),sky);
    col+=rim*mix(vec3(.07,.887,1.),vec3(1.,.183,.48),smoothstep(-.097,.249,N.x))*.411;
    col+=vec3(.021,.106,.148)*(.85-.623*N.z);
    gl_FragColor=vec4(col,.17*rim);
  }
`;
export const quadVertex=`
  varying vec2 v;
  void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}
`;
export const haloFragment=`
  uniform sampler2D image;
  varying vec2 v;
  uniform vec2 axis;
  uniform bool pick;
  vec3 readTap(vec2 p){
    vec4 s=texture2D(image,p);
    return s.rgb*(pick?s.a:1.);
  }
  void main(){
    vec3 sum=readTap(v)*.198;
    for(int i=1;i<5;i++){
      float n=float(i);
      float w=.198*exp(-.113*n*n);
      sum+=(readTap(v+n*axis)+readTap(v-n*axis))*w;
    }
    gl_FragColor=vec4(sum,1.);
  }
`;
export const finishFragment=`
  uniform sampler2D image,bloom;
  uniform vec2 pitch,outPitch;
  uniform float flash,pass,halo;
  varying vec2 v;
  void main(){
    vec2 uv=v-.5;
    vec2 d=.341*outPitch;
    vec3 center=texture2D(image,v).rgb;
    vec3 sum=texture2D(image,v+d).rgb+texture2D(image,v-d).rgb;
    sum+=texture2D(image,v+vec2(-d.x,d.y)).rgb+texture2D(image,v+vec2(d.x,-d.y)).rgb;
    vec3 col=mix(center,sum*.25,smoothstep(1.04,1.5,outPitch.y/pitch.y)*.85);
    vec3 soft=texture2D(bloom,v).rgb;
    col+=soft*halo;
    col=(col-.25)*1.051+.26;
    col*=1.-.39*dot(uv,uv);
    col+=pass*pow(min(1.,dot(uv,uv)*2.52),2.)*vec3(.282,.436,.389);
    col=mix(col,vec3(.632,.938,1.),flash);
    gl_FragColor=vec4(col,1.);
  }
`;
