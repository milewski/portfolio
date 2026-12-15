import * as T from 'three';

// Two sealed panes from the Blender enclosure. Only the RGB channels
// take the specular pass. The original part ID in alpha stays clickable
// through the panel and the focus buffer still sees the fins and keycaps.
export function caseGlass(world,u){
  const group=world.getObjectByName('Crosshair • corner glass');
  if(!group)return;
  const glass=new T.ShaderMaterial({
    uniforms:{dusk:u.dusk,mirror:u.mirror},
    transparent:true,depthWrite:false,allowOverride:false,
    blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,
    blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,side:T.FrontSide,
    vertexShader:`
      varying vec3 positionWS,normalWS,local;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        local=position;
        positionWS=p.xyz;
        normalWS=mat3(modelMatrix)*normal;
        gl_Position=projectionMatrix*viewMatrix*p;
      }
    `,
    fragmentShader:`
      uniform float dusk,mirror;
      varying vec3 positionWS,normalWS,local;
      void main(){
        vec3 eye=normalize(cameraPosition-positionWS);
        vec3 n=normalize(normalWS);
        float edge=pow(1.-clamp(abs(dot(eye,n)),0.,1.),3.);
        // Passing highlights of the pale sky and long workshop windows.
        vec3 ray=reflect(-eye,n);
        ray.z*=mirror;
        float u=ray.x*.42+ray.y*.63+ray.z*.71;
        float pane=smoothstep(.034,.051,u)*(1.-smoothstep(.103,.114,u));
        float line=1.-smoothstep(.002,.011,abs(u-.007));
        float attic=smoothstep(.48,.81,ray.z);
        vec3 tint=mix(vec3(.164,.345,.489),vec3(.134,.168,.361),dusk);
        vec3 sky=mix(vec3(.72,.914,1.),vec3(.368,.518,.719),dusk);
        vec3 sheen=mix(tint,sky,clamp(.651*pane+.823*line+attic*.429+edge,0.,1.));
        float alpha=.052+.084*pane+.064*line+.134*attic+.287*edge;
        gl_FragColor=vec4(sheen,alpha);
      }
    `
  });
  group.traverse(node=>{if(node.isMesh)node.material=glass});
  return glass;
}
