import * as T from 'three';
import {glassWater} from './riverbed.js';
import {shoreMotion} from './low-water.js';
const noise=`
  float hash(vec2 p) {
    vec3 v=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
    v+=dot(v,v.yzx+33.33);
    return fract((v.x+v.y)*v.z);
  }
  float noise(vec2 p){
    vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
  }
  // The high tracking shot sees the skyline above the firs. Give the
  // painted ridges and the clear sky a common, view-dependent horizon.
  vec3 sky(float y,float dusk){
    vec3 light=mix(vec3(1.,.835,.655),vec3(.374,.723,.846),smoothstep(.006,.298,y));
    vec3 night=mix(vec3(.126,.182,.325),vec3(.05,.108,.264),smoothstep(.006,.39,y));
    return mix(light,night,pow(dusk,1.425));
  }
`;
export const settings={
  sunlight:1,fill:1,windowLight:1,fog:1,contrast:1.035,chroma:.987,clarity:1,
  verticalFov:35,halo:.85,ink:.46,focusBlur:.62,focusOffset:0,pixelScale:1,azimuth:-39,speed:1
};
export function pigments(){
  const uniforms=Object.fromEntries(Object.entries(settings).map(([k,v])=>[k,{value:v}]));
  const u=Object.assign(uniforms,{
    lcd:{value:null},undertow:{value:new T.Vector4()},swarm:{value:0},outbreak:{value:0},keyHit:{value:new T.Vector2(-1,0)},swimmer:{value:new T.Vector4()},dip:{value:0},rush:{value:0},
    time:{value:0},mirror:{value:1},selected:{value:0},dusk:{value:.17},
    surge:{value:new T.Vector4(0,0,-1,0)},exposed:{value:0},afloat:{value:1},
    pools:{value:Array.from({length:6},()=>new T.Vector4())},
    courierInverse:{value:new T.Matrix4()},roving:{value:new T.Vector4()},
    marchInverse:{value:new T.Matrix4()},procession:{value:new T.Vector4()},paradeInk:{value:new T.Vector2(-1,-1)},
    watchBase:{value:new T.Vector4()},locks:{value:new T.Vector3(16.45,-16.984,-7.979)},
    stroll:{value:new T.Vector4()},
    soles:{value:Array.from({length:8},()=>new T.Vector3())},
    sunDir:{value:new T.Vector3()},lightView:{value:new T.Matrix4()},sunMap:{value:null},
    shadowStep:{value:1/2048},reflection:{value:null},bedMap:{value:null},echo:{value:new T.Vector4()},rings:{value:Array.from({length:4},()=>new T.Vector4())},phosphor:{value:new T.Vector3()},size:{value:new T.Vector2()},
    flip:{value:0},rColor:{value:null},rDepth:{value:null},focus:{value:34},farZ:{value:200},
    nearZ:{value:.052},up:{value:new T.Vector3()},direction:{value:new T.Vector3()},frustum:{value:1},wire:{value:0}
  });
  const paint=new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,blending:T.NoBlending,
    vertexShader:`
    uniform float time,mirror,outbreak;
    ${shoreMotion}
    uniform vec2 keyHit;
    attribute vec3 pigment;
    attribute vec4 properties;
    varying vec3 base,n,pos,localP;
    varying vec4 info;
    varying float mist;
    #include <morphtarget_pars_vertex>
    #include <skinning_pars_vertex>
    void main(){
      vec3 transformed=position,objectNormal=normal;
      #include <morphtarget_vertex>
      #include <morphnormal_vertex>
      #include <skinbase_vertex>
      #include <skinnormal_vertex>
      #include <skinning_vertex>
      float s=properties.x;
      float press=0.;
      if(s>=40.){
        float id=s>=128.?s-128.:s-40.;
        press=abs(id-keyHit.x)<.5?keyHit.y:0.;
        transformed.z-=press*.017;
        s=s>=128.?11.:18.;
      }
      #ifdef USE_INSTANCING
        // Each fault, symbol and memory echo uses its own Blender action.
        if(s==24.)s=27.;
        transformed=(instanceMatrix*vec4(transformed,1.)).xyz;
        objectNormal=normalize(mat3(instanceMatrix)*objectNormal);
      #endif
      vec4 p=modelMatrix*vec4(transformed,1.);
      localP=transformed;pos=p.xyz;pos.z=mirror*p.z+(1.-mirror)*surge.w;
      n=(modelMatrix*vec4(objectNormal,0.)).xyz;n.z*=mirror;
      base=pigment+vec3(.05,.27,.33)*press;info=properties;info.x=s;
      if(surge.w<0.){
        float dz=shoreOffset(s);
        p.z+=mirror*dz;
        pos.z+=dz;
      }
      float t=time;mist=1.;
      if(s==2.){
        p.x+=.028*sin(pos.x*2.26+t*1.43989663+pos.z*2.74)*sin(t*.91629786+pos.y*1.9)*clamp(pos.z,.1,3.);
        p.y+=.033*cos(t*1.43989663+pos.y*2.4+pos.z);
      }
      if(s==9.){
        p.z+=mirror*.072*sin(pos.x*5.2+pos.y*6.5+t*4.97418837);
        p.x+=.065*cos(t*3.14159265+pos.x*1.61);
      }
      if(s==12.){
        float index=floor(position.z/.5+.5);
        bool tug=abs(modelMatrix[3].y)>6.;
        float h=fract(index*.1+t*.14583333+(tug?.137:modelMatrix[3].x*.567));
        float r=(.487+1.234*h)*smoothstep(0.,.09,h)*(1.-smoothstep(.69,1.,h));
        p.z=mirror*(mirror*modelMatrix[3].z+h*(tug?1.257:2.894)+(position.z-index*.5)*r);
        p.x+=position.x*(r-1.)+(tug?-1.:1.)*(h*(.744+.434*sin(t*1.047198+pos.y+5.*h))+h*h*1.279);
        p.y+=h*.416*sin(3.*h+t*.654498);
        mist=1.-h;
      }
      if(s==7.)p.y+=.004*sin(pos.x*4.+pos.z*5.+t*1.9634954)*cos(pos.x*1.7+t*1.04719755);
      gl_Position=projectionMatrix*viewMatrix*p;
    }`,
    fragmentShader:`
    uniform float time,mirror,dusk,sunlight,fill,windowLight,fog,shadowStep,wire,swarm,outbreak;
    uniform vec3 sunDir,direction,locks;
    uniform mat4 courierInverse,marchInverse;
    uniform vec4 roving,procession,watchBase,swimmer;
    uniform vec4 surge;
    uniform vec2 paradeInk;
    uniform vec3 soles[8];
    uniform vec4 stroll;
    uniform float focus;
    uniform sampler2D sunMap,lcd;
    uniform mat4 lightView;
    varying vec3 base,n,pos,localP;
    varying vec4 info;
    varying float mist;
    ${noise}
    float litAt(vec3 P,vec3 N) {
      vec3 q=(lightView*vec4(P+N*.019,1.)).xyz*.5+.5;
      if(max(abs(q.x-.5),abs(q.y-.5))>.496)return .978;
      float shadow=0.;
      vec2 dir=vec2(.419,.222);
      for(int j=0;j<9;j++){
        vec2 p=q.xy+dir*shadowStep*1.54;
        shadow+=step(q.z-.00049,textureLod(sunMap,p,0.).r);
        dir=mat2(-.821,.752,-.752,-.821)*dir;
      }
      return shadow/9.;
    }
    void main(){
      if(mirror<0.&&pos.z<surge.w+.001)discard;
      if(surge.w< -1.18&&abs(info.x-15.)<.5)discard;
      // Keep the view of the walking rig clear when a moving courier
      // crosses right beside the lens. This leaves the depth buffer and
      // picking correct on the revealed path, including on a phone.
      if(stroll.w>.5&&mirror>0.&&abs(info.y-stroll.w)>.49){
        vec3 fromEye=pos-cameraPosition;
        float along=dot(fromEye,direction);
        if(along<focus-.071&&pos.z>stroll.z+.021){
          float radial=length(fromEye-along*direction);
          float cut=mix(.251,.536,min(1.,along/max(.25,focus)));
          float alpha=min(smoothstep(cut*.91,cut*1.07,radial),smoothstep(.13,.391,along));
          alpha=max(alpha,smoothstep(focus-.135,focus-.07,along));
          if(alpha<1. && alpha<=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837)))))discard;
        }
      }
      vec3 N=normalize(n);
      vec3 eye=vec3(cameraPosition.xy,mirror*cameraPosition.z+(1.-mirror)*surge.w);
      vec3 V=normalize(eye-pos);
      float z=length(eye-pos);
      float s=floor(info.x+.5);
      float ao=info.z/255.;
      float lamp=info.w/127.;
      float vis=litAt(pos,N);
      vec2 p=pos.xy+vec2(.612,.511)*pos.z;
      float broad=noise(p*1.76);
      float fine=noise(p*vec2(13.,24.));
      vec3 col=base;
      if(s==1.||s==4.) {
        float wave=localP.z*31.+14.*(localP.x+localP.y)+5.*broad;
        col*=1.+.076*sin(wave)*max(0.,1.-fwidth(wave)*.42)+.075*(fine-.5);
      }
      if(s==6.)col*=.914+.102*broad+.079*fine;
      if(surge.w<0.&&pos.z<.056&&(s==6.||s==1.)){
        // The band along the old waterline stays dark and damp.
        float wet=1.-smoothstep(-.19,.056,pos.z+.087*(broad-.5));
        col*=mix(vec3(1.),vec3(.586,.754,.706),wet*smoothstep(0.,.29,-surge.w));
      }
      if(s==2.)col*=.911+.16*broad;
      float ndl=max(dot(N,sunDir),0.);
      float hemi=.5+.5*N.z;
      float grass=step(s,2.)*step(1.9,s);
      ndl=mix(ndl,ndl*.61+.267,grass);
      vec3 ambient=mix(vec3(.533,.439,.558),vec3(.903,.939,1.016),hemi);
      vec3 direct=vec3(.69,.514,.267)*sunlight*(.086+.914*ndl)*vis;
      vec3 shade=(ambient*fill*mix(.57,.88,ao)+direct)*(.571+.526*ao);
      vec3 blue=vec3(.333,.44,.653)*(.54+.4*hemi)*(.66+.343*ao);
      vec3 c=col*mix(shade,blue,dusk);
      // Soft spill from the strings over the boardwalk, strongest on the paving.
      float lane=length(vec2((abs(pos.x)-8.95)*.49,pos.y+3.28));
      float islands=exp(-.369*lane*lane-.243*pow(abs(pos.z-1.93),2.));
      float stall=exp(-.191*pow(abs(abs(pos.x)-9.874),2.)-.25*pow(abs(pos.y+1.919),2.)-.74*pow(abs(pos.z-2.46),2.));
      float span=exp(-.041*pos.x*pos.x-.592*pow(abs(pos.y-1.29),2.)-.271*pow(abs(pos.z-2.124),2.));
      c+=vec3(.576,.341,.12)*pow(dusk,1.813)*windowLight*(islands*.804+span*.571+stall*.307)*(.141+base);
      // The lanterns on the handrail and market awnings also graze the
      // residents above them, even when the sunlight is all the way down.
      vec2 pier=vec2((abs(pos.x)-9.021)*.437,(pos.y+4.825)*.61);
      float bounce=.81*exp(-.673*dot(pier,pier)-.341*pow(abs(pos.z-2.11),2.))+
        exp(-.063*pos.x*pos.x-.654*pow(abs(pos.y-1.613),2.)-.386*pow(abs(pos.z-3.366),2.));
      c+=vec3(.52,.284,.144)*(.197+base)*bounce*dusk*dusk*windowLight;
      if(pos.y< -16.93){
        vec2 bank=vec2(pos.x*.41,pos.y+20.6);
        float station=exp(-.185*dot(bank,bank));
        float beacon=exp(-.132*pow(abs(pos.x+3.06),2.)-.597*pow(abs(pos.y+22.),2.)-.617*pow(abs(pos.z-4.93),2.));
        c+=windowLight*(station*.483+beacon*.761)*vec3(.926,.486,.163)*(.267+base);
        // The signal desk sits almost edge-on to the outdoor shadow map.
        // Keep the small case grounded under the light of the beacon too.
        vec3 delta=pos-watchBase.xyz;
        if(abs(delta.z)<.021&&watchBase.w>0.){
          float r=length(delta.xy)/watchBase.w;
          float penumbra=1.-smoothstep(.84,1.44,r);
          float rim=1.-smoothstep(.958,1.095,r);
          c*=1.-penumbra*.331-rim*.263;
        }
      }
      c+=vec3(.032,.021,.014)*broad*(1.-dusk);
      float gl=windowLight*lamp*(.306+.69*dusk);
      c+=gl*(.26+.74*base)*vec3(.784,.372,.068);
      c+=vec3(1.,.699,.297)*pow(clamp(1.-abs(dot(N,V)),0.,1.),3.6)*(.074+grass*.14)*vis*ndl*(1.-dusk);
      if(s==5.)c+=vec3(1.,.76,.38)*.34*pow(max(dot(normalize(V+sunDir),N),0.),19.)*vis;
      // The textured polymer scatters the two strong lights at the desk.
      // Keep the dish, bevel and type distinct all the way into the whites.
      if(s==18.){
        c=mix(c,base*(.583+.328*hemi+.104*vis)*(.871+.129*ao),.428);
        vec3 over=max(c-vec3(.719),vec3(0.));
        c=c-over+over/(1.+2.88*over);
      }
      // Satin aluminium and brushed graphite on the west bench. Broad
      // reflected bands make the fan curvature visible even in shadow.
      if(s==19.){
        vec3 r=reflect(-V,N);
        float strip=pow(max(0.,1.-abs(.72*r.x+.53*r.z+.14*r.y+.31)),8.);
        float rim=pow(1.-abs(dot(N,V)),2.6);
        c=base*(.71+.19*hemi+.16*vis)*(.86+.14*ao)+
          vec3(.78,.89,1.)*(.18*strip+.11*rim)*(.76+.24*vis);
      }
      if(s==20.){
        float v=.5+.5*cos(pos.x*5.83+pos.y*2.75+time*1.57079633);
        c=base*(.73+.48*v)+vec3(.081,.052,.098)*v;
      }
      if(s==24.){
        vec2 coord=clamp(localP.xz/vec2(1.95,.8125)+.5,.001,.999);
        c=texture2D(lcd,coord).rgb;
        c=c*(1.-.033*pow(1.-abs(dot(N,V)),2.))+.017*vec3(.68,.84,1.);
      }
      // The close camera crosses direct sun, the waterfall and deep eaves.
      // Give wool a diffuse shoulder, keeping the forelock readable in sun.
      // Short matte pile on the rider gets a narrow sky-coloured edge.
      if(s>=28.&&s<=31.){
        float edge=pow(max(0.,1.-abs(dot(N,V))),3.);
        float soft=smoothstep(-.33,1.,dot(N,sunDir))*(.146+.854*vis);
        float faceLight=clamp(.57+.47*dot(N,normalize(vec3(.6,-.43,.81))),.08,1.);
        vec3 bounceLight=mix(vec3(.51,.488,.556),vec3(.756,.77,.835),hemi);
        bounceLight+=vec3(.116,.107,.094)*faceLight*(1.-.615*soft);
        vec3 fibre=base*(bounceLight*fill+vec3(.186,.131,.071)*soft*sunlight)
                     *(.634+.366*ao);
        if(s==28.){
          float thread=noise(localP.xy*112.+localP.z*vec2(54.,-95.))-.5;
          fibre*=.991+.029*thread*(1.-smoothstep(.001,.014,fwidth(localP.z)));
          fibre+=vec3(.047,.035,.039)*edge;
        }else if(s==29.){
          fibre+=vec3(.057,.074,.119)*(.17+.83*hemi)*edge;
          fibre+=vec3(.045,.03,.024)*soft;
        }else if(s==30.)fibre=mix(fibre,base*.96,.459);
        else fibre+=base*((.117+.048*edge)*soft);
        float day=1.-smoothstep(.26,.94,dusk);
        if(s==28.)fibre*=.906+.097*smoothstep(0.,.28,abs(dot(N,V)));
        c=mix(c,fibre,(s==28.?.942:.85)*day);
        if(s==29.)c+=vec3(.017,.044,.085)*edge*dusk;
      }
      // The balloon concert. Warm transmitted light along the silk seam,
      // a small moving reflection in the Nova lacquer, and a much softer
      // fabric response on the courier. The same lights follow the sun
      // into the canal reflection and cool down under the paper lanterns.
      if(s>=32.&&s<=34.){
        float facing=clamp(dot(N,V),0.,1.);
        float edge=pow(1.-facing,3.);
        vec3 skyLight=normalize(vec3(-.72,-.38,.854));
        float wrap=smoothstep(-.56,.98,dot(N,skyLight));
        float sun=smoothstep(-.32,1.,dot(N,sunDir))*vis*sunlight;
        vec3 soft=mix(vec3(.492,.466,.59),vec3(.82,.84,.944),hemi)*fill;
        soft+=vec3(.088,.059,.041)*wrap+.226*sun*vec3(1.,.874,.703);
        vec3 dye=base*soft*(.713+.287*ao);
        float night=smoothstep(.23,.994,dusk);
        if(s==34.){
          float haze=pow(max(0.,dot(N,normalize(V+skyLight))),16.);
          dye+=vec3(.082,.084,.143)*(.34+.66*hemi)*edge+vec3(.044,.041,.067)*haze;
          c=mix(c,dye,.886-.657*night);
          c+=vec3(.027,.043,.079)*night*(edge+.32*hemi);
        }else{
          vec3 R=reflect(-V,N);
          vec3 softbox=normalize(vec3(-.872,.051,.837));
          float pane=max(0.,dot(R,softbox));
          float strip=pow(pane,32.)*.46+pow(pane,97.)*.47;
          float fillStrip=pow(max(0.,dot(R,normalize(vec3(.891,.384,.77)))),19.);
          if(s==32.){
            dye=mix(dye,dye*vec3(.926,.874,1.13),1.-hemi);
            dye+=base*(.112*wrap+.118*edge)+vec3(.122,.106,.151)*edge;
            c=mix(c,dye,.919-.601*night);
            c+=(vec3(.62,.523,.541)*strip+vec3(.117,.106,.172)*fillStrip)*(.989-.73*night);
            c+=base*.11*night;
          }else{
            dye+=base*vec3(.088,.144,.181)*(wrap+.54*hemi)+vec3(.044,.131,.139)*edge;
            c=mix(c,dye,.823-.51*night);
            c+=vec3(.281,.432,.54)*(strip+.35*fillStrip)*(1.-.491*night);
          }
        }
      }
      // The north side is backlit. Light returned by the river lifts the
      // tweed and face, leaving the embroidered checks and glasses dark.
      if(abs(info.y-paradeInk.x)<.5||abs(info.y-paradeInk.y)<.5){
        float edge=1.-clamp(abs(dot(N,V)),0.,1.);
        float sky=clamp(.49+.51*dot(N,vec3(.45,.47,.76)),0.,1.);
        float bounce=(1.-.81*vis*ndl)*(.36+.64*sky)*(.32+.68*ao);
        vec3 tint=mix(vec3(.156,.158,.133),vec3(.094,.134,.237),dusk);
        c+=base*tint*bounce*fill;
        c+=vec3(.134,.157,.201)*edge*edge*edge*sky*(.87-.37*dusk);
      }
      if(s==11.)c=base*(.807+.151*vis-.103*dusk);
      if(s==3.){
        float flicker=.982+.019*sin(3.66519143*time+pos.y*3.23+pos.x*2.02);
        float vertical=clamp(.967+.089*cos(pos.z*2.491)+.044*broad,.751,1.0);
        c=mix(c*.61,base*vec3(1.169,1.019,.876)*vertical*flicker,clamp(windowLight*.739+dusk*.38,0.,1.));
      }
      if(s==15.)c=mix(c,vec3(.122,.462,.531),.434+.289*sin(pos.x*9.+time*3.01069296+pos.y*2.817));
      if(s==10.){
        float f=fract(time/8.);
        vec2 falls=vec2(pos.x*19.,pos.z*1.3+f*33.04);
        float v=mix(noise(falls),noise(falls-vec2(0.,33.04)),smoothstep(.38,.84,f));
        c=mix(c,vec3(.763,.945,.896),.17+v*v*.718);
      }
      if(s==9.)c=mix(vec3(.847,.991,.906),c,.46);
      if(surge.w<0.&&s==6.&&pos.y> -6.2&&pos.z<-.116&&abs(N.z)<.57){
        // Water-worn masonry below the top four modeled courses. Offset
        // each row by half a block and let silt collect in the joints.
        float course=(-pos.z-.176)*3.3;
        float along=abs(N.x)>abs(N.y)?pos.y:pos.x;
        vec2 brick=vec2(along*1.312+.5*floor(course),course);
        vec2 seam=abs(fract(brick)-.5);
        float age=hash(floor(brick));
        float mortar=smoothstep(.438,.49,max(seam.x,seam.y));
        float light=.74+.27*age+.113*fine;
        vec3 slate=mix(vec3(.328,.333,.301),vec3(.276,.405,.374),broad);
        vec3 wall=mix(c*1.2,slate*(.48+.58*vis)*mix(1.,.336,dusk),.622);
        float tone=light*(1.-mortar*.422);
        c=mix(c,wall*tone,smoothstep(.131,.221,-pos.z)*smoothstep(0.,.297,-surge.w));
      }
      if(s==12.){c=mix(vec3(.917,.841,.767),vec3(1.,.959,.834),.34+N.z*.378)*mix(1.,.67,dusk);}
      if(s==13.)c=base*(.91+.155*N.z);
      if(s==17.)c=vec3(.21,.205,.25);
      if(stroll.w>.5&&N.z>.41&&abs(pos.z-stroll.z)<.122){
        vec2 d=(pos.xy-stroll.xy)*3.23;
        c*=1.-.251*exp(-dot(d,d))*(1.-smoothstep(.033,.122,abs(pos.z-stroll.z)));
      }
      // Ground the soft feet on either camber without a screen-space pass.
      // Both patches read the current Blender joints, including during a run.
      vec3 rel=pos-roving.xyz,wake=pos-procession.xyz;
      bool llama=roving.w>.5&&dot(rel,rel)<1.37;
      bool frank=procession.w>.5&&dot(wake,wake)<1.46;
      if((llama||frank)&&N.z>.28&&info.y<.5){
        for(int bank=0;bank<2;bank++){
          if((bank==0&&!llama)||(bank==1&&!frank))continue;
          vec3 deck=((bank==0?courierInverse:marchInverse)*vec4(pos,1.)).xyz;
          if(abs(deck.z)>.161)continue;
          float small=0.;
          for(int i=0;i<4;i++){
            vec3 delta=deck-soles[bank*4+i];
            float height=max(0.,-delta.z);
            vec2 size=bank==0?vec2(.105,.147):vec2(.186,.187);
            vec2 spot=delta.xy/(size+height*.32);
            float contact=exp(-dot(spot,spot)-height*13.3)*smoothstep(-.055,-.016,-delta.z);
            small=max(small,contact);
          }
          vec2 pad=bank==0?deck.xy*vec2(2.61,1.39):(deck.xy-vec2(0.,.084))*vec2(2.32,1.69);
          float soft=exp(-dot(pad,pad));
          c*=1.-(.411*small+.167*soft)*(1.-smoothstep(.047,.153,abs(deck.z)));
        }
      }
      // Local light leaks only onto the stone, the deck edge and the
      // passing swimmer. The height follows the seventeen keystones.
      float lockX=pos.x>0.?locks.x:locks.y;
      vec2 setback=vec2(abs(pos.x-lockX),pos.y-locks.z);
      if(setback.x<3.65&&abs(setback.y)<3.57&&pos.z<5.08){
        float edge=length(vec2(setback.y,max(.0,pos.z-2.76)*1.46))-1.96;
        float pass=1.-smoothstep(1.845,5.361,abs(swimmer.x-lockX));
        float cone=exp(-1.14*setback.x*setback.x-2.91*max(edge,.0));
        float reach=exp(-1.6*abs(edge)-1.5*setback.x);
        float lit=max(0.,N.x*sign(lockX));
        c+=vec3(.049,.238,.36)*(reach*1.33+cone*(.15+.683*lit))*(.69+.37*dusk+.23*pass);
        c+=vec3(.273,.054,.164)*cone*(.21+.46*lit)*(1.-smoothstep(0.,4.52,pos.z));
      }
      vec3 farCol=mix(vec3(1.,.834,.661),vec3(.466,.719,.829),smoothstep(-.075,.144,-V.z));
      farCol=mix(farCol,vec3(.078,.143,.293),pow(dusk,1.46));
      float depth=dot(pos-eye,vec3(direction.xy,direction.z*mirror));
      float haze=1.-exp(-fog*.071*max(depth-focus-4.72,0.));
      haze=max(haze,smoothstep(18.,45.,length(pos.xy))*.267*fog);
      c=mix(c,farCol,min(.991,haze));
      c+=vec3(.11,.066,.029)*(1.-dusk)*clamp(.71+.048*pos.z-.032*pos.x,0.,1.)*smoothstep(1.,12.,pos.y);
      if(s==13.){
        float air=smoothstep(28.,77.,z);
        vec3 ridge=sky(-V.z,dusk)-vec3(.128,.081,.048)*(1.-.646*dusk);
        c=mix(c,ridge,air*.86);
      }
      if(swarm>.001){
        float beacon=.5+.5*cos(outbreak*12.5664);
        vec3 storm=mix(c*vec3(.713,.849,.938)+vec3(.013,.008,.043),c*vec3(1.082,.913,.846),step(.99,1.-abs(s-3.)));
        float alert=exp(-.85*abs(abs(pos.x)-7.06)-.384*abs(pos.y-1.34)-.6*abs(pos.z-3.48));
        storm+=vec3(.282,.039,.011)*alert*beacon;
        c=mix(c,storm,.897*swarm);
        if(s<21.){
          // Uninitialised cells eat through the deck, then spread to the
          // shutters. A green verification sweep restores the painted wood.
          float tick=floor(outbreak*9.);
          vec3 cell=floor(pos*vec3(3.9,4.1,9.8));
          float crc=hash(cell.xz+cell.y+vec2(.173,.511)*tick);
          float gap=1.-smoothstep(.42,1.12,abs(pos.x)+.31*abs(pos.y-1.22));
          gap*=smoothstep(7.62,8.69,outbreak)*(1.-smoothstep(9.02,9.29,outbreak));
          gap*=smoothstep(2.22,2.52,pos.z)*(1.-smoothstep(3.26,3.82,pos.z));
          float slab=hash(vec2(cell.z+floor(pos.y),tick+floor(pos.x*.374)));
          float wounds=step(.935,slab)*step(.718,crc);
          vec3 plasma=mix(vec3(.089,.937,.963),vec3(1.,.196,.39),step(.5,fract(crc*15.)));
          c=mix(c,plasma,(.839*wounds+.076*step(.927,crc))*swarm);
          if(gap>.28&&crc<gap*.586)discard;
          if(gap>.09)c=mix(c,plasma,.667*gap);
          float front=10.1-11.41*(outbreak-29.915);
          float repair=smoothstep(29.89,30.11,outbreak)*(1.-smoothstep(32.18,32.59,outbreak));
          float passed=repair*(1.-smoothstep(0.,1.7,abs(pos.x-front+.436*pos.z+.289*pos.y)));
          c+=passed*(.254+.567*crc)*vec3(.133,1.,.693);
        }
      }
      if(s>=21.&&s<=27.&&s!=24.){
        float light=.77+.17*N.z+.31*max(.0,dot(N,normalize(vec3(-.65,-.83,.85))));
        c=base*light;
        if(s==22.||s==26.)c=base*(.69+.47*light)+base*base*.117;
        if(s==23.)c=base*1.061;
        if(s==27.){
          float scan=floor(pos.z*39.);
          if(hash(vec2(scan,floor(outbreak*16.)))<.268)discard;
          c=base*(.923+.203*cos(scan*1.741+outbreak*9.));
        }
        if(s==25.)c=base*(.953+.314*sin(outbreak*17.721+pos.x*7.149));
      }
      if(wire>.5)c=c*.29+vec3(.75,.662,.34);
      gl_FragColor=vec4(c,info.y/255.);
    }`
  });
  paint.defaultAttributeValues.shore=[0];
  const river=new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,blending:T.NoBlending,
    vertexShader:`
    varying vec3 pos;
    uniform vec4 surge;
    void main(){pos=position;pos.z+=surge.w;gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);}
    `,
    fragmentShader:`
    varying vec3 pos;
    uniform float time,dusk,windowLight,dip,fog,focus,clarity,afloat;
    uniform vec3 direction,locks;
    uniform vec4 swimmer,undertow,echo,rings[4];
    uniform vec4 surge;
    uniform vec2 size;
    uniform sampler2D reflection,sunMap,bedMap;
    uniform mat4 lightView;
    ${noise}
    void main(){
      vec2 uv=gl_FragCoord.xy/size;
      vec2 q=pos.xy;
      float t=time;
      vec2 flow=vec2(.22*sin(q.y*1.05-t*.65449847)+.838*cos(t*.39269908),.993*sin(t*.39269908));
      float ripple=noise((q+flow*.44)*vec2(1.2,6.15));
      float ripple2=noise((q-flow*.49)*vec2(2.3,10.));
      float base=noise((q+flow*.7)*.932);
      float slope=.55*ripple+.45*ripple2-.5;
      vec2 distortion=vec2(slope*.016,slope*.027+.0029*sin(t*2.09439510+q.y*9.1+base*4.));
      // Signed distance to the swimming waterline. The leading edge piles up
      // in front of the chin, then trails into the diverging waves aft.
      vec2 w=q-swimmer.xy;
      float foam=0.,contact=0.;
      if(afloat>.001&&abs(w.x+.97)<4.3&&abs(w.y)<2.7){
        float speed=swimmer.w*afloat;
        vec2 p=(w-vec2(.244,0.))*vec2(.595,1.064);
        float d=length(p)-1.+.59*swimmer.z+.081*(ripple-.5);
        contact=(1.-smoothstep(.036,.344,abs(d)))*afloat;
        float curl=d*42.-time*4.31969+2.3*ripple2;
        float crest=smoothstep(.53,.98,cos(curl));
        vec2 edge=p/max(.33,length(p));
        distortion+=(.0078+.0043*speed)*contact*edge*cos(curl);
        float breaker=smoothstep(.33,.66,ripple*.644+ripple2*.356);
        foam=(.247+speed*.643)*mix(.314,1.,smoothstep(-.95,1.65,w.x))*contact*(.12+.9*crest)*(.427+.73*breaker);
        if(w.x< -1.26){
          float aft=-w.x-1.47;
          float broad=smoothstep(0.,.68,aft)*(1.-smoothstep(1.87,3.659,aft));
          float wave=abs(w.y)-.31-.32*aft+.122*ripple2;
          float body=broad*speed*(.406+.594*dip);
          float wake=body*exp(-1.93*wave*wave);
          distortion.y+=.021*wake*sin(aft*7.3+wave*5.6-7.461282*t);
          foam+=wake*breaker*(.313+.57*crest)*(.2+.8*smoothstep(.02,.676,cos(wave*12.7+ripple*5.16-t*3.01069)));
        }
      }
      // A broken white cap races out beyond the three physical splash
      // crowns. Its displaced reflection decays into a second, softer ring.
      if(surge.z>=0.&&surge.z<3.7){
        vec2 radial=q-surge.xy;
        float r=length(radial),age=surge.z;
        float v=r-age*(7.11-.643*age)+.19*slope;
        float a=exp(-8.9*v*v),b=exp(-3.82*(v+1.106)*(v+1.106));
        float life=(1.-smoothstep(.52,3.7,age))*smoothstep(0.,.16,age);
        distortion+=radial/max(r,.01)*(.067*a-.032*b)*life;
        foam+=(a+.437*b)*life*(.45+.776*smoothstep(.13,.71,ripple));
      }
      // An irregular shadow precedes the mantle. Successive pressure
      // rings disturb the reflected town as the arms rise and submerge.
      float sink=0.;
      if(undertow.z>.001){
        vec2 d=(q-undertow.xy)*vec2(.768,1.);
        float r=length(d)+slope*.217;
        sink=(1.-smoothstep(.541,2.953,r))*undertow.z;
        float crown=1.-smoothstep(.32,1.79,abs(r-1.04));
        float w=cos(13.462*r-6.81*t+3.4*ripple);
        float crest=smoothstep(.74,.972,w)*smoothstep(.227,.711,ripple2);
        distortion+=d/max(.174,r)*sink*(.023*w+.011*sin(5.12*t));
        foam+=undertow.z*crown*(.251+.801*undertow.w)*(.137+crest);
      }
      // The same expanding front in the Blender foam and its reflection.
      if(echo.w>.002){
        vec2 radial=q-echo.xy;
        float d=length(radial);
        float r=(d-echo.z+(.5-ripple)*.017)*18.;
        float crest=exp(-r*r)*echo.w;
        distortion+=.023*crest*radial/max(.041,d);
        foam+=crest*(.236+.121*cos(7.2*atan(radial.y,radial.x)));
      }
      // Small expanding rings from the four leaks in the sunken shipment.
      if(clarity>0.&&abs(q.x-1.65)<3.1&&abs(q.y+5.5)<1.1){
        for(int i=0;i<4;i++){
          vec4 ring=rings[i];
          vec2 radial=q-ring.xy;
          float r=length(radial);
          float z=(r-ring.z+(.5-ripple)*.007)*63.;
          float wave=exp(-z*z)*ring.w;
          distortion+=.008*wave*radial/max(.03,r);
          foam+=wave*(.189+.127*cos(7.2*atan(radial.y,radial.x)+t*.78539816));
        }
      }
      vec3 refl=texture2D(reflection,uv+distortion).rgb;
      vec3 eye=normalize(cameraPosition-pos);
      float fresnel=pow(1.-abs(eye.z),2.);
      vec3 a=mix(vec3(.035,.254,.308),vec3(.082,.612,.618),base*.649+.21*ripple);
      vec3 sun=(lightView*vec4(pos,1.)).xyz*.5+.5;
      float vis=step(sun.z-.001,texture2D(sunMap,sun.xy).r);
      a*=.797+.274*vis;
      a=mix(a,vec3(.051,.146,.213),dusk*.85);
      vec3 color=mix(a,refl,.313+fresnel*.34);
      // Colour and picking use the very same refracted ray. Keep labels
      // discrete across edges, even with bilinear colour and supersampling.
      float cargo=0.;
      if(clarity>0.){
        vec2 bend=.141*distortion+vec2(.00053*(ripple2-ripple),0.);
        bend.x*=size.y/size.x;
        vec2 ray=clamp(uv+bend,vec2(0.),vec2(1.));
        ivec2 dims=textureSize(bedMap,0);
        ivec2 texel=min(ivec2(ray*vec2(dims)),dims-1);
        float code=floor(texelFetch(bedMap,texel,0).a*255.+.5);
        float cover=code>=128.?(code-128.)/127.:step(.5,code);
        float angle=smoothstep(.066,.809,abs(eye.z));
        float nearView=1.-smoothstep(6.5,31.,distance(cameraPosition,pos));
        float pass=clamp(clarity*cover*mix(.611,.928,nearView)*mix(.374,1.,angle),0.,.946);
        vec3 bed=texture2D(bedMap,ray).rgb;
        color=mix(color,bed,pass);
        if(code<128.&&pass>.085)cargo=code;
      }
      color*=1.-.206*contact;
      color=mix(color,vec3(.122,.166,.284),.71*sink);
      color=mix(color,vec3(.747,.945,.96)*(1.-.424*dusk),min(.824,foam));
      float sparkle=smoothstep(.706,.847,ripple*.559+ripple2*.441);
      color+=vec3(.622,.871,.794)*sparkle*(.111+.295*vis)*(1.-.8*dusk);
      color+=refl*vec3(.362,.184,.055)*smoothstep(.784,.971,refl.r)*windowLight*(cargo>.5?.314:1.);
      // Glimmer of the reflected paper lamps, cut into strokes by small ripples.
      vec2 channel=abs(vec2(abs(pos.x)-3.41,pos.y+2.64));
      float wick=exp(-2.83*channel.x*channel.x-.117*channel.y*channel.y);
      float bridge=exp(-.24*pow(abs(pos.y+.343),2.))*exp(-.135*pos.x*pos.x);
      float chop=smoothstep(.551,.801,ripple+.104*sin(q.x*16.66+base*6.2));
      color+=vec3(.961,.427,.083)*(wick*.512+bridge*.498)*windowLight*(.18+.73*dusk)*chop;
      // The canal carries the portal glow back to the village. Bright
      // interference runs away from the crossing, then settles to glass.
      float lockX=q.x>0.?locks.x:locks.y;
      vec2 deck=abs(q-vec2(lockX,locks.z));
      if(deck.x<5.6&&deck.y<3.552){
        float shore=1.-smoothstep(1.745,2.922,deck.y);
        float spray=1.-smoothstep(1.2,4.61,abs(swimmer.x-lockX));
        float reach=exp(-.376*deck.x*deck.x)*shore;
        float r=deck.x+.27*slope;
        float wave=.5+.5*cos(17.*r-13.08997*time+4.*slope);
        vec3 seam=mix(vec3(.151,.084,.471),vec3(.067,.557,.689),ripple);
        float rim=exp(-6.*abs(deck.y-1.916)-.582*deck.x);
        color=mix(color,mix(seam*.71,refl,.593),.818*reach);
        color+=vec3(.011,.571,.716)*(rim*(.39+.43*wave)+reach*(.026+.119*wave));
        color+=vec3(.248,.684,.873)*spray*(.611+.317*contact)*pow(wave,5.)*shore*exp(-.432*deck.x);
        color+=vec3(.117,.588,.603)*exp(-abs(r)*16.84)*shore;
      }
      // Match haze at the two banks. The long-lens view from the drone
      // otherwise sees a hard seam between a misty hillside and the river.
      float depth=dot(pos-cameraPosition,direction);
      float diff=max(0.,depth-focus-4.72);
      float haze=1.-exp(-.068*fog*diff);
      haze=max(haze,smoothstep(18.,45.,length(pos.xy))*.267*fog);
      vec3 farCol=mix(vec3(1.,.834,.661),vec3(.078,.143,.293),pow(dusk,1.46));
      color=mix(color,farCol,min(.989,haze));
      gl_FragColor=vec4(color,cargo/255.);
    }`
  });
  return {u,paint,river,submerged:glassWater(u,noise)};
}
export function finish(u){
  const mat=new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,blending:T.NoBlending,
    vertexShader:'varying vec2 at;void main(){at=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`
      varying vec2 at;
      uniform sampler2D rColor,rDepth;
      uniform vec2 size;
      uniform float nearZ,farZ,focus,focusBlur,focusOffset,ink,halo,contrast,chroma,selected,dusk,frustum,wire,rush,outbreak,swarm;
      float burst(float t,float w){float q=(outbreak-t)/w;return exp(-q*q);}
      uniform vec3 direction,up;
      ${noise}
      float depth(vec2 p){return nearZ*farZ/(farZ-textureLod(rDepth,p,0.).r*(farZ-nearZ));}
      float ID(vec2 p){return floor(textureLod(rColor,p,0.).a*255.+.5);}
      void main(){
        vec2 dx=vec2(1./size.x,0.),dy=vec2(0.,1./size.y);
        float z=depth(at);
        float defocus=smoothstep(.226,.811,abs((z-focus-focusOffset)/max(focus,6.35)));
        if(z<focus)defocus*=1.-rush*.946;
        float radius=min(19.,focusBlur*defocus*size.y*.009)*(1.-wire);
        vec3 c=texture2D(rColor,at).rgb;
        float edge=0.;
        if(z>=farZ-.5) {
          vec2 offset=(at-.5)*frustum;
          offset.x*=size.x/size.y;
          float altitude=(direction.z+up.z*offset.y)*inversesqrt(1.+dot(offset,offset));
          c=sky(altitude,dusk);
        }else{
          float w=depth(at-dx),e=depth(at+dx),n=depth(at+dy),s=depth(at-dy);
          float z0=z*frustum/size.y;
          edge=smoothstep(z0*1.94,z0*7.14,max(abs(w+e-2.*z),abs(n+s-2.*z)));
          c=mix(c,vec3(.104,.074,.114),edge*ink*(1.-defocus)*.645*(1.-wire));
        }
        if(radius>.33){
          vec2 dir=vec2(1.,0.);float weight=1.;
          for(int j=1;j<=16;j++){
            dir=mat2(-.737,.676,-.676,-.737)*dir;
            vec2 p=at+dir*radius*sqrt(float(j)/16.)/size;
            float z1=depth(p);
            // Far silhouettes share the focus blur across the sky.
            float horizon=step(32.,z)*step(32.,z1);
            float a=max(horizon,step(z-focus*.174,z1))*(1.-step(farZ-.5,z1));
            c+=a*textureLod(rColor,p,0.).rgb;weight+=a;
          }
          c/=weight;
        }
        if(halo>.001){
          vec3 warm=vec3(0.);
          for(int i=0;i<8;i++){
            float a=6.283185*float(i)/8.;
            vec2 d=vec2(cos(a),sin(a))*size.y/size;
            vec3 b=textureLod(rColor,at+d*.0087,0.).rgb;
            vec3 g=textureLod(rColor,at+d*.022,0.).rgb;
            warm+=b*smoothstep(.847,1.,b.r)*.71+g*smoothstep(.889,1.,g.r)*.29;
          }
          c+=halo*vec3(.33,.207,.091)*warm/8.;
        }
        c=vec3(.5)+(c-.5)*contrast;
        c+=vec3(.002,.024,.061)*max(0.,1.-dot(c,vec3(.82,1.16,.45)));
        c*=vec3(1.006,.991,.994);
        c=mix(vec3(dot(c,vec3(.28,.55,.17))),c,chroma);
        c+=vec3(.012,.008,.032)+.015*(hash(gl_FragCoord.xy)-.5);
        c*=1.-.226*dot(at-.5,at-.5);
        if(outbreak>1.58&&outbreak<33.256){
          // Short split-channel echoes on the corrupting beats. Keep clean
          // intervals long enough to read the labels and see the locks.
          float cut=burst(3.148,.152)+burst(5.154,.131)+burst(7.72,.219)+burst(8.538,.171)
            +burst(9.969,.28)+burst(11.412,.162)+burst(12.47,.168)+burst(17.13,.171)
            +burst(19.927,.156)+burst(20.602,.17)+burst(21.23,.167)+burst(22.588,.147)
            +burst(25.96,.165)+burst(27.401,.196)+burst(29.42,.316)+burst(31.017,.188);
          float T=floor(outbreak*13.);
          float lane=floor(at.y*49.);
          float code=hash(vec2(lane,T));
          vec2 tile=floor(at*vec2(19.,62.));
          float block=hash(tile+T);
          float split=(.087*swarm+cut*.774)*step(.754,code);
          split+=.479*cut*step(.843,block);
          if(split>.02){
            vec2 off=vec2(size.y/size.x,0.);
            vec2 d=off*(.008+.064*code*code)*split*sign(fract(code*6.71)-.5);
            vec2 coord=clamp(at+d,.001,.999);
            vec2 err=off*(.0026+.014*split);
            vec3 smear=vec3(textureLod(rColor,coord+err,0.).r,textureLod(rColor,coord,0.).g,
                textureLod(rColor,coord-err,0.).b);
            if(depth(coord)<farZ-1.)c=mix(c,smear,.776*min(1.,split));
            c+=min(1.,split)*step(.861,block)*vec3(.264,.062,.231);
          }
        }
        if(selected>.5){
          float m=float(ID(at)==selected),e=0.;
          for(int k=0;k<12;k++){
            float a=float(k)*.523599;
            e=max(e,abs(float(ID(at+vec2(cos(a),sin(a))*3.3/size)==selected)-m));
          }
          c=mix(c,vec3(1.,.899,.571),.095*m);
          c=mix(c,mix(vec3(1.,.672,.202),vec3(1.,.967,.794),m),e);
        }
        gl_FragColor=vec4(c,1.);
      }`
  });
  const scene=new T.Scene(),camera=new T.Camera(),m=new T.Mesh(new T.PlaneGeometry(2,2),mat);
  m.frustumCulled=false;scene.add(m);
  return {scene,camera};
}
