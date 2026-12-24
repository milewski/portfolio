import * as T from 'three';
import {loadWorld} from './load.js';
import {acting} from './reel.js';

export async function makeMite(clip){
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-6.1,6.1,5.74,-5.74,.1,44);
  camera.up.set(0,0,1);camera.position.set(0,-19,5);camera.lookAt(0,0,5);
  const target=new T.WebGLRenderTarget(8,8);
  target.texture.generateMipmaps=true;
  target.texture.minFilter=T.LinearMipmapLinearFilter;
  const mat=new T.ShaderMaterial({
    side:T.DoubleSide,blending:T.NoBlending,
    uniforms:{pulse:{value:0},hit:{value:0}},
    vertexShader:`
      attribute vec3 pigment;
      attribute vec4 properties;
      varying vec3 col,n,p,site;
      varying vec4 info;
      void main(){
        vec4 point=modelMatrix*vec4(position,1.);
        p=point.xyz;n=normalMatrix*normal;
        site=position;info=properties;col=pigment;
        gl_Position=projectionMatrix*viewMatrix*point;
      }`,
    fragmentShader:`
      uniform float pulse,hit;
      varying vec3 col,n,p,site;
      varying vec4 info;
      float hash(vec3 d){d=fract(d*.1433);d+=dot(d,d.yzx+19.17);return fract((d.x+d.y)*d.z);}
      void main(){
        vec3 N=normalize(n);
        vec3 light=normalize(vec3(-.453,.773,.617));
        float t=floor(info.x+.5);
        float ao=info.z/255.;
        float ndl=max(0.,dot(N,light));
        float rim=pow(1.-abs(N.z),2.66);
        float edge=pow(1.-abs(N.z),5.);
        float back=max(0.,dot(N,vec3(.804,.458,-.368)));
        float spec=pow(max(0.,dot(N,normalize(light+vec3(.05,0,1.)))),35.);
        vec3 base=col*(vec3(.607,.52,.747)+vec3(.601,.543,.432)*ndl+.093*N.y);
        base+=vec3(.654,.224,.168)*back*back*(.58+col*.57);
        base+=rim*mix(vec3(.275,.197,.374),vec3(.976,.551,.312),max(back,0.))*.812;
        if(t==0.)base+=vec3(.054,.034,.071)*hash(floor(site*244.));
        if(t==1.)base+=vec3(.167,.096,.131)*spec;
        if(t==2.)base+=vec3(.167,.106,.073)*spec+vec3(.113,.054,.028);
        if(t==4.)base+=vec3(1.,.83,.491)*spec*.51;
        if(t==5.)base+=.123*col;
        if(t==8.)base=col*vec3(1.137,1.058,.836)+vec3(.048,.033,.016)+pulse*vec3(.033,.078,.103);
        if(t==9.)base=col*(.77+.221*max(0.,N.y))+vec3(.051,.017,.014)*spec;
        float shade=.515+.558*ao;
        base*=shade;
        if(t==3.)base=col*1.093+vec3(.115,.029,.021)*pulse;
        if(t==6.||t==7.)base=col;
        if(t<6.)base*=1.-edge*.37;
        base+=vec3(.076,.031,.047)*pulse+vec3(.314,.236,.127)*hit;
        // Layer code in alpha lets the tips hook over the printed surface
        // while the torso still vanishes behind the back of the page.
        gl_FragColor=vec4(base,info.y/255.);
      }`
  });
  const {world,objects}=await loadWorld(mat,'burrow');
  scene.add(world);
  for(const o of objects){
    const arm=o.name.endsWith(' arm');
    const hand=/^(Grip|Lower)/.test(o.name);
    const face=o.name!=='Carapace'&&o.name!=='Incident tag';
    const opacity=arm?58:hand?255:face?153:83;
    for(const m of o.children)if(m.isMesh){
      const props=m.geometry.getAttribute('properties');
      for(let k=0;k<props.count;k++)props.setY(k,opacity);
    }
  }
  const apply=acting(clip,objects),animate=c=>apply(c.t);
  return {target,scene,camera,animate,
    resize(h){
      const r=Math.min(1900,Math.ceil(h*.11)*10);
      target.setSize(Math.round(1.22*r),Math.round(1.148*r));
    },
    draw(renderer,c){
      animate(c);
      mat.uniforms.pulse.value=c.roar;mat.uniforms.hit.value=c.hit;
      renderer.setRenderTarget(target);renderer.setClearColor(0x130d22,0);renderer.render(scene,camera);
    }
  };
}
