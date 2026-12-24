import * as T from 'three';

// The submerged collection shares the village reel, but does not appear in
// the reflected town. The depth-only pass still receives their shadows.
export function riverbed(world,uniforms,material){
  const bed=world.getObjectByName('Beneath the canal');
  if(!bed)throw Error('Missing Blender collection beneath the canal');
  const scene=new T.Scene();
  scene.add(bed);
  scene.overrideMaterial=material;
  // Snell projection lifts a point up to the waterline. Bounds calculated
  // from its original vertices alone can flicker at the top of a wide view.
  bed.traverse(o=>{if(o.isMesh)o.frustumCulled=false});
  const front=world.getObjectByName('Tailwind • echo 0');
  const plumes=bed.getObjectsByProperty('name','Air pearl').filter((_,i)=>i%4===0);
  if(plumes.length!==uniforms.rings.value.length)throw Error('Missing bubble streams on the sandbar');
  const target=new T.WebGLRenderTarget(2,2);
  uniforms.bedMap.value=target.texture;
  // A weak phosphor glow falls on the book, mouse and sand after sunset.
  const tube=bed.getObjectByName('jQuery • tube set');
  tube.localToWorld(uniforms.phosphor.value.set(-.142,-.875,.049));
  return {
    resize(a,b){
      const scale=Math.min(1,Math.sqrt(5200000/(a*b)));
      target.setSize(Math.max(1,Math.round(a*scale)),Math.max(1,Math.round(b*scale)));
    },
    shadow(renderer,light,depth){
      if(uniforms.clarity.value<=0&&uniforms.surge.value.w>=0)return;
      const clear=renderer.autoClear;
      renderer.autoClear=false;
      scene.overrideMaterial=depth;
      renderer.render(scene,light);
      renderer.autoClear=clear;
      scene.overrideMaterial=material;
    },
    draw(renderer,eye,wire){
      const level=uniforms.surge.value.w;
      material.wireframe=wire;
      uniforms.echo.value.set(front.parent.position.x,front.parent.position.y,front.scale.x,front.scale.z*front.parent.scale.x);
      if(uniforms.clarity.value<=0)return;
      // Each lead bead gets one ripple. Read the keyed pose, including
      // paused shots and reverse seeks, instead of running a second clock.
      for(let i=0;i<plumes.length;i++){
        const p=plumes[i].position;
        const rise=T.MathUtils.clamp((p.z+.115-level)/.097,0,1);
        uniforms.rings.value[i].set(p.x,p.y,.018+rise*.199,Math.sin(Math.PI*rise));
      }
      renderer.setRenderTarget(target);
      renderer.setClearColor(0,0);
      renderer.render(scene,eye);
    },
    expose(renderer,eye){
      if(uniforms.surge.value.w>=0)return;
      // Use the town's real depth buffer and original picking IDs for
      // everything above the moving surface, even with clarity turned off.
      const clear=renderer.autoClear;
      renderer.autoClear=false;
      uniforms.exposed.value=1;
      renderer.render(scene,eye);
      uniforms.exposed.value=0;
      renderer.autoClear=clear;
    }
  };
}

export function glassWater(u,noise){
  return new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,blending:T.NoBlending,
    vertexShader:`
      uniform vec3 direction;
      uniform vec4 surge;
      uniform float exposed;
      attribute vec3 pigment;
      attribute vec4 properties;
      varying vec3 base,n,pos;
      varying vec4 info;
      void main(){
        vec4 p=modelMatrix*vec4(position,1.);
        pos=p.xyz;
        n=mat3(modelMatrix)*normal;
        base=pigment;
        info=properties;
        // Evaluate Snell's law (water index 4/3) on the optical axis. Use
        // a shared compression for the whole bed so even very thin printed
        // details stay on the plane of their cover, at any viewing angle.
        float c=max(.17,abs(direction.z));
        if(exposed<.5)p.z=surge.w+min(0.,p.z-surge.w)*c*inversesqrt(.7777778+c*c);
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`
      uniform sampler2D sunMap;
      uniform mat4 lightView;
      uniform vec3 sunDir,phosphor;
      uniform vec4 surge,pools[6];
      uniform float exposed;
      uniform float shadowStep;
      uniform float time,dusk,sunlight,windowLight,fill,wire;
      varying vec3 base,n,pos;
      varying vec4 info;
      ${noise}

      // The curved streaks on the sand follow the projected sun, so the
      // patterns break naturally across the crate, the fish and the weeds.
      float dapple(vec2 p,float t){
        p+=.27*vec2(sin(2.74*p.y+t)+sin(p.x*2.1-1.5*t),
                    cos(2.22*p.x-.5*t)+cos(p.y*2.34+1.25*t));
        float a=sin(5.3*p.x+.69*cos(3.9*p.y-t)+t)+.57*sin(5.26*p.y-1.25*t);
        float b=cos(4.07*p.y+1.32*cos(3.81*p.x+.75*t)+1.5*t)+.49*sin(7.13*p.x-t);
        float k=abs(abs(a)-abs(b));
        return (1.-smoothstep(.016,.206+min(.16,.31*fwidth(k)),k))*(.55+.45*cos(a+b));
      }

      // Distances to the two nearest grains define an irregular network
      // of small shrinkage cracks. Keep their edges soft under minification.
      float cracks(vec2 p){
        p+=.093*vec2(sin(5.81*p.y),cos(6.37*p.x));
        vec2 cell=floor(p),f=fract(p);
        float a=8.,b=8.;
        for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
          vec2 off=vec2(float(i),float(j));
          vec2 seed=cell+off;
          vec2 d=off+.12+.76*vec2(hash(seed),hash(seed+vec2(173.,42.)))-f;
          float r=dot(d,d);
          b=min(b,max(a,r));a=min(a,r);
        }
        float aa=min(.187,length(fwidth(p)));
        return (1.-smoothstep(.004,.042+aa,b-a))*(1.-smoothstep(.022,.171,aa));
      }
      void main(){
        float height=pos.z-surge.w;
        bool dry=exposed>.5;
        if(dry?height<-.0004:(surge.w<0.&&height>0.))discard;
        float d=max(0.,-height);
        float density=1.-smoothstep(1.55,3.61,d);
        if(density<.001){gl_FragColor=vec4(0.);return;}
        float s=floor(info.x+.5);
        float ao=info.z/255.;
        vec3 N=normalize(n);
        vec3 V=normalize(cameraPosition-pos);
        vec3 L=normalize(vec3(sunDir.xy*.65,.88));
        vec3 light=(lightView*vec4(pos+N*.015,1.)).xyz*.5+.5;
        float visible=0.;
        vec2 ray=vec2(.312,.166);
        for(int i=0;i<6;i++){
          visible+=step(light.z-.00036,textureLod(sunMap,light.xy+ray*shadowStep*1.61,0.).r);
          ray=mat2(-.826,.748,-.748,-.826)*ray;
        }
        visible*=.1666667;
        float day=1.-.869*dusk;
        float top=.5+.5*N.z;
        float direct=smoothstep(-.24,.95,dot(L,N));
        vec2 p=pos.xy+L.xy*d;
        float caustic=dapple(p,.523598776*time);
        float clouds=noise(p*1.87+vec2(.194*sin(time*.39269908),.21*cos(time*.523598776)));
        vec3 albedo=base;
        float wet=0.,pool=0.,edge=0.;
        if(dry){
          vec2 q=pos.xy;
          float silt=noise(q*.92),fine=noise(q*6.43);
          float shore=height+.041*(fine-.5);
          wet=1.-smoothstep(.053,.622,shore+.233*(silt-.5));
          edge=1.-smoothstep(.005,.052+.43*fwidth(shore),abs(shore-.037));
          if(s==6.){
            // Ochre alluvium, thin bands of pale salt and a damp teal
            // margin. The sandbar's original grain still modulates them.
            float flatness=smoothstep(.76,.98,N.z);
            vec3 clay=mix(vec3(.612,.391,.238),vec3(.947,.762,.489),.71*silt+.29*fine);
            float veins=cracks(q*vec2(2.59,3.11));
            float line=.5+.5*cos(31.*pos.z+3.4*silt+fine);
            clay*=.823+.112*line+.222*base.r-.325*veins*smoothstep(.11,.56,silt);
            albedo=mix(albedo,clay,flatness*.912);
            for(int i=0;i<6;i++){
              vec4 pocket=pools[i];
              vec3 r=(pos-pocket.xyz)*vec3(1.47,2.16,3.26);
              pool=max(pool,pocket.w*(1.-smoothstep(.631,.743,length(r)+.255*(fine-.5))));
            }
            pool*=flatness;
            wet=max(wet,pool);
          }
          albedo*=mix(vec3(1.139,1.108,1.033),vec3(.661,.817,.793),wet);
        }
        if(s==6.){
          // Sand, gravel and silt. Lose the grain at distance.
          float grain=noise(pos.xy*58.)-.5;
          float glint=smoothstep(.29,.478,grain);
          albedo*=.889+.215*clouds+(.196*grain+.157*glint)*(1.-smoothstep(.003,.037,fwidth(pos.x)));
        }
        if(s==1.)albedo*=.923+.132*noise(pos.xy*vec2(11.,32.));
        float rim=pow(1.-max(0.,dot(N,V)),3.);
        vec3 skyFill=vec3(.743,.881,.944)*(.21+.279*top)*fill;
        vec3 key=vec3(1.09,1.01,.822)*direct*sunlight*(.212+.48*visible)*(.864+.246*clouds);
        vec3 c=albedo*(skyFill*(.57+.43*day)+key*day);
        c*=.331+.77*ao;
        c+=vec3(.087,.23,.229)*rim*(.46+top*.44)*(day*.66+.34);
        if(s==5.)c+=vec3(.69,.976,.91)*pow(max(dot(N,normalize(L+V)),0.),24.)*.291*day;
        if(s==11.)c=mix(c,albedo,.49+.24*day);
        if(s==3.)c=albedo*(1.05+.17*dusk+.047*sin(7.85398163*time))*windowLight;
        if(s==9.)c=mix(vec3(.058,.426,.502),vec3(.834,1.,.982),
          min(1.,rim*2.24+pow(max(0.,dot(N,normalize(L+V))),23.)*1.66+.073));
        vec3 toLamp=phosphor-pos;
        float spill=exp(-1.133*dot(toLamp,toLamp));
        float facing=.5+.5*dot(N,normalize(toLamp));
        c+=vec3(.086,.392,.465)*spill*windowLight*(.126+.671*dusk)*facing*(.361+.84*ao);
        float shine=(.32+.68*visible)*direct*day*caustic*(dry?pool:1.);
        c+=vec3(.41,.76,.653)*shine*(s==11.||s==3.?.067:.253);
        // Selective absorption and light scattered back by the water.
        float column=d*(1.+.34*(1.-max(.0,V.z)));
        vec3 through=exp(-column*vec3(.28,.154,.133));
        vec3 tide=mix(vec3(.031,.442,.493),vec3(.046,.198,.278),dusk);
        c=mix(tide,c,through);
        if(dry){
          vec3 wetClay=vec3(.173,.598,.624)*(.36+.68*day);
          c=mix(c,wetClay,pool*.56);
          c+=vec3(.529,.923,.849)*(.32+.68*day)*(edge*.491+pool*caustic*.457);
          c+=vec3(.869,.876,.763)*wet*pow(max(0.,dot(N,normalize(V+L))),19.)*.227*day;
        }
        if(wire>.5)c=c*.3+vec3(.65,.66,.35);
        // Reserve 128..255 for unlabelled fragments and their optical fade.
        // 0 is empty. Lower values are the original marks from Blender.
        float id=dry?info.y:info.y>.5?info.y:128.+127.*density;
        gl_FragColor=vec4(c,id/255.);
      }`
  });
}
