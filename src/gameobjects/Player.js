import { computeStats } from "./Upgrades.js";
import { Weapons } from "./Weapons.js";

export default class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, texture = 'player') {
    super(scene, x, y, texture);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setCollideWorldBounds(true);
    this.keys = scene.input.keyboard.addKeys('W,A,S,D');

    this.refreshStats();

    this.switchKey = scene.input.keyboard.addKey('Q');
    this.weaponOrder = ['sword', 'bow'];
    this.weaponIndex = 0;
    this.nextAttackTime = 0;
    this.invulnerableUntil = 0;

    this.currentDirection = 'down';
    this.isAttacking = false;
    this.playAnimation('idle', this.currentDirection);

    this.buffs = {}
  }

  playAnimation(action, direction) {
    const key = `player-${action}-${direction}`;

    if (this.scene.anims.exists(key)) {
        if (this.anims.currentAnim?.key !== key) {
            this.play(key, true);
        }
    }
  }

  get weapon() {
    return Weapons[this.weaponOrder[this.weaponIndex]];
  }

  switchWeapon() {
    this.weaponIndex = (this.weaponIndex + 1) % this.weaponOrder.length;
  }

  tryAttack() {
    const now = this.scene.time.now;
    if (now < this.nextAttackTime) return;

    const pointer = this.scene.input.activePointer;
    pointer.updateWorldPoint(this.scene.cameras.main);
    const angle = Phaser.Math.Angle.Between(this.x, this.y, pointer.worldX, pointer.worldY);
    
    // Face the direction of the attack
    const dx = pointer.worldX - this.x;
    const dy = pointer.worldY - this.y;

    if (Math.abs(dx) > Math.abs(dy)) {
        this.currentDirection = dx > 0 ? 'right' : 'left';
    } else {
        this.currentDirection = dy > 0 ? 'down' : 'up';
    }

    const weaponType = this.weaponOrder[this.weaponIndex];

    this.weapon.attack(this, angle);
    this.nextAttackTime = now + this.weapon.cooldown(this.stats);

    // Play the matching attack animation
    const animationKey = `player-attack-${weaponType}-${this.currentDirection}`;

    if (this.scene.anims.exists(animationKey)) {
        this.isAttacking = true;

        this.once('animationcomplete', () => {
            this.isAttacking = false;
        });

        this.play(animationKey);
    }
  }

  refreshStats() {
    const owned = this.scene.registry.get('upgrades') ?? {};
    const oldMaxHealth = this.stats?.maxHealth;
    this.stats = computeStats(owned);

    if (this.health === undefined) {
      this.health = this.stats.maxHealth;
    } else if
    (oldMaxHealth !== undefined) {
      this.health += this.stats.maxHealth - oldMaxHealth;
    }

  }

    takeDamage(amount) {
    const now = this.scene.time.now;
    if (now < this.invulnerableUntil || this.health <= 0) return;

    this.health = Math.max(0, this.health - amount);
    this.scene.sound.play('playerHit');
    this.invulnerableUntil = now + 800; // ms of i-frame after hit

    // Blink for length of i-frames
    this.scene.tweens.add({
      targets: this,
      alpha: 0.3,
      duration: 100,
      yoyo: true,
      repeat: 3
    });
  }

  heal(amount) {
  this.health = Math.min(this.stats.maxHealth, this.health + amount);
}

  addBuff(id, stat, mult, duration) {
    // keyed by id, so grabbing another one refreshes the timer instead of stacking
    this.buffs[id] = { stat, mult, until: this.scene.time.now + duration };
}

// upgrade-based value x any active buffs
  getStat(name) {
    const now = this.scene.time.now;
    let value = this.stats[name];
    for (const b of Object.values(this.buffs)) {
      if (b.stat === name && now < b.until) value *= b.mult;
    }
  return value;
}

  update() {
    const speed = this.getStat('speed');

    if (speed > this.stats.speed) this.setTint(0x66bbf); else this.clearTint();

    if (this.isAttacking) {
    this.setVelocity(0);
    return;
  }
    this.setVelocity(0);

    let moving = false;

    // Horizontal movement
    if (this.keys.A.isDown) {
        this.setVelocityX(-speed);
        this.currentDirection = 'left';
        moving = true;
    } else if (this.keys.D.isDown) {
        this.setVelocityX(speed);
        this.currentDirection = 'right';
        moving = true;
    }

    // Vertical movement
    if (this.keys.W.isDown) {
        this.setVelocityY(-speed);
        if (!this.keys.A.isDown && !this.keys.D.isDown) {
            this.currentDirection = 'up';
        }
        moving = true;
    } else if (this.keys.S.isDown) {
        this.setVelocityY(speed);
        if (!this.keys.A.isDown && !this.keys.D.isDown) {
            this.currentDirection = 'down';
        }
        moving = true;
    }

    // Normalize diagonal movement
    this.body.velocity.normalize().scale(speed);

    // Play the appropriate animation
    if (!this.isAttacking) {
        this.playAnimation(
            moving ? 'walk' : 'idle',
            this.currentDirection
        );
    }

  // Player weapon switch things
  if (Phaser.Input.Keyboard.JustDown(this.switchKey)) this.switchWeapon();
  if (this.scene.input.activePointer.isDown) this.tryAttack();
}

}