import BaseLevel from './BaseLevel.js';

export default class Level2 extends BaseLevel {
  constructor() {
    super('Level2', {
      mapKey: 'andyMap',
      mapPath: 'assets/maps/andylevel.tmj',
      playerSpawn: { x: 192, y: 112 },
      next: 'BOSS.js',
      waves: [
        [{ type: '', count: 0 }],
        [{ type: '', count: 0 }, { type: '', count: 2 }],
        [{ type: '', count: 0 }],
      ],
    });
  }
}
