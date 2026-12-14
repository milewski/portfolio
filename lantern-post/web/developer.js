import {settings} from './pigment.js';
const defaults={...settings,dusk:.254};
const $=id=>document.getElementById(id);
const groups=[
  ['Lighting',['dusk','Nightfall',0,1],['sunlight','Sunlight',0,2.25],['fill','Sky fill',0,2],['azimuth','Sun angle',-80,80,1],['windowLight','Lanterns',0,2.5],['fog','Haze',0,2],['clarity','Water clarity',0,1.5]],
  ['Post-processing',['ink','Edge ink',0,1],['halo','Glow',0,2],['contrast','Contrast',.7,1.5],['chroma','Saturation',0,1.65],['focusBlur','Lens blur',0,2.2],['focusOffset','Focal offset',-15,15,.1]],
  ['Camera',['verticalFov','Base FOV',24,61,1]],
  ['Rendering',['speed','Speed',.05,2,.05],['pixelScale','Pixel scale',.5,1.45,.05]]
];
export function devTools(renderer,paint,mark,resize,onTime){
  const uniforms=paint.uniforms,panel=$('developer'),canvas=renderer.domElement;
  const metricLabels=['FPS','Frame ms','P95 ms','CPU ms','GPU ms','Pick CPU ms','Draw calls','Triangles','Vertices','Lens','Focus','Scale','Sound sources','Binaural','Dropouts'];
  const counters=metricLabels.map(title=>{
    const span=document.createElement('span');
    span.textContent=title;
    const value=document.createElement('strong');value.textContent='—';
    span.append(value);$('metrics').append(span);return value;
  });
  const controls={};
  function update(id,value){
    uniforms[id].value=value;
    const ctrl=controls[id];
    ctrl.input.value=value;
    ctrl.output.textContent=(id==='azimuth'||id==='verticalFov')?value+'°':id==='pixelScale'?Math.round(value*100)+'%':value.toFixed(ctrl.digits);
    if(id==='dusk')onTime(value);
    if(id==='pixelScale')resize();
    mark();
  }
  for(const [heading,...items] of groups){
    const h=document.createElement('h2');h.textContent=heading;$('sliders').append(h);
    for(const [id,text,min,max,step=.01] of items){
      const el=document.createElement('label'),input=document.createElement('input'),output=document.createElement('output');
      Object.assign(input,{type:'range',min,max,step,value:uniforms[id].value,id:'dev-'+id});
      input.setAttribute('aria-label',text);
      controls[id]={input,output,digits:step===1?0:2};
      input.oninput=()=>update(id,+input.value);
      output.textContent=Number(input.value).toFixed(controls[id].digits);
      if(id==='pixelScale')output.textContent='100%';
      if(id==='azimuth'||id==='verticalFov')output.textContent=input.value+'°';
      el.append(text,input,output);$('sliders').append(el);
    }
  }

  $('restore').onclick=()=>{for(const id of Object.keys(controls))update(id,defaults[id])};
  function wire(){
    paint.wireframe=!panel.hidden&&$('wire').checked;
    uniforms.wire.value=+paint.wireframe;
    counters[7].parentElement.firstChild.nodeValue=paint.wireframe?'Lines':'Triangles';
    mark();
  }
  $('wire').onchange=wire;
  const gl=renderer.getContext(),timer=gl.getExtension('EXT_disjoint_timer_query_webgl2');
  let active=null,query=null,frames=0,last=0,cpu=0,gpu=null,pick=null,since=0;
  const samples=[];
  function toggle(){
    panel.hidden=!panel.hidden;
    $('devToggle').setAttribute('aria-pressed',String(!panel.hidden));
    since=performance.now();frames=0;last=0;cpu=0;samples.length=0;
    if(query){gl.deleteQuery(query);query=null}
    wire();
  }
  $('devToggle').onclick=$('dismiss').onclick=toggle;
  addEventListener('keydown',e=>{
    if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
    const key=e.key.toLowerCase();
    if(key==='d'||(!panel.hidden&&key==='escape'))toggle();
    if(key==='f'){if(panel.hidden)toggle();$('wire').checked=!$('wire').checked;wire()}
  });
  const compact=n=>n<1000?n:n<1e6?(n/1000).toFixed(1)+'k':(n/1e6).toFixed(2)+'m';
  return {
    syncDusk(v){const c=controls.dusk;c.input.value=v;c.output.textContent=v.toFixed(2)},
    get open(){return !panel.hidden},
    picked(ms){pick=ms},
    start(){
      if(panel.hidden||!timer)return;
      if(query&&gl.getQueryParameter(query,gl.QUERY_RESULT_AVAILABLE)){
        if(!gl.getParameter(timer.GPU_DISJOINT_EXT))gpu=gl.getQueryParameter(query,gl.QUERY_RESULT)*1e-6;
        gl.deleteQuery(query);query=null;
      }
      if(!query&&frames%4===0){
        active=gl.createQuery();gl.beginQuery(timer.TIME_ELAPSED_EXT,active);
      }
    },
    frame(now,start,vertices,lod){
      if(panel.hidden)return;
      if(active){gl.endQuery(timer.TIME_ELAPSED_EXT);query=active;active=null}
      if(last&&now>last)samples.push(now-last);
      last=now;frames++;cpu+=performance.now()-start;
      if(now-since<440)return;
      const stats=renderer.info.render;
      const mix=window.soundStatus?.(),spatial=mix?.stage;
      const points=spatial?.emitters,hq=points?.filter(g=>g.model==='HRTF').length;
      samples.sort((a,b)=>a-b);
      const ms=(now-since)/frames;
      const values=[Math.round(1000/ms),ms.toFixed(1),(samples[Math.floor(samples.length*.95)]??ms).toFixed(1),
        (cpu/frames).toFixed(2),gpu?.toFixed(2)??'—',pick?.toFixed(2)??'—',stats.calls,
        paint.wireframe?compact(stats.lines):compact(stats.triangles),compact(vertices),
        (360/Math.PI*Math.atan(uniforms.frustum.value*.5)).toFixed(1)+'°',uniforms.focus.value.toFixed(1)+' m',
        Math.round(uniforms.size.value.x/canvas.clientWidth*100)+'%',
        points?.length??'—',spatial?.headphones?hq+'/'+spatial.budget:'—',mix?.playback?.underrunEvents??'—'];
      values.forEach((v,i)=>counters[i].textContent=v);
      $('resolution').textContent=canvas.dataset.samples;
      $('level').textContent=lod;
      since=now;frames=0;cpu=0;samples.length=0;
    }
  };
}
