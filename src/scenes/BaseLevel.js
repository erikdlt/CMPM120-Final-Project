// BaseLevel.js
import Player from '../gameobjects/Player.js';
import Enemy from '../gameobjects/Enemies.js';
import { POWERUPS } from '../gameobjects/Powerups.js';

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

    // Load the original player texture
    this.load.spritesheet(
        'player',
        'assets/characters/Char_one/Idle/Char_idle_down.png',
        {
            frameWidth: 16,
            frameHeight: 16
        }
    );

    // Load player idle and walking spritesheets
    const directions = ['down', 'left', 'right', 'up'];

    directions.forEach(direction => {
        this.load.spritesheet(
            `player-idle-${direction}`,
            `assets/characters/Char_one/Idle/Char_idle_${direction}.png`,
            {
                frameWidth: 16,
                frameHeight: 16
            }
        );

        this.load.spritesheet(
            `player-walk-${direction}`,
            `assets/characters/Char_one/Walk/Char_walk_${direction}.png`,
            {
                frameWidth: 16,
                frameHeight: 17
            }
        );
    });

    // Load player sword attack spritesheets
    const swordFrames = {
        down: { width: 23, height: 23 },
        left: { width: 16, height: 21 },
        right: { width: 16, height: 21 },
        up: { width: 23, height: 18 }
    };

    directions.forEach(direction => {
        this.load.spritesheet(
            `player-sword-${direction}`,
            `assets/characters/Char_one/Attack/Sword/Char_atk_${direction}.png`,
            {
                frameWidth: swordFrames[direction].width,
                frameHeight: swordFrames[direction].height
            }
        );
    });

    // Load player bow attack spritesheets
    directions.forEach(direction => {
        this.load.spritesheet(
            `player-bow-${direction}`,
            `assets/characters/Char_one/Attack/Bow/Char_bow_${direction}.png`,
            {
                frameWidth: 16,
                frameHeight: direction === 'down' ? 18 : 16
            }
        );
    });

    this.load.image('arrow', 'assets/effects/arrow.png');

    // Load health bar pieces
    this.load.spritesheet(
        'health-pieces',
        'assets/UI/Round_LBs_8x8.png',
        {
            frameWidth: 8,
            frameHeight: 8
        }
    );

}

  create() {
    // Phaser reuses scene instances on restart, so reset state here, not in the constructor
    this.waveIndex = 0;
    this.waveActive = false;
    this.isGameOver = false;
    this.registry.set('upgrades', this.registry.get('upgrades') ?? {});

    if (!this.textures.exists('pickup')) {
    const g = this.make.graphics({ add: false });
    g.fillStyle(0xffffff).fillCircle(5, 5, 5);
    g.generateTexture('pickup', 10, 10);
    g.destroy();

    this.createMap();
    this.createEnemyAnimations();
    this.createPlayerAnimations();
    this.createGroups();
    this.createPlayer();
    this.createPlayerHealthBar();
    this.createObjectColliders();
    this.createColliders();
    this.setupCamera();
    this.setupWaveEvents();
    this.startNextWave();
}
  }

createEnemyAnimations() {
    const directions = ['down', 'right', 'up', 'left'];

    // ==========================================
    // MUSHROOM
    // 20 columns, 20-frame row offset
    // ==========================================

    directions.forEach((direction, row) => {
        const offset = row * 20;

        const animations = [
            { action: 'idle', start: 20, end: 23, rate: 6, loop: -1 },
            { action: 'walk', start: 24, end: 27, rate: 8, loop: -1 },
            { action: 'attack', start: 28, end: 31, rate: 8, loop: 0 },
            { action: 'hit', start: 32, end: 35, rate: 8, loop: 0 }
        ];

        animations.forEach(anim => {
            this.anims.create({
                key: `mushroom-${anim.action}-${direction}`,
                frames: this.anims.generateFrameNumbers('mushroom', {
                    start: anim.start + offset,
                    end: anim.end + offset
                }),
                frameRate: anim.rate,
                repeat: anim.loop
            });
        });
    });


    // ==========================================
    // BEAR
    // 16 columns, 16-frame row offset
    // ==========================================

    directions.forEach((direction, row) => {
        const offset = row * 16;

        const animations = [
            { action: 'idle', start: 16, end: 19, rate: 6, loop: -1 },
            { action: 'walk', start: 20, end: 23, rate: 8, loop: -1 },
            { action: 'attack', start: 24, end: 27, rate: 8, loop: 0 },
            { action: 'hit', start: 28, end: 31, rate: 8, loop: 0 }
        ];

        animations.forEach(anim => {
            this.anims.create({
                key: `bear-${anim.action}-${direction}`,
                frames: this.anims.generateFrameNumbers('bear', {
                    start: anim.start + offset,
                    end: anim.end + offset
                }),
                frameRate: anim.rate,
                repeat: anim.loop
            });
        });
    });


    // ==========================================
    // SPIDER
    // 16 columns, 16-frame row offset
    // ==========================================

    directions.forEach((direction, row) => {
        const offset = row * 16;

        const animations = [
            { action: 'idle', start: 16, end: 19, rate: 6, loop: -1 },
            { action: 'walk', start: 20, end: 23, rate: 8, loop: -1 },
            { action: 'attack', start: 24, end: 27, rate: 8, loop: 0 },
            { action: 'death', start: 28, end: 31, rate: 8, loop: 0 }
        ];

        animations.forEach(anim => {
            this.anims.create({
                key: `spider-${anim.action}-${direction}`,
                frames: this.anims.generateFrameNumbers('spider', {
                    start: anim.start + offset,
                    end: anim.end + offset
                }),
                frameRate: anim.rate,
                repeat: anim.loop
            });
        });
    });


    // ==========================================
    // GHOST
    // 16 columns, 16-frame row offset
    // ==========================================

    directions.forEach((direction, row) => {
        const offset = row * 16;

        const animations = [
            { action: 'idle', start: 16, end: 19, rate: 6, loop: -1 },
            { action: 'walk', start: 20, end: 23, rate: 8, loop: -1 },
            { action: 'attack', start: 24, end: 27, rate: 8, loop: 0 },
            { action: 'hit', start: 28, end: 31, rate: 8, loop: 0 }
        ];

        animations.forEach(anim => {
            this.anims.create({
                key: `ghost-${anim.action}-${direction}`,
                frames: this.anims.generateFrameNumbers('ghost', {
                    start: anim.start + offset,
                    end: anim.end + offset
                }),
                frameRate: anim.rate,
                repeat: anim.loop
            });
        });
    });


    // ==========================================
    // TOAD
    // 14 columns, 14-frame row offset
    // Hit/Death section has 2 frames
    // ==========================================

    directions.forEach((direction, row) => {
        const offset = row * 14;

        const animations = [
            { action: 'idle', start: 14, end: 17, rate: 6, loop: -1 },
            { action: 'walk', start: 18, end: 21, rate: 8, loop: -1 },
            { action: 'attack', start: 22, end: 25, rate: 8, loop: 0 },
            { action: 'hit', start: 26, end: 27, rate: 8, loop: 0 }
        ];

        animations.forEach(anim => {
            this.anims.create({
                key: `toad-${anim.action}-${direction}`,
                frames: this.anims.generateFrameNumbers('toad', {
                    start: anim.start + offset,
                    end: anim.end + offset
                }),
                frameRate: anim.rate,
                repeat: anim.loop
            });
        });
    });
}

createPlayerAnimations() {
    const directions = ['down', 'left', 'right', 'up'];

    directions.forEach(direction => {
        this.anims.create({
            key: `player-idle-${direction}`,
            frames: this.anims.generateFrameNumbers(
                `player-idle-${direction}`,
                { start: 0, end: 5 }
            ),
            frameRate: 6,
            repeat: -1
        });

        this.anims.create({
            key: `player-walk-${direction}`,
            frames: this.anims.generateFrameNumbers(
                `player-walk-${direction}`,
                { start: 0, end: 5 }
            ),
            frameRate: 8,
            repeat: -1
        });

        // Sword attack animation
        this.anims.create({
            key: `player-attack-sword-${direction}`,
            frames: this.anims.generateFrameNumbers(
                `player-sword-${direction}`,
                { start: 0, end: 5 }
            ),
            frameRate: 10,
            repeat: 0
        });

        // Bow attack animation
        this.anims.create({
            key: `player-attack-bow-${direction}`,
            frames: this.anims.generateFrameNumbers(
                `player-bow-${direction}`,
                { start: 0, end: 5 }
            ),
            frameRate: 10,
            repeat: 0
        });
    });
}

createPlayerHealthBar() {
    const barX = 450;
    const barY = 250;
    const scale = 2;
    const spacing = 3 * scale;

    this.playerHealthBar = this.add.container(barX, barY);

    const left = this.add.image(0, 0, 'health-pieces', 42);
    const middle1 = this.add.image(4 * scale, 0, 'health-pieces', 43);
    const middle2 = this.add.image(7 * scale, 0, 'health-pieces', 43);
    const middle3 = this.add.image(10 * scale, 0, 'health-pieces', 43);
    const middle4 = this.add.image(13 * scale, 0, 'health-pieces', 43);
    const right = this.add.image(16 * scale, 0, 'health-pieces', 44);
    [left, middle1, middle2, middle3, middle4, right].forEach(piece => {
        piece.setScale(scale);
        piece.setOrigin(0, 0);
    });

    this.playerHealthBar.add([
        left, middle1, middle2, middle3, middle4, right
    ]);

    this.playerHealthBar.setScrollFactor(0);
    this.playerHealthBar.setDepth(10000);
}

updatePlayerHealthBar() {
    const healthPercent = Phaser.Math.Clamp(
        this.player.health / this.player.stats.maxHealth,
        0,
        1
    );

    const pieces = this.playerHealthBar.list;

    // Left end cap
    pieces[0].setFrame(healthPercent > 0 ? 42 : 54);

    // Four middle pieces
    const middlePieces = pieces.slice(1, 5);

    middlePieces.forEach((piece, index) => {
        const piecePercent = (index + 1) / middlePieces.length;

        if (healthPercent >= piecePercent) {
            piece.setFrame(43);
        } else {
            piece.setFrame(55);
        }
    });

    // Right end cap
    pieces[5].setFrame(healthPercent >= 1 ? 44 : 56);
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
    this.pickups = this.physics.add.group({ allowGravity: false });
}

createPlayer() {
    const spawn = this.levelConfig.playerSpawn ??
        this.map.findObject('Spawns', o => o.name === 'player');

    const pickupLayer = this.map.getObjectLayer('Pickups');
    this.pickupSpawns = pickupLayer ? pickupLayer.objects : [];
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

// Prevent enemies from overlapping each other
this.physics.add.collider(this.enemies, this.enemies);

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

// Physical collision between player and enemies
// Ghosts are excluded because they can pass through the player
this.physics.add.collider(
    this.player,
    this.enemies,
    null,
    (player, enemy) => enemy.typeId !== 'ghost'
);

// Physical collision with enemies
this.physics.add.collider(
    this.player,
    this.enemies,
    (player, enemy) => {
        if (player.body.velocity.length() > 5) {
            enemy.shakeWhenPushed();
        }
    },
    (player, enemy) => enemy.typeId !== 'ghost'
);

// Contact damage
this.physics.add.overlap(this.player, this.enemies, (player, enemy) => {
    if (enemy.typeId === 'ghost') return;

    // Mushrooms only deal damage during their bump attack
    if (enemy.typeId === 'mushroom') {
        if (!enemy.isBumping || enemy.hasHitDuringBump) return;

        enemy.hasHitDuringBump = true;

        // Knock the player away from the mushroom
        const angle = Phaser.Math.Angle.Between(
            enemy.x, enemy.y,
            player.x, player.y
        );

        player.body.setVelocity(
            Math.cos(angle) * 150,
            Math.sin(angle) * 150
        );
    }

    player.takeDamage(enemy.damage);

    if (player.health <= 0) this.gameOver();
});

this.physics.add.overlap(this.player, this.pickups, (player, pickup) => {
  if (POWERUPS[pickup.powerupId].apply(player) === false) return; // e.g. health at full
  pickup.destroy();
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
    this.spawnWavePickups();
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

  gameOver() {
    if (this.isgameOver) return;
    this.isGameOver = true;

    this.physics.pause();
    this.player.setTint(0x555555);

    this.registry.set('upgrades', {});
    this.registry.set('weapon', 'sword');

    this.time.delayedCall(1200, () => this.scene.start('Level1'));
  }

  spawnPickup(x, y) {
  const id = Phaser.Utils.Array.GetRandom(Object.keys(POWERUPS));
  const pickup = this.pickups.create(x, y, 'pickup').setTint(POWERUPS[id].color);
  pickup.powerupId = id; // not "type": Phaser game objects already use that property
}

  spawnWavePickups(count = 2) {
  this.pickups.clear(true, true); // remove leftovers from the last wave
  Phaser.Utils.Array.Shuffle([...this.pickupSpawns])
    .slice(0, count)
    .forEach(p => this.spawnPickup(p.x, p.y));
}

  update() {
    this.updatePlayerHealthBar();
    if (this.isGameOver) return;
    this.player.update();

    if (this.waveActive && this.enemies.countActive() === 0) {
      this.waveActive = false;
      this.waveIndex++;
      this.scene.pause();
      this.scene.launch('UpgradeScene', { from: this.scene.key });
    }
  }
}