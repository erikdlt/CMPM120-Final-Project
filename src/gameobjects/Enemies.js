export const ENEMY_TYPES = {
    mushroom: {texture: 'mushroom', frame: 16, hp: 10, speed: 70, damage: 5},
    bear: {texture: 'bear', frame: 16, hp: 25, speed: 50, damage: 10},
    toad: {texture: "toad", frame: 16, hp: 30, speed: 35, damage: 13},
    spider: {texture: "spider", frame: 16, hp: 15, speed: 60, damage: 3},
    ghost: {texture: 'ghost', frame: 16, hp: 50, speed: 40, damage: 15}
};

export default class Enemy extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, typeId) {
    const t = ENEMY_TYPES[typeId];
    super(scene, x, y, t.texture, t.frame);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    Object.assign(this, { hp: t.hp, speed: t.speed, damage: t.damage });
  }

  takeDamage(amount) {
    this.hp -= amount;
    if (this.hp <= 0) this.destroy();
  }

  update() {
    this.scene.physics.moveToObject(this, this.scene.player, this.speed);
  }
}