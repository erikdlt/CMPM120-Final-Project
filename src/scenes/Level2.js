import BaseLevel from './BaseLevel.js';

export default class Level2 extends BaseLevel {
  constructor() {
    super('Level2', {
      mapKey: 'andyMap',
      mapPath: 'assets/maps/andylevel.tmj',
      next: 'WinScreen',
      waves: [
        [{ type: 'mushroom', count: 2 }],
        [{ type: 'spider', count: 3 }],
        [{ type: 'bear', count: 2 }],
      ],
    });
  }
}
