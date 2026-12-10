// Erik level

import BaseLevel from './BaseLevel.js';

export default class Level1 extends BaseLevel {
  constructor() {
    super('Level1', {
      mapKey: 'map1',
      mapPath: 'assets/maps/e_level_tilemap.tmj',
      next: 'WinScreen',
      playerSpawn: {x: 30, y: 100 },
      waves: [
        [{ type: 'spider', count: 5 }],
        [{ type: 'bear', count: 8 }, { type: 'mushroom', count: 3 }],
        [{ type: 'ghost', count: 6 }],
      ],
    });
  }

}