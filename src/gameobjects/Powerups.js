// src/gameobjects/Powerups.js
export const POWERUPS = {
  health: {
    color: 0x44dd44,
    apply(player) {
      if (player.health >= player.stats.maxHealth) return false; // full: leave it on the ground
      player.heal(30);
      // add texture and frame here
    },
  },
  speed: {
    color: 0x44aaff,
    apply(player) {
      player.addBuff('speed', 'speed', 1.5, 6000); // id, stat, multiplier, duration in ms
    },
    // add texture and frame here
  },
};