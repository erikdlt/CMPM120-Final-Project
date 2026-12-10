import BaseLevel from './BaseLevel.js';

export default class Level2 extends BaseLevel {
  constructor() {
    super('Level2', {
      mapKey: 'andyMap',
      mapPath: 'assets/maps/andylevel.tmj',
      next: 'WinScreen',
      waves: [
        // Wave 1: 3 mushrooms, 2 spiders
        [
          { type: 'mushroom', count: 3 },
          { type: 'spider', count: 2 },
        ],

        // Wave 2: 3 mushrooms, 1 spider, 2 bears
        [
          { type: 'mushroom', count: 3 },
          { type: 'spider', count: 1 },
          { type: 'bear', count: 2 },
        ],

        // Wave 3: 1 spider, 3 bears, 3 ghosts
        [
          { type: 'spider', count: 1 },
          { type: 'bear', count: 3 },
          { type: 'ghost', count: 3 },
        ],
      ],
    });
  }
}