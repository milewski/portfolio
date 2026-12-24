// Light in the lock comes from the town lamps, light on the other shore
// comes from the harbor. The alpha of the inner pass marks reflected rays.
const grain=`
  float hash(vec2 p){
    vec3 h=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
    h+=dot(h,h.yxz+33.33);
    return fract((h.x+h.y)*h.z);
  }
  float noise(vec2 p){
    vec2 k=floor(p),b=fract(p);b=b*b*(3.-2.*b);
    return mix(mix(hash(k),hash(k+vec2(1,0)),b.x),mix(hash(k+vec2(0,1)),hash(k+1.),b.x),b.y);
  }
  float sq(float x){return x*x;}
  float band(float x,float edge,float width){return 1.-smoothstep(edge,edge+width,abs(x));}
  const float tau=6.28318530718;
  const vec3 ice=vec3(.106,.873,1.);
  const vec3 sunrise=vec3(1.,.475,.147);
`;

// The virtual city and its inverted image share vertex buffers and draw
// calls. A per-fragment water pass below ripples only the reflected rays.
export const cityVertex=`
  attribute vec4 _lamp;
  varying vec3 tint,n,p;
  varying vec4 lamp;
  varying float flip;
  void main(){
    vec4 loc=modelMatrix*vec4(position,1.);
    p=loc.xyz;
    n=mat3(modelMatrix)*normal;
    tint=mix(12.92*color.rgb,1.055*pow(color.rgb,vec3(.416666667))-.055,step(vec3(.0031308),color.rgb));
    lamp=_lamp;
    flip=gl_InstanceID==0?1.:-1.;
    loc.z*=flip;
    gl_Position=projectionMatrix*viewMatrix*loc;
  }
`;
export const cityFragment=`
  varying vec3 tint,n,p;
  varying vec4 lamp;
  varying float flip;
  uniform float tick,side,wire;
  `+grain+`
  vec3 sky(vec3 ray,float phase){
    vec2 q=vec2(atan(ray.x,ray.y),asin(clamp(ray.z,-1.,1.)));
    float k=q.y+.048;
    vec3 horizon=mix(vec3(.979,.497,.671),vec3(.43,.289,.702),smoothstep(-.012,.148,k));
    vec3 color=mix(horizon,vec3(.102,.081,.319),smoothstep(.082,.314,k));
    color=mix(color,vec3(.034,.047,.157),smoothstep(.185,.547,k));
    float mist=noise(q*vec2(7.,25.)+vec2(sin(phase)*.168,.17*sin(phase*2.)));
    float wave=q.y-.21-.033*sin(q.x*13.+phase)-.094*sin(q.x*3.8-.8)-.031*mist;
    color+=vec3(.096,.413,.562)*(.28+.72*mist)*exp(-abs(wave)*17.);
    vec2 dust=q*vec2(42.,36.);
    vec2 star=floor(dust);
    float f=hash(star);
    float blink=.41+.59*sq(cos(tau*f+phase*3.));
    vec2 nearest=fract(dust)-.2-.6*vec2(hash(star+.32),hash(star+4.2));
    color+=blink*step(.76,f)*band(length(nearest),.008,.056+fwidth(dust.x)*.39)*smoothstep(.003,.13,k);
    return color;
  }
  void main(){
    if(p.z<0.)discard;
    float kind=floor(lamp.x*255.+.5);
    vec3 eye=cameraPosition;eye.z*=flip;
    vec3 ray=normalize(p-eye);
    vec3 N=normalize(n);
    float stage=tick*tau/48.;
    float seed=tau*lamp.z;
    float pulse=.5+.5*sin(seed+stage*6.);
    float d=length(p.xy);
    float light=max(.0,dot(N,normalize(vec3(-.667,.334,.867))));
    float fill=dot(N,vec3(.582,-.697,.462))*.5+.5;
    vec3 base=tint;
    vec3 c=base*(.558+.472*light+.264*fill)+vec3(.029,.022,.054);
    vec3 sun=vec3(-10.47,71.,6.17);
    vec3 toMoon=normalize(sun-eye);
    float radius=length((p-eye)-dot(p-eye,toMoon)*toMoon)/max(.01,length(p-eye))*length(sun-eye);
    float dawn=exp(-max(0.,radius-6.)*.238)*step(.0,dot(toMoon,ray));
    if(kind==6.){
      c=sky(ray,stage);
      c+=dawn*vec3(.439,.273,.044);
    }else if(kind==7.){
      c=mix(vec3(1.,.237,.44),vec3(1.,.695,.307),smoothstep(.1,7.,p.z));
      c=mix(c,vec3(1.,.959,.686),smoothstep(6.97,12.22,p.z));
    }else if(kind==8.){
      c=mix(vec3(.49,.51,.864),base,.622+.378*cos(stage*5.+seed));
    }else{
      float lampPower=lamp.y;
      if(kind==3.)lampPower*=.653+.347*smoothstep(.26,.89,pulse);
      if(kind==4.)lampPower*=.589+.411*cos(stage*9.+length(p)*2.);
      if(kind==5.){
        float run=sin(stage*31.+p.z*8.+p.y*137.);
        lampPower*=.53+.421*smoothstep(.02,1.,run);
      }
      if(kind==11.)lampPower*=.693+.286*sin(5.*stage+seed);
      c=mix(c,base*(.98+lampPower*.09)+vec3(.019,.013,.021),lampPower);
      if(kind==1.)c+=base*.243*pow(abs(dot(N,ray)),3.);
      if(kind==12.)c=mix(c,vec3(.66,.51,.884),smoothstep(26.,115.,d)*.632);
      if(kind==0.||kind==1.){
        float shimmer=(1.-smoothstep(.1,1.48,p.z))*(.562+.438*cos(p.x*3.1+p.y*4.+stage*7.));
        c+=vec3(.023,.122,.201)*shimmer;
        vec3 sunEdge=vec3(.38,.074,.181)*clamp(-N.x+.51*N.z,0.,1.);
        c+=sunEdge*(.35+.65*dawn)*smoothstep(4.,11.,d);
        float beacon=max(0.,1.-distance(p,vec3(.533,14.22,3.51))*.344);
        c+=vec3(.054,.49,.736)*sq(beacon);
      }
      float haze=smoothstep(9.,58.,d)*.6;
      if(kind==12.)haze*=.323;
      vec3 fog=mix(vec3(.273,.226,.569),vec3(.877,.417,.579),dawn);
      c=mix(c,fog,haze*(1.-lampPower*.788));
      c+=dawn*vec3(.218,.073,.036)*smoothstep(7.,28.,d);
    }
    if(kind==13.){
      float rim=pow(max(0.,1.-abs(dot(ray,N))),3.6);
      float top=clamp(dot(N,vec3(-.23,-.53,.843)),0.,1.);
      c=base*(.799+.246*top)+rim*vec3(.112,.44,.58);
    }
    if(side<0.)c=mix(c,vec3(c.b*.82,c.g*.87,c.r),.147);
    if(wire>.5)c*=vec3(.54,.66,.88);
    // Shoulder on bright metal and the sky, leaving cold and warm colours
    // distinct even under the main viewer’s glow pass.
    float peak=max(c.r,max(c.b,c.g));
    c*=min(1.,(.82+.166*(1.-exp(-max(.0,peak-.82)*4.8)))/max(.01,peak));
    gl_FragColor=vec4(c,step(0.,flip)*(kind==13.?lamp.z+2./255.:1.));
  }
`;

export const thresholdVertex=`
  attribute vec4 _lamp;
  varying vec3 tint,n,p;
  varying vec4 lamp;
  void main(){
    p=position;
    n=normal;
    lamp=_lamp;
    tint=mix(12.92*color.rgb,1.055*pow(color.rgb,vec3(.416666667))-.055,step(vec3(.0031308),color.rgb));
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`;
export const frameFragment=`
  uniform float tick,dusk,side,arrive,wire,tag;
  uniform vec3 visitor;
  varying vec3 tint,n,p;
  varying vec4 lamp;
  `+grain+`
  void main(){
    vec3 N=normalize(n), V=normalize(visitor-p);
    float kind=floor(lamp.x*255.+.5);
    float lit=max(.0,dot(N,normalize(vec3(-side,-1.,1.8))));
    vec3 room=mix(vec3(1.,.932,.868),vec3(.556,.692,.928),dusk);
    vec3 c=tint*(.527+.493*lit)*room;
    float u=abs(p.x)*.77-p.z;
    float warm=pow(max(.0,dot(N,normalize(V+vec3(.62,-.57,.42)))),19.);
    c+=vec3(.427,.292,.156)*warm;
    float glint=.5+.5*cos(5.*u+tick*tau*side*39./48.);
    if(kind==1.){
      c+=tint*max(.0,1.-abs(dot(N,V)))*.206;
      c+=vec3(.079,.287,.372)*(.415+arrive*.522)*max(.0,dot(N,normalize(vec3(-p.x,1.,1.-p.z))));
    }
    float level=kind==4.?(.592+.471*glint):1.;
    c=mix(c,tint*(.97+.31*level),lamp.y*level);
    c+=arrive*lamp.y*vec3(.455,.162,.159);
    if(wire>.5)c=c*.29+vec3(.75,.662,.34);
    gl_FragColor=vec4(c,tag/255.);
  }
`;

export const ferryVertex=`
  attribute vec3 pigment;
  attribute vec4 properties;
  varying vec3 tint,n,p;
  varying vec2 parts;
  varying float flip;
  #include <morphtarget_pars_vertex>
  void main(){
    vec3 transformed=position,objectNormal=normal;
    #include <morphtarget_vertex>
    #include <morphnormal_vertex>
    vec4 loc=modelMatrix*vec4(transformed,1.);
    p=loc.xyz;
    n=mat3(modelMatrix)*objectNormal;
    tint=pigment;
    parts=properties.yz;
    flip=gl_InstanceID==0?1.:-1.;
    loc.z*=flip;
    gl_Position=projectionMatrix*viewMatrix*loc;
  }
`;
export const ferryFragment=`
  varying vec3 tint,n,p;
  varying vec2 parts;
  varying float flip;
  uniform float tick,transit;
  `+grain+`
  void main(){
    if(p.z<0.)discard;
    vec3 eye=cameraPosition;eye.z*=flip;
    vec3 N=normalize(n);
    vec3 V=normalize(eye-p);
    float veil=0.;
    if(transit>.0001){
      // The original half-second cut is dry inside the cliff. Instead of
      // shrinking with the edit, translate the hull into little light cells.
      vec2 cell=floor(vec2(p.x+.35*p.y,p.z)*13.);
      float threshold=(.24*hash(cell)+.76*clamp(1.-p.z/3.12,0.,1.));
      float cut=transit*1.19-threshold;
      if(cut>0.)discard;
      veil=smoothstep(-.143,-.017,cut);
    }
    float sky=.5+.5*dot(N,normalize(vec3(-.72,-.44,.932)));
    float rim=pow(max(0.,1.-abs(dot(N,V))),2.74);
    float ao=.488+.512*parts.y/255.;
    vec3 c=tint*ao*mix(vec3(.471,.514,.81),vec3(1.,.987,1.071),sky);
    c+=rim*mix(ice,vec3(.935,.337,.627),smoothstep(-.15,.24,N.x))*.31;
    c+=vec3(.021,.063,.116)*smoothstep(.75,2.2,p.y);
    c=mix(c,ice+vec3(.127,.123,.36),max(veil,.593*band(p.y,.003,.077)));
    gl_FragColor=vec4(c,step(.0,flip)*(parts.x+2.)/255.);
  }
`;
export const paneFragment=`
  uniform sampler2D view;
  uniform float tick,tag,side,wire,arrive,transit,shipY,windowLight;
  uniform vec3 visitor;
  uniform vec2 extent;
  uniform vec4 crop;
  varying vec3 p;
  `+grain+`
  void main(){
    vec2 uv=(p.xz-crop.xy)/crop.zw;
    vec2 footprint=extent/crop.zw;
    float linear=tick*tau/48.;
    ivec2 dims=textureSize(view,0);
    ivec2 at=clamp(ivec2(uv*vec2(dims)),ivec2(0),dims-1);
    float code=round(texelFetch(view,at,0).a*255.);
    bool wet=code<.5;
    float pick=code>2.5&&code<244.5?code-2.:tag;
    vec2 q=vec2(p.x,0.);
    float tilt=visitor.z-p.z;
    float wave=0.;
    if(wet){
      q+=(p-visitor).xy*min(117.,max(0.,p.z)/max(.009,tilt));
      wave=noise(q*vec2(1.776,9.43)+vec2(.4*sin(linear*4.),.66*cos(linear*5.)))-.5;
      wave+=.241*sin(32.*q.y+q.x*1.42+linear*21.+2.*wave);
      uv+=footprint*wave*vec2(.008,.024)*mix(1.,.48,smoothstep(5.,26.,q.y));
    }
    vec3 c=texture2D(view,uv).rgb;
    // Two sizes of halation for the little incandescent lights. Resolve
    // them in the window's own pixel grid so the outer world stays crisp.
    vec3 glow=vec3(0.);
    for(int i=0;i<8;i++){
      float a=float(i)*2.39996;
      vec2 off=footprint*vec2(sin(a),cos(a))*(.0016+.00218*float(i));
      vec3 t=texture2D(view,uv+off).rgb;
      glow+=max(t-vec3(.614),vec3(0.));
    }
    c+=glow*.071*windowLight;
    if(wet){
      vec3 tint=mix(vec3(.023,.132,.264),vec3(.172,.113,.349),smoothstep(.2,14.,q.y));
      float shore=smoothstep(.0,5.,q.y);
      c=mix(tint,c,.538+.223*shore);
      c+=vec3(.038,.07,.093)*wave;
      vec2 freq=vec2(.922,1.57);
      vec2 coord=q*freq+wave*.055;
      vec2 cells=abs(fract(coord-.5)-.5);
      vec2 aa=max(fwidth(coord),vec2(.001));
      vec2 grid=(1.-smoothstep(vec2(.007),aa+vec2(.017),cells))*(1.-smoothstep(.04,.22,aa));
      float flux=.148+.211*sq(cos(q.y*.742+side*linear*12.));
      c+=ice*(grid.x+grid.y)*flux;
      float shine=smoothstep(.312,.62,wave)*(.133+.512*noise(q*2.24));
      c+=vec3(.385,.952,1.)*shine;
      vec2 hull=(q-vec2(0.,shipY))*vec2(.966,.584);
      float dist=length(hull)-1.-wave*.117;
      float front=band(dist,.024,.161)*(.293+.412*sq(cos(31.*dist+linear*31.)));
      c=mix(c,vec3(.043,.115,.202),.578*band(dist,0.,.307)*arrive);
      c+=(ice*front*1.09+vec3(.167,.147,.21)*band(dist,.256,.402))*arrive;
    }
    float nearWall=1.926-length(vec2(p.x,max(0.,p.z-2.76)*1.483));
    float nearFloor=abs(p.z);
    float d=min(nearWall,nearFloor);
    // Condensation, a moving light fringe, and intermittent points of data.
    float edge=exp(-max(.0,d)*12.8);
    float k=p.z-abs(p.x)*.331;
    float chase=.5+.5*cos(9.*k+linear*23.*side);
    float spark=hash(floor(vec2(k*34.-floor(linear*38.),d*41.)));
    c+=ice*edge*(.423+.152*chase+.219*arrive)+vec3(.164,.034,.186)*edge;
    c+=vec3(.405,.841,.957)*max(.0,spark-.862)*4.2*exp(-abs(d)*5.176);
    if(transit>.001){
      float core=exp(-3.5*dot(p.xz-vec2(0.,1.279),p.xz-vec2(0.,1.279)));
      c+=vec3(.167,.613,.868)*core*sin(transit*3.14159);
    }
    if(wire>.5)c=c*.545+vec3(.058,.137,.129);
    gl_FragColor=vec4(c,pick/255.);
  }
`;
