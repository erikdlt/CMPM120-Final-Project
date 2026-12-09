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
      this.health += this.stats.Maxhealth - oldMaxHealth;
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

  takeDamage(amount) {
      this.health -= amount;

      if (this.health < 0) {
          this.health = 0;
      }

      console.log(`Player health: ${this.health}`);
  }

  update() {

  
  this.setVelocity(0);

  // Horizontal movement
  if (this.keys.A.isDown) {
    this.setVelocityX(-this.stats.speed);
  } else if (this.keys.D.isDown) {
    this.setVelocityX(this.stats.speed);
  }

  // Vertical movement
  if (this.keys.W.isDown) {
    this.setVelocityY(-this.stats.speed);
  } else if (this.keys.S.isDown) {
    this.setVelocityY(this.stats.speed);
  }

  // Normalize diagonal speed so moving diagonally isn't 1.41x faster
  this.body.velocity.normalize().scale(this.stats.speed);

  // Player weapon switch things
  if (Phaser.Input.Keyboard.JustDown(this.switchKey)) this.switchWeapon();
  if (this.scene.input.activePointer.isDown) this.tryAttack();
}

}