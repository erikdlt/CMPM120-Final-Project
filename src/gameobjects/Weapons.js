export const Weapons = {
    sword: {
        name: 'Sword',
        cooldown: stats => stats.fireDelay * 0.75,
        attack(player, angle) {
            const scene = player.scene;

            // Position the slash slightly closer to the player
            const slashX = player.x + Math.cos(angle) * 18;
            const slashY = player.y + Math.sin(angle) * 18;

            // Create the visual slash
            const slash = scene.add.sprite(slashX, slashY, 'sword-slash');
            slash.setRotation(angle);
            slash.setFlipY(true);
            slash.setScale(0.6);
            slash.setDepth(player.depth + 1);
            slash.play('sword-slash');

            slash.once('animationcomplete', () => slash.destroy());

            // Track enemies already hit by this swing
            const alreadyHit = new Set();

            // Create a 90-degree damage arc
            const arcRadius = 30;
            const arcWidth = Math.PI / 2;
            const hitboxCount = 5;

            for (let i = 0; i < hitboxCount; i++) {
                const arcAngle = angle - arcWidth / 2 +
                    (arcWidth / (hitboxCount - 1)) * i;

                const x = player.x + Math.cos(arcAngle) * arcRadius;
                const y = player.y + Math.sin(arcAngle) * arcRadius;

                const hitbox = scene.add.circle(x, y, 10, 0xffffff, 0);

                scene.physics.add.existing(hitbox);

                hitbox.damage = player.stats.damage;
                hitbox.alreadyHit = alreadyHit;

                scene.playerMelee.add(hitbox);

                scene.time.delayedCall(120, () => hitbox.destroy());
            }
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