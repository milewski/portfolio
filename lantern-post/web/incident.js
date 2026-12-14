import * as T from 'three';
import {dispatchPatch} from './patch.js';
import {shavings} from './shavings.js';
import {makeMite} from './mite.js';
import {cues} from './incident-score.js';
import {tornPaper,fibres} from './deckle.js';

export async function theatre(paper,motions){
  const mite=await makeMite(motions.mite);
  const output=new T.WebGLRenderTarget(1,1,{depthBuffer:true});
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-10,10,5,-5,.1,60);
  cam.position.z=24;
  const frame=new T.Vector2();
  const uniforms={grain:{value:fibres()},page:{value:paper.texture},beetle:{value:mite.target.texture},
    moment:{value:0},size:{value:new T.Vector2()},texel:{value:new T.Vector2()},zoom:{value:1},
    grip:{value:new T.Vector4()},wind:{value:new T.Vector4()},alert:{value:new T.Vector4()}};
  const material=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,blending:T.NoBlending,
    vertexShader:'varying vec2 at;void main(){at=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:tornPaper});
  const sheet=new T.Mesh(new T.PlaneGeometry(2,2),material);
  sheet.frustumCulled=false;sheet.renderOrder=-100;scene.add(sheet);
  const scraps=shavings(scene,paper.texture,motions.confetti);
  const rescue=dispatchPatch(scene,motions.post,motions.confetti);
  let w=0,h=0;
  function resize(){
    w=paper.width;h=paper.height;
    const s=Math.min(.861,w/h*.952);
    frame.set(w/h*10/s,10/s);
    cam.left=-frame.x*.5;cam.right=-cam.left;
    cam.top=frame.y*.5;cam.bottom=-cam.top;
    cam.updateProjectionMatrix();
    mite.resize(h*s);output.setSize(w,h);
    uniforms.size.value.set(w,h);uniforms.zoom.value=s;
    uniforms.texel.value.set(1/mite.target.width,1/mite.target.height);
  }
  return {output,resize,draw(renderer,t,downsample){
    if(w!==paper.width||h!==paper.height)resize();
    const c=cues(t);
    if(t>1.2&&t<18.21)mite.draw(renderer,c);
    scraps(t,frame);rescue(c,frame);
    uniforms.moment.value=t;
    uniforms.grip.value.set(c.scratch,c.split,c.heave,c.pull);
    uniforms.wind.value.set(c.open,c.reach,c.rattle,c.roar);
    uniforms.alert.value.set(c.fear,c.hit,c.bridge,c.yaw);
    renderer.setRenderTarget(downsample?output:null);renderer.render(scene,cam);
  }};
}
