import * as THREE from 'three';

type Value = number | number[] | {color: number[]} | null;
interface BufferData {indices: number[]; attributes: Record<string,{size:number; instanced:boolean; values:number[]}>}
interface BeamData {vertex:string; fragment:string; uniforms:Record<string,Value>[]; geometry:BufferData[]; coils:number; rings:number}

/** Restores the original procedural buffers and passes exported by scripts/reference-fx/beam.mjs. */
export function nativeBeam(bytes: Uint8Array) {
  const data=JSON.parse(new TextDecoder().decode(bytes)) as BeamData;
  const geometries=data.geometry.map((buffer,index)=>{
    const g=index ? new THREE.InstancedBufferGeometry() : new THREE.BufferGeometry();
    for(const [name,attr] of Object.entries(buffer.attributes)){
      const Class=attr.instanced?THREE.InstancedBufferAttribute:THREE.BufferAttribute;
      g.setAttribute(name,new Class(Float32Array.from(attr.values),attr.size));
    }
    g.setIndex(buffer.indices);
    if(g instanceof THREE.InstancedBufferGeometry)g.instanceCount=index===1?data.coils:data.rings;
    return g;
  });
  const orb=new THREE.IcosahedronGeometry(1,2);
  const depth=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1);depth.needsUpdate=true;
  return {
    instantiate(group: THREE.Group){
      const meshes=data.uniforms.map((values,i)=>{
        const uniforms:Record<string,THREE.IUniform>={};
        for(const [k,v] of Object.entries(values)){
          let value: unknown=v;
          if(Array.isArray(v))value=v.length===2?new THREE.Vector2().fromArray(v):new THREE.Vector3().fromArray(v);
          else if(v && typeof v==='object')value=new THREE.Color().fromArray(v.color);
          uniforms[k]={value};
        }
        uniforms.uSceneDepth.value=depth;
        const material=new THREE.ShaderMaterial({name:'Nova Beam source pass '+i,defines:{BEAM_PASS:i},uniforms,
          vertexShader:data.vertex,fragmentShader:data.fragment,transparent:true,depthWrite:false,side:THREE.DoubleSide,
          blending:THREE.AdditiveBlending,toneMapped:false});
        const geo=i<3?geometries[0]:i===3?geometries[1]:i===4?geometries[2]:orb;
        const mesh=new THREE.Mesh(geo,material);
        mesh.frustumCulled=false;mesh.renderOrder=2+i;group.add(mesh);return mesh;
      });
      return {
        update(progress:number,gain:number,yaw:number,length:number,origin:THREE.Vector3,windup:boolean){
          const front=windup?0:THREE.MathUtils.smoothstep(progress,0,.22);
          const width=windup?1:1-THREE.MathUtils.smoothstep(progress,.62,1);
          for(const [i,m] of meshes.entries()){
            const u=m.material.uniforms;
            u.uTime.value=progress*.83;
            u.uOrigin.value.copy(origin); u.uOrigin.value.y+=1.22;
            u.uTarget.value.copy(origin);u.uTarget.value.x+=Math.sin(yaw)*length; u.uTarget.value.z+=Math.cos(yaw)*length;
            u.uTarget.value.y+=.35;
            u.uSide.value.set(Math.cos(yaw),0,-Math.sin(yaw)); u.uProgress.value=front;
            u.uFade.value=gain*width;u.uWidthFade.value=width;
            u.uCharge.value=windup?progress:width;u.uRadius.value=.27;u.uRadiusNear.value=.15;
            u.uFlare.value=.35;u.uWander.value=.045;u.uGlow.value=Math.min(u.uGlow.value,1.8);
            m.visible=!windup || i===5;
            if(i===5){m.position.set(0,1.22,0);m.scale.setScalar((windup?.12+.31*progress:.3)*width);}
          }
        },
        dispose(){for(const m of meshes){m.removeFromParent();m.material.dispose();}},
      };
    },
    dispose(){for(const g of geometries)g.dispose();orb.dispose();depth.dispose();},
  };
}
