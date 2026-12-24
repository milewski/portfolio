import * as T from 'three';
import {loadWorld} from './load.js';
import {album} from './frames.js';
import {pigments,finish} from './pigment.js';
import {riverbed} from './riverbed.js';
import {lowWater,canalLag,shoreShadows} from './low-water.js';
import {performanceDesk,motionLibrary} from './reel.js';
import {seedFreight} from './freight.js';
import {terminal} from './editor.js';
import {typing} from './typing-live.js';
import {atmosphere} from './air.js';
import {angleFor,VillageOrbit,canopy} from './lens.js';
import {guide} from './trip.js';
import {haven,readHaven} from './haven.js';
import {readWatch,watch} from './watch.js';
import {flight,cinema} from './flight.js';
import {player} from './incident-player.js';
import {theatre} from './incident.js';
import {direction} from './incident-camera.js';
import {cues,villageDelta,fastForward} from './incident-score.js';
import {alarm} from './alarm.js';

import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {ink,binary} from './kraken.js';
import {promenade} from './promenade.js';
import {westTerrace} from './walker.js';
import {caseGlass} from './case-glass.js';
import {createToys,readToys} from './toys.js';

async function native(id){
  return new GLTFLoader().parseAsync(await binary(id),'');
}
import {inkCamera,inkCues} from './ink-score.js';
import {swarmCamera} from './swarm-score.js';

const $=id=>document.getElementById(id),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const params=new URLSearchParams(location.search);
// A short link can land on the exact photograph, even in the offline file.
// The album is the sole source of the framing, light and animation clock.
const photo=album[Number(params.get('photo'))-1];
if(photo&&!params.has('view')&&!params.has('frame')){
  for(const [key,value] of new URLSearchParams(photo.pose))if(!params.has(key))params.set(key,value);
  params.set('portrait',photo.stop);
  params.set('paused','');
}
const has=k=>params.has(k),num=(k,v)=>has(k)?Number(params.get(k)):v;
async function start(){
  if(has('frame'))document.documentElement.classList.add('plate');
  const underlay=has('frame')&&has('underlay');
  const canvas=$('picture'),renderer=new T.WebGLRenderer({canvas,powerPreference:'high-performance',preserveDrawingBuffer:has('frame'),antialias:false});
  renderer.info.autoReset=false;
  const gl=renderer.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info');
  const software=debug&&/swiftshader|llvmpipe|basic render/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL));
  const {paint,river,u,submerged}=pigments();
  const typeCode=terminal(u);
  seedFreight(num('seed',has('frame')||has('portrait')?0:crypto.getRandomValues(new Uint32Array(1))[0]||1));
  const [town,motions,rush,swarm,timepiece,harbor,lineFile,toysFile,visitorFile,walkSpace]=await Promise.all([
    loadWorld(paint),motionLibrary(),loadWorld(paint,'towpath'),loadWorld(paint,'bugs'),readWatch(),readHaven(),
    native('promenade'),readToys(),native('walker'),has('frame')?null:binary('walkSpace')
  ]);
  const {world,rigs,names,objects}=town;
  const desk=performanceDesk(town,motions,{rush,swarm},paint,u);
  const keyboard=typing(town,motions);
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(34,innerWidth/innerHeight,u.nearZ.value,u.farZ.value);
  cam.up.set(0,0,1);
  const orbit=new VillageOrbit(cam,canvas);
  orbit.enableDamping=true;orbit.dampingFactor=.162;orbit.rotateSpeed=.52;orbit.zoomToCursor=false;
  orbit.minDistance=.82;orbit.maxDistance=38;
  orbit.screenSpacePanning=false;
  if(!has('frame'))orbit.ceiling=canopy(world);
  const sun=new T.OrthographicCamera(-22,22,22,-22,.1,89);sun.up.set(0,0,1);
  const handheld=matchMedia('(pointer:coarse)').matches;
  const w=software?1024:handheld?2048:3072;
  const shadow=new T.WebGLRenderTarget(w,w,{depthTexture:new T.DepthTexture(w,w)});
  const depth=new T.MeshDepthMaterial({side:T.DoubleSide});
  shoreShadows(depth,u);
  u.sunMap.value=shadow.depthTexture;u.shadowStep.value=1/w;
  const target=new T.WebGLRenderTarget(2,2,{depthTexture:new T.DepthTexture(2,2),minFilter:T.NearestFilter,magFilter:T.NearestFilter});
  const refl=new T.WebGLRenderTarget(2,2);
  u.reflection.value=refl.texture;
  u.rColor.value=target.texture;u.rDepth.value=target.depthTexture;
  const post=finish(u);
  const paper=new T.WebGLRenderTarget(2,2,{depthBuffer:false});
  const [surprise,kraken]=await Promise.all([theatre(paper,motions),ink(world,rigs,paint,u,paper)]);
  const ocean=inkCamera(cam);
  const direct=direction(cam),chase=swarmCamera(cam);
  const react=alarm(world,u,desk.actors,motions.alarm);
  let eventTime=has('frame')?num('incident',-1):-1;
  let bugTime=has('frame')?num('bugs',-1):-1;
  let inkTime=has('frame')?num('kraken',-1):-1;
  const composite=new T.Scene(),compositeCam=new T.Camera();
  const resolve=new T.ShaderMaterial({
    uniforms:{sheet:{value:paper.texture},pitch:{value:new T.Vector2()}},
    blending:T.NoBlending,depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`uniform sampler2D sheet;uniform vec2 pitch;varying vec2 v;
      void main(){
        vec2 d=.257*pitch;
        vec3 sum=texture2D(sheet,v+d).rgb+texture2D(sheet,v-d).rgb;
        sum+=texture2D(sheet,v+vec2(-d.x,d.y)).rgb+texture2D(sheet,v+vec2(d.x,-d.y)).rgb;
        gl_FragColor=vec4(mix(sum*.25,texture2D(sheet,v).rgb,.148),1.);
      }`
  });
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),resolve);quad.frustumCulled=false;composite.add(quad);
  scene.add(world);const skies=atmosphere(world,rigs,u,cam,motions.air,objects);
  const water=world.getObjectByName('River').children.find(item=>item.isMesh);
  water.material=river;
  let bottom;
  u.clarity.value=T.MathUtils.clamp(num('clarity',1),0,1.5);
  u.dusk.value=num('dusk',.254);
  const rad=a=>a*Math.PI/180;
  function view(read){
    const a=rad(read('yaw',-2.83)),b=rad(read('tilt',22.46)),dist=read('distance',33.5);
    orbit.target.set(read('x',0),read('y',.369),read('z',2.779));
    cam.position.copy(orbit.target).addScaledVector(V(Math.sin(a)*Math.cos(b),-Math.cos(a)*Math.cos(b),Math.sin(b)),dist);
    orbit.update();
  }
  let changed=true,quality=1;
  const home={aim:orbit.target.clone(),eye:cam.position.clone()};
  // A portrait link preserves the original 3:2 composition on other displays.
  // Widen the field on phones without pulling the eye through roofs or signs.
  const framing={blend:has('portrait')?1:0,stop:num('portrait',0),lock:0,keys:0};
  function lensAngle(distance,lock=framing.lock){
    const base=u.verticalFov.value;
    let normal=angleFor(distance,cam.aspect,base);
    // On narrow screens stay in the clear pocket between Ferris and the
    // hoist. Retreating through the crane would cover the keyboard.
    if(framing.desk&&cam.aspect<1.108)
      normal=Math.min(101,Math.atan(Math.tan(rad(normal)*.5)*1.108/cam.aspect)*360/Math.PI);
    // The camera sits inside the travelling load's swept path. Use a
    // wider lens here so the crane never crosses the sloth's face or hands.
    if(framing.balloon){
      // Make room for both the highest knot and the last falling shard
      // without changing the approach to the elephant's close-up.
      const fit=1+.08*T.MathUtils.smoothstep(distance,6.19,8.86);
      normal=Math.atan(Math.tan(rad(normal)*.5)*fit)*360/Math.PI;
    }
    if(framing.keys){
      const controls=1+.22*(1-T.MathUtils.smoothstep(innerHeight,336,654));
      const fit=1.465*Math.max(controls,1.297/cam.aspect);
      const wide=Math.atan(Math.tan(rad(normal)*.5)*fit)*360/Math.PI;
      normal=T.MathUtils.lerp(normal,Math.min(121,wide),framing.keys);
    }
    if(lock&&cam.aspect<.913){
      const arch=Math.atan(Math.tan(rad(normal)*.5)*.913/cam.aspect)*360/Math.PI;
      normal=T.MathUtils.lerp(normal,Math.min(104,arch),lock);
    }
    // Leave room for the feet above the toolbar on a short screen.
    // Widen the live shot in place, preserving prints and the film lens.
    if(framing.parade&&cam.aspect>1&&innerHeight<1010){
      const room=.222*(1-T.MathUtils.smoothstep(innerHeight,390,1010))*
        (1-framing.blend)*(1-T.MathUtils.smoothstep(distance,7,12))*T.MathUtils.smoothstep(cam.aspect,1,1.28);
      normal=Math.atan(Math.tan(rad(normal)*.5)*(1+room))*360/Math.PI;
    }
    if(!framing.blend||has('fov'))return num('fov',normal);
    const half=Math.tan(rad(angleFor(distance,1.5,base))*.5);
    const fit=Math.atan(half*Math.max(1,1.5/cam.aspect))*360/Math.PI;
    return T.MathUtils.lerp(normal,Math.min(109,Math.max(normal,fit)),framing.blend);
  }
  function lens(force=false){
    const angle=lensAngle(cam.position.distanceTo(orbit.target));
    if(force||Math.abs(angle-cam.fov)>1e-5){
      cam.fov=angle;u.frustum.value=Math.tan(rad(angle)*.5)*2;
      cam.updateProjectionMatrix();
    }
  }
  function resize(){
    changed=true;
    const width=innerWidth,height=innerHeight,r=num('ratio',software?.88:Math.min(2.16,Math.sqrt((handheld?2850000:7900000)/(width*height))))*u.pixelScale.value*quality;
    const ratio=Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE)/Math.max(width,height),r);
    const a=Math.round(width*ratio),b=Math.round(height*ratio);
    renderer.setPixelRatio(Math.min(devicePixelRatio,ratio));renderer.setSize(width,height,false);
    canvas.dataset.samples=a+' × '+b+' internal';
    paper.setSize(a,b);resolve.uniforms.pitch.value.set(1/canvas.width,1/canvas.height);
    bottom?.resize(a,b);
    target.setSize(a,b);refl.setSize(Math.round(a*.48),Math.round(b*.48));u.size.value.set(a,b);
    cam.aspect=width/height;lens(true);
  }
  view((key,fallback)=>fallback);
  home.aim.copy(orbit.target);home.eye.copy(cam.position);
  view(num);resize();addEventListener('resize',resize);
  const clock={t:num('t',has('kraken')?3.26:has('frame')?5.108:0),dispatch:.18,phase:0,paused:has('frame')||has('paused')||matchMedia('(prefers-reduced-motion: reduce)').matches};
  let last=performance.now(),frame=0;
  const locks=haven(harbor,{world,names,u,paint,handheld,software});
  const keepsake=watch(timepiece,{world,names,u,paint,params,clock,mark:()=>changed=true});
  const line=promenade(lineFile,{world,names,paint});
  caseGlass(world,u);
  const ui=has('frame')?null:guide({renderer,cam,world,keepsake,keyboard,locks,dolly:motions.dolly,orbit,target,u,paint,names,home,framing,lensAngle,mark:()=>changed=true,resize,clock});
  orbit.addEventListener('change',()=>{changed=true});
  const show=ui&&player({clock,world,ui,speed:u.speed,mark:()=>changed=true,resetDelta:()=>last=performance.now()});
  if(show){eventTime=show.time;bugTime=show.bugs??-1;inkTime=show.ink??-1;window.incidentStatus=show.inspect}
  const tour=cinema(cam,world);
  let stepDelta=1/60;
  const pilot=ui&&flight({cam,world,clock,locks,ui,show,params,mark:()=>changed=true,speed:u.speed,cinema:tour});
  clock.flight=pilot;
  const toys=createToys({toysFile,world,cam,rigs,paint,names,clock,ui,mark:()=>changed=true,speed:u.speed,show,params});
  const walker=westTerrace(visitorFile,{renderer,target,walkSpace,world,cam,line,paint,names,clock,ui,mark:()=>changed=true,show,params});
  const traffic={drone:null},villageRadio={},droneAnchor=world.getObjectByName('Kite • printed guards');
  const excursion=clock.excursion={
    get active(){return toys.active||walker.active},
    start(kind){return kind==='walk'?walker.start():toys.start(kind)}
  };
  u.paradeInk.value.set(names.indexOf('FrankenPHP'),names.indexOf('Composer'));
  // Cache joints once. The grade pivots on both carriers affect the real
  // sole positions, including pitch at the bridge abutments.
  function contact(name,shoe,inv,where,offset,dy,dz){
    const mount=world.getObjectByName(name),feet=mount.getObjectsByProperty('name',shoe);
    if(feet.length!==4)throw Error(name+' needs four feet');
    return ()=>{
      if(!mount.visible||mount.scale.x<.01){where.w=0;return}
      mount.updateWorldMatrix(true,false);
      inv.copy(mount.matrixWorld).invert();
      const p=mount.matrixWorld.elements;
      where.set(p[12],p[13],p[14],1);
      for(let i=0;i<4;i++){
        const foot=feet[i],grade=foot.parent;
        u.soles.value[offset+i].set(0,dy,dz).applyQuaternion(foot.quaternion).add(foot.position)
          .applyQuaternion(grade.quaternion).add(grade.position);
      }
    };
  }
  const hooves=contact('Express • Ollama','Hoof',u.courierInverse.value,u.roving.value,0,-.044,-.517);
  const soles=contact('FrankenPHP • parade','FrankenPHP • step',u.marchInverse.value,u.procession.value,4,-.018,-.53);
  function groundContact(){hooves();soles()}
  const tide=lowWater(town,u);
  bottom=riverbed(world,u,submerged);
  bottom.resize(target.width,target.height);
  function draw(force=false,visitor=null){
    lens();
    const act=eventTime>=0;
    const squall=inkTime>=0?inkCues(inkTime,clock.t):null;
    let {eye,range}=act?direct(eventTime,orbit.target):bugTime>=0?chase(bugTime,orbit.target):squall?ocean(squall,orbit.target):{eye:cam,range:cam.position.distanceTo(orbit.target)};
    const story=act?cues(eventTime):null;
    const sceneTime=squall?squall.scene:clock.t+(act?villageDelta(eventTime):Math.max(0,bugTime));
    tide.reset();kraken.restore();
    const phase=clock.phase;
    // The short film replays real visitor input at a fixed frame rate.
    if(visitor)keyboard.key(visitor);
    const typeDelta=visitor!==null?1/60:clock.paused?0:stepDelta*u.speed.value;
    const cut=keyboard.prepare(typeDelta,!act&&!squall&&bugTime<0&&!pilot?.active&&!excursion.active&&!show?.invited);
    const impact=act||squall||bugTime>=0?null:toys.impact();
    const lag=clock.paused?0:canalLag(impact,toys.active)*(toys.active?1:u.speed.value);
    const whale=desk.animate(sceneTime,clock.dispatch,squall,eventTime,bugTime,eye.aspect,phase,pilot?.binding(),lag);
    keyboard.play(whale,cut,typeDelta);
    kraken.perform(squall,whale);
    groundContact();
    // Apply live drone controls before the bridge measures clearance.
    // Both walkers and vehicles then use the current deck height.
    if(pilot?.active)({eye,range}=pilot.direct(stepDelta));
    traffic.drone=pilot?.active&&!pilot.levels()?.realm?droneAnchor.position:null;
    traffic.walker=walker.radio?.position??null;traffic.dt=stepDelta;
    line.tick(sceneTime+phase,eventTime,eye.aspect,whale,traffic);
    toys.sync(sceneTime+phase,!act&&!squall&&bugTime<0&&!pilot?.active);
    tide.fit(impact,whale,impact?toys.boatPosition():null);
    walker.sync(sceneTime+phase);
    let spaceScene;
    if(toys.active)({eye,range,spaceScene}=toys.direct(stepDelta));
    else if(walker.active)({eye,range}=walker.direct(stepDelta));
    else if(!ui&&has('build')&&!act&&bugTime<0&&!squall)({eye,range}=tour.tour((sceneTime+phase)%48));
    keepsake.sync();
    typeCode(whale,bugTime);
    react(eventTime);
    u.rush.value=story?.bridge??0;
    u.swimmer.value.set(whale.x,whale.y,whale.z,whale.speed);
    u.dip.value=whale.run*(.5-.5*Math.cos(whale.phase-.624));
    u.time.value=sceneTime+phase+(act?fastForward(eventTime):0);u.focus.value=range;
    u.frustum.value=2*Math.tan(rad(eye.fov)*.5);
    eye.updateMatrixWorld();eye.getWorldDirection(u.direction.value);
    u.up.value.setFromMatrixColumn(eye.matrixWorld,1);
    skies(u.time.value);
    renderer.info.reset();
    if(spaceScene){
      renderer.setRenderTarget(null);renderer.render(spaceScene,eye);
    }else if(!pilot?.renderRealm(renderer,eye,target)){
      locks.render(renderer,eye,whale);
      if(force||frame%(handheld?5:3)===0){
        const angle=rad(u.azimuth.value);
        u.sunDir.value.set(Math.sin(angle),-.642,Math.cos(angle)).normalize();
        sun.position.copy(u.sunDir.value).multiplyScalar(42);sun.lookAt(0,0,0);sun.updateMatrixWorld();
        u.lightView.value.multiplyMatrices(sun.projectionMatrix,sun.matrixWorldInverse);
        renderer.setRenderTarget(shadow);scene.overrideMaterial=depth;water.visible=false;
        renderer.render(scene,sun);scene.overrideMaterial=null;water.visible=true;
        bottom.shadow(renderer,sun,depth);
      }
      if(force||changed||frame%(handheld?3:2)===0){
        renderer.setRenderTarget(refl);renderer.setClearColor(0xb8c6cd,0);water.visible=false;
        u.mirror.value=-1;world.scale.z=-1;world.position.z=2*u.surge.value.w;
        renderer.render(scene,eye);
        world.scale.z=1;world.position.z=0;u.mirror.value=1;water.visible=true;
      }
      bottom.draw(renderer,eye,paint.wireframe);
      renderer.setRenderTarget(target);renderer.setClearColor(0x000000,0);
      renderer.render(scene,eye);
      bottom.expose(renderer,eye);
      const downsample=target.width>canvas.width*1.124;
      const split=!underlay&&inkTime>1.51&&inkTime<23.26,tear=!underlay&&eventTime>=0;
      renderer.setRenderTarget(downsample||tear||split?paper:null);
      renderer.render(post.scene,post.camera);
      if(tear)surprise.draw(renderer,eventTime,downsample);
      if(split)kraken.draw(renderer,squall,downsample);
      if(downsample){
        resolve.uniforms.sheet.value=tear?surprise.output.texture:split?kraken.output.texture:paper.texture;
        renderer.setRenderTarget(null);renderer.render(composite,compositeCam);
      }
    }
    if(show){
      if(clock.paused||show.invited||document.hidden)show.silence();
      else{
        const radio=pilot.levels()??toys.levels()??villageRadio;
        radio.riders=line.riders;radio.walk=walker.radio;
        show.room(eye,range,u.dusk.value,sceneTime+phase,whale,sceneTime+clock.dispatch,
          sceneTime+phase+(act?fastForward(eventTime):0),act?'cve':squall?'kraken':bugTime>=0?'bugs':'',radio);
      }
    }
    changed=false;frame++;
  }
  let sampleStart=0,samples=0;
  function adapt(now){
    if(ui.dev.open||clock.paused||has('ratio')||document.hidden){samples=0;return}
    if(!samples)sampleStart=now;
    if(++samples<72)return;
    // Step down supersampling only after a sustained slowdown. Camera motion,
    // the post-process and the hover buffer keep the same pixel mapping.
    const ms=(now-sampleStart)/(samples-1);
    if(ms>21.7&&ms<200&&quality>.58){quality=Math.max(.58,quality*.832);resize()}
    samples=0;
  }
  const tick=(now)=>{
    const dt=Math.max(0,Math.min(.1,(now-last)*.001));last=now;
    eventTime=show.tick(dt);bugTime=show.bugs??-1;inkTime=show.ink??-1;
    stepDelta=dt;pilot.tick(dt);toys.tick(dt);walker.tick(dt);
    const exploring=pilot.active||excursion.active;
    keepsake.tick(dt,!show.locked&&!exploring);
    if(!exploring)ui.updateCamera(now);
    if((!clock.paused&&!show.invited)||changed||ui.dev.open){
      const began=performance.now();ui.dev.start();
      draw(clock.paused&&changed);
      ui.dev.frame(now,began,ui.verts,clock.paused?'Paused':'Live');
    }
    if(clock.paused||document.hidden||show.invited)show.silence();
    if(!show.locked&&!exploring)ui.pick(now);
    if(!show.invited)adapt(now);
    requestAnimationFrame(tick);
  };
  window.renderTime=(time,dusk,pose,incident=-1,bugs=-1,octopus=-1,visitor=null)=>{
    eventTime=incident;bugTime=bugs;inkTime=octopus;
    clock.t=time;
    if(dusk!=null)u.dusk.value=dusk;
    if(pose){
      const [x,y,z,distance,yaw,tilt]=pose,a=rad(yaw),b=rad(tilt);
      orbit.target.set(x,y,z);
      cam.position.copy(orbit.target).addScaledVector(V(Math.sin(a)*Math.cos(b),-Math.cos(a)*Math.cos(b),Math.sin(b)),distance);
      // Offline film poses are authored separately from interactive input.
      if(ui)orbit.update();else cam.lookAt(orbit.target);
    }
    draw(true,visitor);
  };
  if(show){
    // Queue the incident programs and geometry before lighting the first
    // visible frame. A real draw also creates the pipeline for the offscreen
    // paper target, which compileAsync on the town alone would miss.
    // Use a frame after Moby is lifted into the paper scene (12.372 s).
    // Its animated fins need the prop shader with morph targets enabled.
    eventTime=-1;bugTime=-1;inkTime=12.62;
    draw(true);
    eventTime=-1;bugTime=17.131;inkTime=-1;
    draw(true);
    eventTime=14.666;bugTime=-1;
    draw(true);
    eventTime=show.time;bugTime=show.bugs??-1;inkTime=show.ink??-1;
    if(target.width>canvas.width*1.124)
      await renderer.readRenderTargetPixelsAsync(surprise.output,0,0,1,1,new Uint8Array(4));
    else
      await renderer.readRenderTargetPixelsAsync(paper,0,0,1,1,new Uint8Array(4));
  }
  draw(true);
  if(pilot){
    window.droneStatus=pilot.inspect;pilot.open();pilot.tick(0);
    window.toyStatus=toys.inspect;toys.open();toys.tick(0);
    window.walkStatus=walker.inspect;walker.open();walker.tick(0);
    if(pilot.active||excursion.active)draw(true);
    else ui.attachPortrait();
  }
  last=performance.now();
  document.documentElement.dataset.ready='true';$('loading').hidden=true;
  if(!has('frame'))requestAnimationFrame(tick);
}
start().catch(e=>{
  console.error(e);
  const cover=$('loading'),explain=document.createElement('span'),retry=document.createElement('button');
  explain.textContent=/WebGL/i.test(e.message)?'This village needs a browser with WebGL 2 enabled.':e.message;
  retry.textContent='Try again';retry.onclick=()=>location.reload();
  cover.replaceChildren(explain,retry);
});
