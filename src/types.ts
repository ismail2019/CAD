export interface Room {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  labelX?: number;
  labelY?: number;
  wallTypes?: {
    top: 'masonry' | 'aluminum' | 'none';
    bottom: 'masonry' | 'aluminum' | 'none';
    left: 'masonry' | 'aluminum' | 'none';
    right: 'masonry' | 'aluminum' | 'none';
  };
}

export interface Wall {
  id: string;
  x: number;
  y: number;
  length: number;
  orientation: 'h' | 'v';
  rotation?: number;
  wallType?: 'masonry' | 'aluminum';
}

export interface Door {
  id: string;
  name: string;
  x: number;
  y: number;
  length: number;
  orientation: 'h' | 'v';
  rotation?: number;
}

export interface Window {
  id: string;
  name: string;
  x: number;
  y: number;
  length: number;
  orientation: 'h' | 'v';
  rotation?: number;
}

export interface Furniture {
  id: string;
  type: string;
  label: string;
  w: number;
  h: number;
  fill: string;
  stroke: string;
  x: number;
  y: number;
  rotation?: number;
}

export interface ProjectState {
  rooms: Room[];
  walls: Wall[];
  doors: Door[];
  windows: Window[];
  furniture: Furniture[];
  wallThickness: number;
  title: string;
  subtitle: string;
  owner: string;
  scale: number;
  north: number;
}

export const DEFAULT_PROJECT: ProjectState = {
  rooms: [],
  walls: [],
  doors: [],
  windows: [],
  furniture: [],
  wallThickness: 0.15,
  title: 'Nouveau Projet',
  subtitle: 'Plan architectural',
  owner: 'À définir',
  scale: 60,
  north: 0,
};
