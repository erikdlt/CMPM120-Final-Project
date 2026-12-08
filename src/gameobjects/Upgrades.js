
export const BASE_STATS = { speed: 160, maxHealth: 100, damage: 10, fireDelay: 400 };

export const UPGRADES = {
  speed:  { name: 'Speed',  desc: '+15% move speed', maxStacks: 3, apply: s => { s.speed *= 1.15; } },
  health: { name: 'Health',     desc: '+25 max health',  maxStacks: 5, apply: s => { s.maxHealth += 25; } },
  damage: { name: 'Damage',    desc: '+20% damage',     maxStacks: 5, apply: s => { s.damage *= 1.2; } },
  rapid:  { name: 'Quick Draw',  desc: '-10% attack delay', maxStacks: 4, apply: s => { s.fireDelay *= 0.9; } },
};

// owned looks like { speed: 2, damage: 1 }
export function computeStats(owned) {
  const stats = { ...BASE_STATS };
  for (const [id, stacks] of Object.entries(owned)) {
    for (let i = 0; i < stacks; i++) UPGRADES[id].apply(stats);
  }
  return stats;
}