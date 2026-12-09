// BaseLevel.js
import Player from '../gameobjects/Player.js';
import Enemy from '../gameobjects/Enemies.js';

const TILESETS = [
  ['TS_Dirt',  'tiles_dirt'],
  ['TS_Pit',   'tiles_pit'],
  ['TS_Water', 'tiles_water'],
  ['TS_Dirt_Water', 'tiles_dirt_water'],
];

export default class BaseLevel extends Phaser.Scene {
  constructor(key, levelConfig) {
    super(key);
    this.levelConfig = levelConfig; // { mapKey, waves, next }
  }

  preload() {
    this.load.tilemapTiledJSON(
      this.levelConfig.mapKey,
      this.levelConfig.mapPath
    );
    
    // Load terrain tilesets
    this.load.image('tiles_dirt', 'assets/tilesets/TS_Dirt.png');
    this.load.image('tiles_pit', 'assets/tilesets/TS_Pit.png');
    this.load.image('tiles_water', 'assets/tilesets/TS_Water.png');
    this.load.image('tiles_dirt_water', 'assets/tilesets/TS_Dirt_Water.png');

    // load enemies
    this.load.spritesheet(
        'mushroom',
        'assets/enemies/Mushrooms_16x16.png',
        {
            frameWidth: 16,
            frameHeight: 16
        }
    );

    this.load.spritesheet(
        'bear',
        'assets/enemies/Bear_16x16.png',
        {
            frameWidth: 16,
            frameHeight: 16
        }
    );

    this.load.spritesheet(
        'ghost',
        'assets/enemies/Ghost_16x16.png',
        {
            frameWidth: 16,
            frameHeight: 16
        }
    );

    this.load.spritesheet(
        'toad',
        'assets/enemies/Toad_16x16.png',
        {
            frameWidth: 16,
            frameHeight: 16
        }
    );

    this.load.spritesheet(
        'spider',
        'assets/enemies/Spider_16x16.png',
        {
            frameWidth: 16,
            frameHeight: 16
        }
    );

    // Load Character1's idle spritesheet
    this.load.spritesheet(
      'player',
      'assets/characters/Char_one/Idle/Char_idle_down.png',
      {
        frameWidth: 16,
        frameHeight: 16
      }
    );

}

  create() {
    // Phaser reuses scene instances on restart, so reset state here, not in the constructor
    this.waveIndex = 0;
    this.waveActive = false;
    this.registry.set('upgrades', this.registry.get('upgrades') ?? {});

    this.createMap();
    this.createGroups();
    this.createPlayer();
    this.createObjectColliders();
    this.createColliders();
    this.setupCamera();
    this.setupWaveEvents();
    this.startNextWave();
  }

  createMap() {
    const map = this.make.tilemap({ key: this.levelConfig.mapKey });
    const tilesets = TILESETS
      .map(([name, key]) => map.addTilesetImage(name, key))
      .filter(Boolean); // skips tilesets a given map doesn't use

    // create every tile layer by name so this works for any map
    this.mapLayers = map.layers.map(l => map.createLayer(l.name, tilesets));
    // Only tile layers named "Collision" should have tile collisions
    this.collisionLayers = this.mapLayers.filter(
        layer => layer.layer.name.toLowerCase() === 'collision'
    );

    this.collisionLayers.forEach(layer => {
        layer.setCollisionByExclusion([-1]);
    });

    this.physics.world.setBounds(0, 0, map.widthInPixels, map.heightInPixels);
    this.map = map;
  }

  createGroups() {
    this.playerMelee = this.physics.add.group({ allowGravity: false });
    this.playerArrows = this.physics.add.group({ allowGravity: false });
    this.enemies = this.physics.add.group({ runChildUpdate: true });
  }

  createPlayer() {
    const spawn = this.levelConfig.playerSpawn ??
        this.map.findObject('Spawns', o => o.name === 'player');

    this.player = new Player(this, spawn.x, spawn.y);
    this.enemySpawns = this.map.filterObjects('Spawns', o => o.name === 'enemy');
  }


  createObjectColliders() {
      const barrierLayer = this.map.getObjectLayer('barrier');

      // Not every level needs object-based barriers
      if (!barrierLayer) return;

      this.barriers = [];

      for (const object of barrierLayer.objects) {
          if (!object.width || !object.height) continue;

          const barrier = this.add.rectangle(
              object.x + object.width / 2,
              object.y + object.height / 2,
              object.width,
              object.height
          );

          this.physics.add.existing(barrier, true);
          barrier.setVisible(false);

          this.barriers.push(barrier);
      }
  }


  createColliders() {
    // Handle tile-based collision layers
    for (const layer of this.collisionLayers) {
        this.physics.add.collider(this.player, layer);
        this.physics.add.collider(this.enemies, layer);
        this.physics.add.collider(
            this.playerArrows,
            layer,
            arrow => arrow.destroy()
        );
    }

    // Handle object-based barriers
    for (const barrier of this.barriers ?? []) {
        this.physics.add.collider(this.player, barrier);
        this.physics.add.collider(this.enemies, barrier);
        this.physics.add.collider(
            barrier,
            this.playerArrows,
            (_barrier, arrow) => arrow.destroy()
        );
    }

    // sword: each hitbox damages each enemy at most once
    this.physics.add.overlap(this.playerMelee, this.enemies, (hitbox, enemy) => {
    if (hitbox.alreadyHit.has(enemy)) return;
    hitbox.alreadyHit.add(enemy);
    enemy.takeDamage(hitbox.damage);
});

// bow: arrow is consumed on hit
    this.physics.add.overlap(this.playerArrows, this.enemies, (arrow, enemy) => {
    enemy.takeDamage(arrow.damage);
    arrow.destroy();
});
  }

  setupCamera() {
    const cam = this.cameras.main;
    cam.setZoom(3.2);
    cam.setBounds(0, 0, this.map.widthInPixels, this.map.heightInPixels);
    cam.startFollow(this.player, true, 0.1, 0.1);
  }

  setupWaveEvents() {
    const onResume = () => {
      this.player.refreshStats();
      if (this.waveIndex >= this.levelConfig.waves.length) this.completeLevel();
      else this.startNextWave();
    };
    this.events.on('resume', onResume);

    // scene event listeners survive restarts, so remove this one or it will stack up
    this.events.once('shutdown', () => this.events.off('resume', onResume));
  }


  startNextWave() {
    const wave = this.levelConfig.waves[this.waveIndex];
    for (const { type, count } of wave) {
      for (let i = 0; i < count; i++) {
        const p = Phaser.Utils.Array.GetRandom(this.enemySpawns);
        this.enemies.add(new Enemy(this, p.x, p.y, type));
      }
    }
    this.waveActive = true;
  }

  completeLevel() {
    this.scene.start(this.levelConfig.next);
  }

  update() {
    this.player.update();

    if (this.waveActive && this.enemies.countActive() === 0) {
      this.waveActive = false;
      this.waveIndex++;
      this.scene.pause();
      this.scene.launch('UpgradeScene', { from: this.scene.key });
    }
  }
}