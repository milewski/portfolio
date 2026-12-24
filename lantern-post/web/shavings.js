import * as T from 'three';

// Each spinning shaving is keyed in Blender. The printed side samples
// the viewer's actual picture so a change of camera survives the rip.
export function shavings(scene,page,reel){
  const {p,index}=reel.stage.groups.Paper;
  const drawings=reel.tracks.filter(tr=>reel.stage.prints[tr.id][0]==='Paper');
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(p.flat(),3));
  geometry.setIndex(index);geometry.computeVertexNormals();
  const sample=new T.InstancedBufferAttribute(new Float32Array(drawings.length*3),3);
  sample.setUsage(T.DynamicDrawUsage);geometry.setAttribute('stock',sample);
  const material=new T.ShaderMaterial({
    uniforms:{page:{value:page}},side:T.DoubleSide,depthTest:true,
    vertexShader:`
      attribute vec3 stock;
      varying vec2 localP;
      varying vec3 src,norm;
      void main(){
        localP=vec2(position.x,sign(position.y)*.5);
        mat3 coords=mat3(instanceMatrix);
        vec3 n=normal/vec3(dot(coords[0],coords[0]),dot(coords[1],coords[1]),dot(coords[2],coords[2]));
        norm=normalize(coords*n);
        src=stock;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 localP;
      varying vec3 src,norm;
      uniform sampler2D page;
      void main(){
        vec2 p=localP;
        if(abs(p.x)>.42+.05*sin(23.*p.y+src.z)+.04*sin(59.*p.y))discard;
        vec3 cream=vec3(1.,.982,.875);
        vec3 tint=texture2D(page,src.xy+.031*localP).rgb;
        vec3 paper=gl_FrontFacing?mix(tint,cream,.19):cream;
        float f=abs(dot(normalize(norm),normalize(vec3(-.28,.662,.56))));
        paper*=.68+.426*f;
        if(abs(p.x)>.398)paper=mix(paper,cream,.773);
        gl_FragColor=vec4(paper,1.);
      }`
  });

  const mesh=new T.InstancedMesh(geometry,material,drawings.length);
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.name='Shavings';mesh.renderOrder=2;mesh.frustumCulled=false;scene.add(mesh);
  const m=new T.Matrix4(),pos=new T.Vector3(),q=new T.Quaternion(),scale=new T.Vector3();
  return (t,view)=>{
    const tick=reel.frame(t);
    mesh.count=0;
    for(const tr of drawings){
      const v=tr.sample(tick);
      if(Math.abs(v[0])>.54*view.x||Math.abs(v[1])>.55*view.y||v[7]<.001||v[8]<.0001||v[9]<.0001)continue;
      const [u,w,phase]=reel.stage.prints[tr.id][1];
      m.compose(pos.fromArray(v),q.fromArray(v,3).normalize(),scale.fromArray(v,7));
      sample.setXYZ(mesh.count,u,.5+w/view.y,phase);
      mesh.setMatrixAt(mesh.count++,m);
    }
    mesh.visible=mesh.count>0;
    if(mesh.visible)sample.needsUpdate=mesh.instanceMatrix.needsUpdate=true;
  };
}
