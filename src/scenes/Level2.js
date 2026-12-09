// Anything that is defined in Level1 doesn't need to be redefined here

import BaseLevel from './BaseLevel.js';

export default class Level2 extends BaseLevel {
  constructor() {
    super('Level2', {
      mapKey: '',
      next: 'Level2', // win screen ?
      waves: [
        [{ type: '', count: 0 }],
        [{ type: '', count: 0 }, { type: '', count: 2 }],
        [{ type: '', count: 0 }],
      ],
    });
  }

  preload() {
    super.preload(); // loads the shared assets from BaseLevel
    this.load.tilemapTiledJSON('map1', 'assets/e_level_tilemap.tmj');
  }
}