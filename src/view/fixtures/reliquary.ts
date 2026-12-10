import * as THREE from 'three';
import type { FixtureModel } from './types';

/** The party's portable relic socket unfolds at the guardian gate when the party has a charge. */
export function travelReliquary(): FixtureModel {
  const root = new THREE.Group();
  const brass = new THREE.MeshStandardMaterial({color: 0xa48759, metalness: 0.68, roughness: 0.38});
  const iron = new THREE.MeshStandardMaterial({color: 0x353a3b, metalness: 0.55, roughness: 0.64});
  const lens = new THREE.MeshStandardMaterial({
    color: 0xd9eeac, emissive: 0xc0eb8c, emissiveIntensity: 1.3, roughness: 0.22, metalness: 0.22,
  });
  const leg = new THREE.BoxGeometry(0.12,0.85,0.12);
  for (let i = 0; i < 3; i++) {
    const angle = i * 2 * Math.PI / 3;
    const stand = new THREE.Group();
    stand.rotation.y = angle;
    const strut = new THREE.Mesh(leg,iron);
    strut.rotation.x = -0.43;
    strut.position.set(0,0.36,0.29);
    stand.add(strut);
    root.add(stand);
  }
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.36,0.2,0.2,12),brass);
  cup.position.y = 0.74;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.34,0.038,6,22),brass);
  ring.position.y = 1.04;
  const stone = new THREE.Mesh(new THREE.OctahedronGeometry(0.22),lens);
  stone.scale.y = 1.35;
  root.add(cup, ring, stone);
  return {root, update(spent,time) {
    stone.position.y = 1.09 - spent * 0.24;
    stone.rotation.y = time * 0.5 * (1 - spent);
    ring.rotation.x = spent * Math.PI / 2;
    lens.emissiveIntensity = (1 - spent) * 1.3;
  }};
}
