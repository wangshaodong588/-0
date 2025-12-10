import * as THREE from 'three';
import { ParticleShape } from '../types';

export const COUNT = 8000;

const getRandomPointInSphere = (radius: number) => {
  const u = Math.random();
  const v = Math.random();
  const theta = 2 * Math.PI * u;
  const phi = Math.acos(2 * v - 1);
  const r = Math.cbrt(Math.random()) * radius;
  const sinPhi = Math.sin(phi);
  return new THREE.Vector3(
    r * sinPhi * Math.cos(theta),
    r * sinPhi * Math.sin(theta),
    r * Math.cos(phi)
  );
};

export const generateParticles = (shape: ParticleShape): Float32Array => {
  const positions = new Float32Array(COUNT * 3);

  for (let i = 0; i < COUNT; i++) {
    let x = 0, y = 0, z = 0;
    const idx = i * 3;

    switch (shape) {
      case ParticleShape.HEART: {
        // Parametric Heart
        const t = Math.random() * Math.PI * 2;
        const r = Math.sqrt(Math.random()); // Even distribution
        // Heart formula adjustment for 3D volume
        x = 16 * Math.pow(Math.sin(t), 3) * r;
        y = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * r;
        z = (Math.random() - 0.5) * 5 * r; // Thickness
        break;
      }

      case ParticleShape.FLOWER: {
        // 3D Rose/Flower
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI;
        const r = 5 * Math.sin(4 * theta) + 2; // Petals
        // Convert spherical to cartesian
        x = r * Math.sin(phi) * Math.cos(theta);
        y = r * Math.sin(phi) * Math.sin(theta);
        z = (r * Math.cos(phi)) * 0.5; // Flatten slightly
        break;
      }

      case ParticleShape.SATURN: {
        // Planet + Rings
        if (i < COUNT * 0.4) {
          // Planet Body
          const p = getRandomPointInSphere(6);
          x = p.x; y = p.y; z = p.z;
        } else {
          // Rings
          const angle = Math.random() * Math.PI * 2;
          const dist = 9 + Math.random() * 5;
          x = Math.cos(angle) * dist;
          z = Math.sin(angle) * dist;
          y = (Math.random() - 0.5) * 0.5; // Thin ring
        }
        break;
      }

      case ParticleShape.MEDITATE: {
        // Abstract seated figure (Two spheres + simple geometry)
        const rand = Math.random();
        if (rand < 0.3) {
           // Head
           const p = getRandomPointInSphere(2.5);
           x = p.x; y = p.y + 6; z = p.z;
        } else if (rand < 0.8) {
           // Body (Cone/Sphere hybrid)
           const p = getRandomPointInSphere(5);
           x = p.x; y = p.y - 1; z = p.z;
        } else {
           // Base/Legs
           const angle = Math.random() * Math.PI * 2;
           const r = 4 + Math.random() * 3;
           x = Math.cos(angle) * r;
           z = Math.sin(angle) * r;
           y = -5 + (Math.random() - 0.5);
        }
        break;
      }

      case ParticleShape.FIREWORKS: {
        // Random sphere distribution, handled mostly by animation velocity, 
        // but here we define start positions as a dense core or spread
        const p = getRandomPointInSphere(15);
        x = p.x; y = p.y; z = p.z;
        break;
      }
      
      default:
        x = (Math.random() - 0.5) * 10;
        y = (Math.random() - 0.5) * 10;
        z = (Math.random() - 0.5) * 10;
    }

    positions[idx] = x;
    positions[idx + 1] = y;
    positions[idx + 2] = z;
  }

  return positions;
};
