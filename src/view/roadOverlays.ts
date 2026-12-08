import * as THREE from 'three';
import type { DungeonLayout, RunState } from '../core/types';
import type { OverlaySpec } from '../run/blueprint';
import { Disposer } from './util';
import { groundOf } from './ground';

// Draw flat cues below combat decals at every quality level. Only visibility changes when a lamp is relit.
export function roadOverlays(l: DungeonLayout, root: THREE.Group, d: Disposer, patches: OverlaySpec[]) {
  const ground = groundOf(l);
  const floorCards: { m: THREE.MeshBasicMaterial; alpha: number }[] = [];
  const rows = patches.map((p) => {
    const group = new THREE.Group();
    group.position.set(p.at.x, ground(p.at.x, p.at.z) + 0.045, p.at.z);
    root.add(group);
    function disk(r: number, color: number, opacity: number, inner = 0, start = 0, arc = 2 * Math.PI) {
      const g = inner
        ? new THREE.RingGeometry(inner, r, 48, 1, start, arc)
        : new THREE.CircleGeometry(r, 48, start, arc);
      const mesh = new THREE.Mesh(
        d.add(g),
        d.add(
          new THREE.MeshBasicMaterial({
            color,
            transparent: true,
            opacity,
            depthWrite: false,
            polygonOffset: true,
            polygonOffsetFactor: -1,
          }),
        ),
      );
      if(!inner && p.kind==='unlit')mesh.material.onBeforeCompile=shader=>{
        shader.vertexShader='varying vec2 lampUV;\n'+shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nlampUV=uv*2.-1.;');
        shader.fragmentShader='varying vec2 lampUV;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.a*=max(0.,1.-smoothstep(.1,1.,length(lampUV)));');
      };
      mesh.rotation.x = -Math.PI / 2;
      group.add(mesh);
      if (p.kind === 'unlit') floorCards.push({ m: mesh.material, alpha: opacity });
      return mesh;
    }
    if (p.kind === 'unlit') {
      group.name='town-lamp-mount';
      const bulb = new THREE.Mesh(d.add(new THREE.SphereGeometry(.105,10,8)),d.add(new THREE.MeshBasicMaterial({color:0xffdf99})));
      bulb.position.set(.51,3.67,0);group.add(bulb);
      const lit = disk(p.radius, p.room === 'watchgate' ? 0xfff0cc : 0xffbd66, 0.12),
        dark = disk(p.radius, 0x293d32, 0.22),
        edge = disk(p.radius, 0x88aa80, 0.85, p.radius - 0.16);
      return (on: boolean) => {
        lit.visible = !on;
        dark.visible = edge.visible = on;
        group.userData.setLamp?.(!on);
        bulb.material.color.setHex(on ? 0x536457 : p.room === 'watchgate' ? 0xf1efd7 : 0xffcd86);
        group.visible = true;
      };
    }
    if (p.kind === 'scale') {
      disk(p.radius, 0xc0c3be, 0.34, 0, Math.PI / 2, Math.PI);
      disk(p.radius, 0x37334c, 0.63, 0, -Math.PI / 2, Math.PI);
      const seam = new THREE.Mesh(
        d.add(new THREE.BoxGeometry(0.14, 0.02, 2 * p.radius)),
        d.add(new THREE.MeshBasicMaterial({ color: 0xceccd5 })),
      );
      group.add(seam);
      return (_on: boolean, angle: number) => {
        group.rotation.y = -angle;
      };
    }
    if (p.rect) {
      const width = p.rect[2] - p.rect[0],
        depth = p.rect[3] - p.rect[1];
      const base = new THREE.Mesh(
        d.add(new THREE.PlaneGeometry(width, depth)),
        d.add(new THREE.MeshBasicMaterial({ color: 0xacb7bd, transparent: true, opacity: 0.35, depthWrite: false })),
      );
      base.rotation.x = -Math.PI / 2;
      group.add(base);
      const edge = new THREE.LineSegments(
        d.add(new THREE.EdgesGeometry(base.geometry)),
        d.add(new THREE.LineBasicMaterial({ color: 0xd9dfe0 })),
      );
      base.add(edge);
      return (on: boolean) => {
        group.visible = on;
      };
    }
    disk(p.radius, 0xacb7bd, 0.35);
    disk(p.radius, 0xc1c9d2, 0.85, p.radius - 0.16);
    return (on: boolean) => {
      group.visible = on;
    };
  });
  const seal = new THREE.Mesh(
    d.add(new THREE.TorusGeometry(0.7, 0.12, 6, 16)),
    d.add(new THREE.MeshBasicMaterial({ color: 0xcdc0aa })),
  );
  root.add(seal);
  seal.visible = false;
  return (run: RunState,gain=1) => {
    for(const c of floorCards)c.m.opacity=c.alpha*gain*gain;
    rows.forEach((draw, i) => draw(run.floorActive?.[i] ?? false, run.scaleAngle ?? 0));
    seal.visible = !!run.looseSeal;
    if (run.looseSeal) {
      const { x, z } = run.looseSeal;
      seal.position.set(x, ground(x, z) + 1, z);
      seal.rotation.y = run.elapsed * 2;
    }
  };
}
