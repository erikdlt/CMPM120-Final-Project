import BaseLevel from './BaseLevel.js';

export default class AndyLevel extends BaseLevel {
    constructor() {
        super('AndyLevel', {
            mapKey: 'andyMap',
            mapPath: 'assets/characters/Char_one/maps/andylevel.tmj',

            waves: [],
            next: 'BOSS'
        });
    }

    startNextWave() {
        this.waveActive = false;
    }
}