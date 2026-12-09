export const Weapons = {
    sword: {
        name: 'Sword',
        cooldown: stats => stats.fireDelay * 0.75,
        attack(player, angle) {
            const scene = player.scene;
            const x = player.x + Math.cos(angle) * 40;
            const y = player.y + Math.sin(angle) * 40;

            // hitbox
            const hitbox = scene.add.circle(x, y, 10, 0xffffff, 0.4);
            scene.physics.add.existing(hitbox);
            hitbox.damage = player.stats.damage;
            hitbox.alreadyHit = new Set(); //can't hit enemmy every frame
            scene.playerMelee.add(hitbox);

            scene.time.delayedCall(120, () => hitbox.destroy() );
        },
    },

    bow: {
        name: "Bow",
        cooldown: stats => stats.fireDelay,
        attack(player, angle) {
            const scene = player.scene;
            const arrow = scene.playerArrows.create(player.x, player.y, 'arrow');
            arrow.damage = player.stats.damage;
            arrow.setRotation(angle);
            scene.physics.velocityFromRotation(angle, 220, arrow.body.velocity);

            scene.time.delayedCall(1500, () => arrow.destroy()); //despawn if misses
        },
    },
}