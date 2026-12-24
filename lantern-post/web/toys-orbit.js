// The globe, sunlit village, clouds, stars, flight medals and satellite are
// drawn in orbit.blend. One material shades the Blender mesh groups.
// The sky is a reverse view of the same enclosing sphere as the stars.
import * as T from 'three';

const {abs,sin,cos,min,max,acos,atan2,exp,PI}=Math;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const clamp=(n,a=0,b=1)=>min(b,max(a,n));
const damp=(x,b,k,dt)=>x+(b-x)*(1-exp(-dt*k));

function enamel(clock, radius){
  return new T.ShaderMaterial({
    side:T.DoubleSide,blending:T.NoBlending,vertexColors:true,
    uniforms:{time:clock,radius:{value:radius}},
    vertexShader:`
      attribute vec4 _lamp;
      varying vec3 p,n,pigment,info;
      varying float cavity;
      void main(){
        p=(modelMatrix*vec4(position,1.)).xyz;
        n=normalize(mat3(modelMatrix)*normal);
        pigment=color.rgb;
        info=_lamp.xyz*255.;
        cavity=_lamp.w;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      uniform float time,radius;
      varying vec3 p,n,pigment,info;
      varying float cavity;
      // The arc around the water is computed from the camera ray so its
      // width remains in planet units as the navigator changes altitude.
      float halo(vec3 ray){
        float t=max(dot(ray,-cameraPosition),0.);
        float altitude=length(cameraPosition+t*ray)-radius;
        return exp(-max(altitude,0.)*4.18);
      }
      float grit(vec3 p){
        vec3 q=fract(p*vec3(.1067,.1137,.0973));
        q+=dot(q,q.yzx+19.19);
        return fract((q.x+q.y)*q.z);
      }
      float field(vec3 p){
        vec3 base=floor(p),d=fract(p);
        d=d*d*(3.-2.*d);
        vec2 ends=vec2(1.,0.);
        return mix(mix(mix(grit(base),grit(base+ends.xyy),d.x),
                       mix(grit(base+ends.yxy),grit(base+ends.xxy),d.x),d.y),
                   mix(mix(grit(base+ends.yyx),grit(base+ends.xyx),d.x),
                       mix(grit(base+ends.yxx),grit(base+1.),d.x),d.y),d.z);
      }
      void main(){
        vec3 N=normalize(n),U=normalize(p),V=normalize(cameraPosition-p);
        float style=floor(info.x+.5);
        vec3 blue=vec3(.209,.565,.821);
        vec3 day=normalize(vec3(-.45,-.69,.74));
        vec3 rgb;
        if(style==36.||style==37.){
          vec3 dir=-V;
          float h=halo(dir);
          float band=.5+.5*dot(dir,normalize(vec3(-.34,.26,.746)));
          float plume=pow(max(0.,1.-abs(dot(dir,normalize(vec3(.323,-.36,-.83)))+.173)),4.);
          float curl=field(dir*6.14+.27);
          float haze=field(dir*14.+curl*2.)*.53+field(dir*39.-curl)*.257+field(dir*97.)*.147;
          vec3 space=mix(vec3(.026,.034,.088),vec3(.077,.139,.262),band);
          float scarf=pow(1.-abs(sin(dot(dir,vec3(1.2,.24,-1.18))+.52*curl)),3.);
          space+=vec3(.287,.131,.168)*scarf*pow(haze+.28*curl,2.);
          float sunset=pow(max(dot(dir,normalize(vec3(.197,.616,.747))),0.),16.);
          space+=vec3(.28,.16,.075)*sunset*(.71+.51*haze);
          space+=vec3(.174,.063,.21)*plume*(.14+haze+curl*.37);
          space+=vec3(.041,.104,.131)*smoothstep(.27,.82,haze)*(.47+plume);
          float dust=field(dir*451.);
          space+=vec3(1.,.94,.791)*.39*smoothstep(.855,.943,dust);
          space+=blue*(.548*h+.198*sqrt(h));
          space+=vec3(.528,.307,.136)*pow(h,.56)*(.37+.52*plume);
          if(style==37.){
            float pulse=.82+.18*sin(info.z*.313+time*(1.82+info.y/234.));
            space=mix(space,sqrt(pigment),pulse);
          }
          gl_FragColor=vec4(space,1.);
          return;
        }
        float light=dot(N,day),sky=dot(N,U),angle=clamp(dot(V,N),0.,1.);
        float rim=pow(1.-angle,3.);
        vec3 c=pow(max(vec3(.001),pigment),vec3(.45455));
        float high=length(p)-radius;
        float sun=.5+.5*dot(U,day);
        float gold=smoothstep(.22,.85,sun);
        vec3 key=mix(vec3(.511,.552,.734),vec3(1.18,1.071,.927),smoothstep(-.563,.872,light));
        rgb=c*key;
        rgb*=.862+.138*max(0.,sky);
        rgb+=vec3(.066,.033,.051)*(1.-max(0.,sky))*(1.-max(0.,light));
        if(high<1.56)rgb*=mix(vec3(.68,.788,.94),vec3(1.068,1.017,.968),gold);
        if(style==31.){
          float glint=pow(max(dot(reflect(-day,N),V),0.),46.);
          float sunlit=smoothstep(-.45,.68,light);
          float swell=field(U*9.+time*.047);
          float chop=field(U*vec3(33.,56.,70.)+vec3(.36,-.03,.27)*time+swell);
          float surf=smoothstep(.641,.911,chop)*smoothstep(.26,.83,swell);
          float froth=field(U*vec3(104.,180.,151.)+chop*2.+vec3(.34,.51,.66)*time);
          rgb=mix(vec3(.035,.163,.286),vec3(.038,.437,.538),sunlit);
          rgb+=vec3(.029,.198,.152)*(swell-.349)+glint*vec3(.854,.614,.399)*(.42+froth);
          rgb+=vec3(.152,.344,.264)*surf*(.55+.45*sunlit);
          rgb+=vec3(.558,.579,.49)*smoothstep(.721,.873,froth)*smoothstep(.44,.669,chop);
          rgb+=vec3(.027,.185,.141)*smoothstep(.026,.381,1.-cavity);
          rgb+=rim*vec3(.131,.216,.362);
          if(info.y>1.)rgb=mix(rgb,c,.43+.139*sin(time*.82+info.z));
        }else if(style==41.){
          vec2 v=vec2(9.*p.y,32.*p.z);
          float streak=.5+.5*sin(v.x*3.4+v.y+time*3.2);
          float scan=.5+.5*sin(length(v)*4.78-time*2.65);
          rgb=mix(vec3(.156,.064,.487),vec3(.155,.898,1.),.14+.46*scan+.374*streak);
        }else if(style==35.){
          rgb=mix(vec3(.473,.597,.784),vec3(1.,.955,.863),smoothstep(-.692,.82,light));
          rgb+=vec3(.068,.038,.015)*rim;
        }else if(style==3.||style==34.||style==40.){
          rgb=c*(1.026+.137*sin(time*3.+.41*info.z));
          rgb+=vec3(.129,.076,.051);
        }else{
          float metal=style==19.?1.:.24;
          float brush=field(p*35.)*.083+field(p*139.)*.039;
          rgb*=.935+brush;
          if(style==19.){
            float glint=dot(reflect(-V,N),normalize(vec3(.469,.627,.73)));
            rgb+=vec3(.238,.18,.107)*smoothstep(.69,.94,glint);
            rgb+=vec3(.072,.121,.171)*pow(max(0.,dot(N,V)),13.);
          }
          rgb+=vec3(.897,.884,.733)*metal*pow(max(0.,dot(reflect(-day,N),V)),21.)*.43;
          rgb+=rim*vec3(.072,.131,.143);
        }
        if(length(p)<radius+1.35&&style!=31.&&style!=35.&&style!=34.){
          float low=1.-smoothstep(.109,.24,length(p)-radius);
          rgb*=1.-.136*low*(1.-max(dot(N,U),0.));
        }
        if(style!=31.)rgb*=mix(vec3(.16,.203,.336),vec3(1.),smoothstep(.285,1.,cavity)*.87+.13);
        float horizon=1.-max(0.,dot(U,V));
        if(length(p)<radius+1.6)rgb=mix(rgb,vec3(.442,.765,.958),.25*pow(horizon,5.));
        float curve=clamp(1.-high/1.7,0.,1.);
        rgb=mix(rgb,vec3(.247,.371,.588),curve*min(.178,.001046*dot(p-cameraPosition,p-cameraPosition)));
        rgb*=vec3(1.008,1.002,.986);
        gl_FragColor=vec4(rgb,1.);
      }`
  });
}

export function atlas(file,upperStage){
  const scene=new T.Scene(),root=file.scene.children[0];
  const time={value:0},stations=[];
  const knots={};
  root.traverse(o=>{if(o.userData.part)knots[o.userData.part]=o});
  const radius=knots.Planet.userData.span;
  const finish=enamel(time,radius);
  root.quaternion.identity();
  const orbiter=upperStage.clone(true);
  orbiter.name='Skylark • upper stage';
  const ship=new T.Group();
  ship.add(orbiter);
  orbiter.position.set(0,0,-.175);
  orbiter.scale.setScalar(1);
  orbiter.quaternion.identity();
  const jets=[];
  root.traverse(o=>{
    if(o.isMesh)o.material=finish;
    if(o.userData.region){
      const name=o.userData.region==='Lantern Post'?'Village':o.userData.region;
      stations.push({marker:o,name,normal:o.position.clone().normalize()});
    }
  });
  orbiter.traverse(o=>{
    if(o.isMesh)o.material=finish;
    if(o.userData.motor==='flame')jets.push(o);
    o.visible=true;
  });
  scene.add(root,ship);
  const mixer=new T.AnimationMixer(root);
  // The two small vehicles keep their own pace while the trade winds
  // turn much more slowly. All tracks retain their Blender keyframes.
  const film=file.animations[0];
  const reels=new Map();
  const punch=film.tracks.find(t=>t.name==='StampPunch.scale')?.createInterpolant();
  for(const track of film.tracks){
    const name=track.name.slice(0,track.name.lastIndexOf('.'));
    if(name==='StampPunch')continue;
    const tempo=name==='Clouds'?.124:name==='Spark'?.319:name.startsWith('Stamp')?.73:.963;
    if(!reels.has(tempo))reels.set(tempo,[]);
    reels.get(tempo).push(track);
  }
  for(const [tempo,tracks] of reels){
    const action=mixer.clipAction(new T.AnimationClip('Orbit '+tempo,film.duration,tracks));
    action.timeScale=tempo;
    action.play();
  }
  const up=V(),nose=V(),right=V(),delta=V(),goal=V(),bank=V(),axis=V(),old=V();
  const axes=new T.Matrix4();
  const found=new Set();
  let steer=0,drive=0,height=0,rate=0,course=0,odometer=0,near=0,next=0,distance=0;
  let last='',lastTime=-6,follow=false,orbitTime=0;
  function reset(){
    found.clear();
    up.set(-.259,-.89,-.383).normalize();
    nose.copy(stations[0].normal).addScaledVector(up,-stations[0].normal.dot(up)).normalize();
    orbitTime=0;last='';lastTime=-6;
    next=0;near=0;odometer=0;follow=false;
    steer=rate=0;drive=1.62;height=2.23;
    stations.forEach(s=>{s.marker.visible=true;s.marker.scale.setScalar(1);s.reached=-1});
    tick(0,{turn:0,forward:0,lift:0});
  }
  function route(){
    const home=found.size===stations.length;
    let score=-2,nearest=-2;
    for(let i=0;i<stations.length;i++){
      const s=stations[i],cosine=s.normal.dot(up);
      if(cosine>nearest){near=i;nearest=cosine}
      if(!found.has(i)&&cosine>score){next=i;score=cosine}
      if(!found.has(i)&&cosine>Math.cos(.207)){
        found.add(i);last=s.name;lastTime=orbitTime;
        s.reached=orbitTime;
      }
      if(s.reached>=0&&s.marker.visible){
        const elapsed=orbitTime-s.reached;
        if(punch&&elapsed<.587)s.marker.scale.fromArray(punch.evaluate(elapsed));
        else s.marker.visible=false;
      }
    }
    if(home||found.size===stations.length){next=0;follow=false}
    const dest=stations[next].normal;
    distance=acos(clamp(dest.dot(up),-1,1));
    course=atan2(dest.dot(right),dest.dot(nose));
  }
  function tick(dt,input){
    orbitTime+=dt;time.value=orbitTime;
    mixer.setTime(orbitTime);
    if(input.turn)follow=false;
    const steering=follow?-clamp(course*1.21,-1,1):input.turn;
    const throttle=input.brake?.23:input.forward<0?.497:input.forward>0?3.765:1.63;
    steer=damp(steer,steering*1.5,4.3,dt);
    drive=damp(drive,throttle,3.2,dt);
    rate=damp(rate,input.lift*1.73,4.9,dt);
    height=clamp(height+rate*dt,1.972,5.22);
    // Integrate a great-circle arc, carrying the local tangent basis over
    // both poles. Heading input is independent of longitude, including
    // when the vehicle crosses the international date line.
    nose.applyAxisAngle(up,steer*dt);
    const arc=drive*dt/(radius+height);
    odometer+=arc;
    old.copy(up);
    up.multiplyScalar(cos(arc)).addScaledVector(nose,sin(arc)).normalize();
    nose.multiplyScalar(cos(arc)).addScaledVector(old,-sin(arc)).normalize();
    right.crossVectors(nose,up).normalize();
    nose.crossVectors(up,right).normalize();
    ship.position.copy(up).multiplyScalar(radius+height);
    axis.copy(nose).addScaledVector(up,.15+.19*rate).normalize();
    // Local Z points towards the nose, local -Y is the sunlit hull.
    bank.crossVectors(axis,right).normalize();
    axes.makeBasis(right,bank,axis);
    ship.quaternion.setFromRotationMatrix(axes);
    ship.rotateZ(-steer*.31);
    ship.scale.setScalar(2.162);
    for(let i=0;i<jets.length;i++){
      const flame=jets[i];
      flame.scale.z=(.26+.139*drive)*(1+.087*sin(orbitTime*25+i*1.76));
    }
    route();
  }
  function camera(eye,aim,view,aspect){
    const portrait=clamp(1/aspect-1,0,1.8);
    eye.up.copy(up);
    const p=ship.position;
    if(view===1){
      // Pull the lens to the side to see the entire little planet and the
      // passing rocket in silhouette. The horizon remains stable at the poles.
      goal.copy(up).multiplyScalar(.639+.49*max(0,height-2.23));
      delta.copy(right).multiplyScalar(8.266).addScaledVector(up,7.028).addScaledVector(nose,-3.922);
      eye.position.copy(goal).addScaledVector(delta,(1+.42*portrait)*(1.079+.136*(height-2.23)));
      aim.copy(goal).addScaledVector(up,.58);
      return 64;
    }
    if(view===2){
      eye.position.copy(p).addScaledVector(nose,-2.25).addScaledVector(up,1.501);
      aim.copy(p).addScaledVector(nose,1.35).addScaledVector(up,-1.21);
      return 59+5*portrait;
    }
    eye.position.copy(p).addScaledVector(up,2.829+portrait).addScaledVector(nose,-3.986-.4*portrait)
      .addScaledVector(right,1.642+.33*steer);
    aim.copy(up).multiplyScalar(radius+.51+.732*(height-2.23)).addScaledVector(nose,1.682);
    return 56+6*portrait;
  }
  const radToDeg=180/PI;
  function inspect(){
    return {time:orbitTime,height,speed:drive,visited:[...found].map(i=>stations[i].name),
      next:stations[next].name,nearby:stations[near].name,bearing:course*radToDeg,
      lat:Math.asin(up.z)*radToDeg,lon:atan2(up.x,-up.y)*radToDeg,
      orbitDistance:odometer,auto:follow,tangent:nose.toArray(),normal:up.toArray()};
  }
  return {scene,ship,finish,reset,tick,camera,inspect,toggle(){follow=!follow},
    get visited(){return found.size},get total(){return stations.length},
    get found(){return orbitTime-lastTime<2.15?last:''},get heading(){return course},
    get next(){return stations[next].name},get distance(){return distance},
    get auto(){return follow},get speed(){return drive},get height(){return height}};
}
