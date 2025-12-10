export enum ParticleShape {
  HEART = 'HEART',
  FLOWER = 'FLOWER',
  SATURN = 'SATURN',
  MEDITATE = 'MEDITATE', // Approximation of Buddha/Meditative state
  FIREWORKS = 'FIREWORKS',
}

export interface ParticleState {
  shape: ParticleShape;
  color: string;
  dispersion: number; // Controlled by hand distance (0 to 1)
  scale: number; // Controlled by hand height or general gesture intensity
}

export interface HandGestureTool {
  dispersion: number;
  scale: number;
}
