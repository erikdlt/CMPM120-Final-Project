export const ENEMY_TYPES = {
    mushroom: {
        texture: 'mushroom',
        frame: 20,
        hp: 10,
        speed: 70,
        damage: 5,
        stopDistance: 30,
        speedVariation: 0.1,
        reverseHorizontal: true
    },
    bear: {
        texture: 'bear',
        frame: 16,
        hp: 25,
        speed: 50,
        damage: 10,
        stopDistance: 40,
        speedVariation: 0.1,
        reverseHorizontal: false
    },
    toad: {
        texture: "toad",
        frame: 16,
        hp: 30,
        speed: 35,
        damage: 13,
        stopDistance: 35,
        speedVariation: 0.1,
        reverseHorizontal: false
    },

    spider: {
        texture: "spider",
        frame: 16,
        hp: 15,
        speed: 60,
        damage: 3,
        stopDistance: 25,
        speedVariation: 0.15,
        reverseHorizontal: false
    },

    ghost: {
        texture: 'ghost',
        frame: 16,
        hp: 50,
        speed: 40,
        damage: 15,
        stopDistance: 35,
        speedVariation: 0.1,
        reverseHorizontal: false
    }
};

export default class Enemy extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y, typeId) {
        const t = ENEMY_TYPES[typeId];

        super(scene, x, y, t.texture, t.frame);

        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.typeId = typeId;
        this.animationPrefix = t.texture;
        this.reverseHorizontal = t.reverseHorizontal ?? false;

        this.hp = t.hp;
        this.speed = t.speed * Phaser.Math.FloatBetween(
            1 - (t.speedVariation ?? 0),
            1 + (t.speedVariation ?? 0)
        );
        this.damage = t.damage;
        this.stopDistance = t.stopDistance ?? 30;

        this.currentDirection = 'down';

        this.playAnimation('idle', this.currentDirection);
    }

    takeDamage(amount) {
        this.hp -= amount;

        if (this.hp <= 0) {
            this.destroy();
        }
    }

    playAnimation(action, direction) {
        const key = `${this.animationPrefix}-${action}-${direction}`;

        // Only play animations that have actually been created.
        if (this.scene.anims.exists(key)) {
            if (this.anims.currentAnim?.key !== key) {
                this.play(key, true);
            }
        }
    }

    update() {
        const player = this.scene.player;

        const distance = Phaser.Math.Distance.Between(
            this.x,
            this.y,
            player.x,
            player.y
        );

        // Approach the player, but stop before overlapping them.
        if (distance > this.stopDistance) {
            this.scene.physics.moveToObject(
                this,
                player,
                this.speed
            );
        } else {
            this.body.setVelocity(0, 0);
        }

        const velocity = this.body.velocity;

        let direction = this.currentDirection;

        if (Math.abs(velocity.x) > Math.abs(velocity.y)) {
            direction = velocity.x > 0
                ? (this.reverseHorizontal ? 'left' : 'right')
                : (this.reverseHorizontal ? 'right' : 'left');
        } else if (Math.abs(velocity.y) > 0) {
            direction = velocity.y > 0 ? 'down' : 'up';
        }

        this.currentDirection = direction;

        const moving = velocity.length() > 5;
        const action = moving ? 'walk' : 'idle';

        this.playAnimation(action, direction);
    }
}
