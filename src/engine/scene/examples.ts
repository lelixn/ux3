
import type { SceneSpec } from './sceneSpec';

export const futuristicCityScene: SceneSpec = {
  version: '1.0',

  scene: {
    name: 'Futuristic City',
    backgroundColor: '#101722',
  },

  objects: [
    {
      id: 'city-ground',
      name: 'City Ground',
      type: 'box',
      position: [0, -0.2, 0],
      rotation: [0, 0, 0],
      scale: [12, 0.3, 12],
      color: '#303b4b',
    },
    {
      id: 'building-one',
      name: 'Building Alpha',
      type: 'box',
      position: [-3, 2, -2],
      rotation: [0, 0, 0],
      scale: [2, 4, 2],
      color: '#5477a6',
    },
    {
      id: 'building-two',
      name: 'Building Beta',
      type: 'box',
      position: [2, 3, -3],
      rotation: [0, 0, 0],
      scale: [2.5, 6, 2],
      color: '#7866ee',
    },
    {
      id: 'building-three',
      name: 'Building Gamma',
      type: 'box',
      position: [4, 1.5, 2],
      rotation: [0, 0, 0],
      scale: [2, 3, 2],
      color: '#24b8a5',
    },
    {
      id: 'city-sphere',
      name: 'Energy Core',
      type: 'sphere',
      position: [0, 2, 0],
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
      color: '#e6a34b',
    },
    {
      id: 'city-cone',
      name: 'Tower Beacon',
      type: 'cone',
      position: [-3, 4.5, -2],
      rotation: [0, 0, 0],
      scale: [0.7, 1, 0.7],
      color: '#f472b6',
    },
  ],
};
