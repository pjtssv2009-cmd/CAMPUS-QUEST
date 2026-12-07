// Predefined walkable campus graph & building definitions for isometric 2.5D navigation

export const CAMPUS_ZONES = [
  {
    id: 'brain-arena',
    name: 'Brain Arena',
    subtitle: 'Logic, Memory & Pattern Observatory',
    skillId: 'intelligence',
    skillName: 'Intelligence',
    accent: '#B9B5E8',
    deepAccent: '#5C569E',
    softAccent: '#F1F0FA',
    nodeId: 'brain_door',
    buildingCenter: { x: 255, y: 195 },
    labelPos: { x: 255, y: 82 },
    hotkey: '1',
  },
  {
    id: 'career-quest',
    name: 'Career Quest',
    subtitle: 'Studio of Interviews & Code Architecture',
    skillId: 'career',
    skillName: 'Career Readiness',
    accent: '#A8CBE8',
    deepAccent: '#2E648F',
    softAccent: '#EDF5FC',
    nodeId: 'career_door',
    buildingCenter: { x: 945, y: 195 },
    labelPos: { x: 945, y: 78 },
    hotkey: '2',
  },
  {
    id: 'knowledge-battle',
    name: 'Knowledge Battle',
    subtitle: 'Grand Amphitheater · 1v1 Rival Arena',
    skillId: 'knowledge',
    skillName: 'Knowledge',
    accent: '#B9D8B4',
    deepAccent: '#3C6A44',
    softAccent: '#ECF6EA',
    nodeId: 'knowledge_door',
    buildingCenter: { x: 985, y: 425 },
    labelPos: { x: 970, y: 318 },
    hotkey: '3',
  },
  {
    id: 'money-master',
    name: 'Money Master',
    subtitle: 'Treasury Pavilion & Student Budget Lab',
    skillId: 'finance',
    skillName: 'Financial Literacy',
    accent: '#E8B77C',
    deepAccent: '#8D5B20',
    softAccent: '#FCF4E8',
    nodeId: 'money_door',
    buildingCenter: { x: 235, y: 465 },
    labelPos: { x: 235, y: 360 },
    hotkey: '4',
  },
  {
    id: 'campus-survival',
    name: 'Campus Survival',
    subtitle: 'Commons Hall · Day Strategy & Future Echo',
    skillId: 'life',
    skillName: 'Life Skills',
    accent: '#D99A83',
    deepAccent: '#8C4730',
    softAccent: '#FBF0EC',
    nodeId: 'survival_door',
    buildingCenter: { x: 780, y: 565 },
    labelPos: { x: 780, y: 468 },
    hotkey: '5',
  },
];

export const CAPSTONE_ZONE = {
  id: 'final-challenge',
  name: 'Ultimate Capstone Spire',
  subtitle: 'The Ultimate Student Challenge',
  accent: '#527D69',
  deepAccent: '#3D6251',
  softAccent: '#E8F0EC',
  nodeId: 'capstone_door',
  buildingCenter: { x: 600, y: 145 },
  labelPos: { x: 600, y: 38 },
  hotkey: '6',
};

export const PATH_NODES = {
  plaza: { x: 600, y: 392 },
  plaza_w: { x: 490, y: 392 },
  plaza_e: { x: 710, y: 392 },
  n_path: { x: 600, y: 272 },
  capstone_door: { x: 600, y: 215 },
  nw_path: { x: 430, y: 295 },
  brain_door: { x: 315, y: 245 },
  ne_path: { x: 770, y: 295 },
  career_door: { x: 885, y: 245 },
  e_path: { x: 825, y: 418 },
  knowledge_door: { x: 912, y: 446 },
  sw_path: { x: 410, y: 472 },
  money_door: { x: 306, y: 495 },
  se_path: { x: 695, y: 505 },
  survival_door: { x: 735, y: 568 },
};

export const PATH_EDGES = {
  plaza: ['plaza_w', 'plaza_e', 'n_path', 'se_path'],
  plaza_w: ['plaza', 'nw_path', 'sw_path'],
  plaza_e: ['plaza', 'ne_path', 'e_path', 'se_path'],
  n_path: ['plaza', 'nw_path', 'ne_path', 'capstone_door'],
  capstone_door: ['n_path'],
  nw_path: ['plaza_w', 'n_path', 'brain_door', 'sw_path'],
  brain_door: ['nw_path'],
  ne_path: ['plaza_e', 'n_path', 'career_door', 'e_path'],
  career_door: ['ne_path'],
  e_path: ['plaza_e', 'ne_path', 'knowledge_door', 'se_path'],
  knowledge_door: ['e_path'],
  sw_path: ['plaza_w', 'nw_path', 'money_door', 'se_path'],
  money_door: ['sw_path'],
  se_path: ['plaza', 'plaza_e', 'e_path', 'sw_path', 'survival_door'],
  survival_door: ['se_path'],
};

/**
 * Breadth-first shortest path between two predefined walkable nodes.
 */
export function findWalkPath(startNodeId, endNodeId) {
  if (!startNodeId || !endNodeId) return [];
  if (startNodeId === endNodeId) return [endNodeId];

  const queue = [[startNodeId]];
  const visited = new Set([startNodeId]);

  while (queue.length > 0) {
    const path = queue.shift();
    const current = path[path.length - 1];
    const neighbors = PATH_EDGES[current] || [];

    for (const next of neighbors) {
      if (next === endNodeId) {
        return [...path, next];
      }
      if (!visited.has(next)) {
        visited.add(next);
        queue.push([...path, next]);
      }
    }
  }
  return [endNodeId];
}
