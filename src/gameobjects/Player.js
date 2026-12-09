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
    this.playAnimation('idle', this.currentDirection);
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

    this.weapon.attack(this, angle);
    this.nextAttackTime = now + this.weapon.cooldown(this.stats);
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

  update() {
    this.setVelocity(0);

    let moving = false;

    // Horizontal movement
    if (this.keys.A.isDown) {
        this.setVelocityX(-this.stats.speed);
        this.currentDirection = 'left';
        moving = true;
    } else if (this.keys.D.isDown) {
        this.setVelocityX(this.stats.speed);
        this.currentDirection = 'right';
        moving = true;
    }

    // Vertical movement
    if (this.keys.W.isDown) {
        this.setVelocityY(-this.stats.speed);
        if (!this.keys.A.isDown && !this.keys.D.isDown) {
            this.currentDirection = 'up';
        }
        moving = true;
    } else if (this.keys.S.isDown) {
        this.setVelocityY(this.stats.speed);
        if (!this.keys.A.isDown && !this.keys.D.isDown) {
            this.currentDirection = 'down';
        }
        moving = true;
    }

    // Normalize diagonal movement
    this.body.velocity.normalize().scale(this.stats.speed);

    // Play the appropriate animation
    this.playAnimation(
        moving ? 'walk' : 'idle',
        this.currentDirection
    );

  // Player weapon switch things
  if (Phaser.Input.Keyboard.JustDown(this.switchKey)) this.switchWeapon();
  if (this.scene.input.activePointer.isDown) this.tryAttack();
}

}