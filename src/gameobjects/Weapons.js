
export const Weapons = {
    sword: {
        name: 'Sword',
        cooldown: stats => stats.fireDelay * 0.75,

        attack(player, angle) {
            const scene = player.scene;
            scene.sound.play('sword');
            const radius = 30;
            const arcWidth = Math.PI;

            // Create the visible sword slash
            const slash = scene.add.graphics();

            slash.fillStyle(0xadd8ff, 0.35);

            slash.beginPath();
            slash.moveTo(player.x, player.y);
            slash.arc(
                player.x,
                player.y,
                radius,
                angle - arcWidth / 2,
                angle + arcWidth / 2,
                false
            );
            slash.closePath();
            slash.fillPath();
            slash.strokePath();

            slash.setDepth(player.depth + 1);

            
            // Damage enemies that overlap the sword's arc
            const enemies = scene.enemies.getChildren();

            enemies.forEach(enemy => {
                if (!enemy.active) return;

                const dx = enemy.x - player.x;
                const dy = enemy.y - player.y;

                const distance = Math.hypot(dx, dy);

                // Account for the enemy's physical size
                const enemyRadius = enemy.body
                    ? Math.max(enemy.body.width, enemy.body.height) / 2
                    : 8;

                // Check whether the enemy overlaps the slash radius
                if (distance > radius + enemyRadius) return;

                // Check whether the enemy overlaps the 180-degree arc
                const enemyAngle = Math.atan2(dy, dx);
                const angleDifference = Phaser.Math.Angle.Wrap(
                    enemyAngle - angle
                );

                const anglePadding = Math.asin(
                    Math.min(1, enemyRadius / Math.max(distance, 0.001))
                );

                if (
                    Math.abs(angleDifference) >
                    arcWidth / 2 + anglePadding
                ) return;

                // Enemies closer to the player take slightly more damage
                const proximityBonus =
                    1 + 0.15 * (1 - Math.min(distance / radius, 1));

                enemy.takeDamage(
                    player.stats.damage * proximityBonus
                );
            });


            // Remove the visual slash
            scene.time.delayedCall(150, () => slash.destroy());
        },
    },

    bow: {
        name: "Bow",
        cooldown: stats => stats.fireDelay,

        attack(player, angle) {
            const scene = player.scene;
            scene.sound.play('arrow');
            const arrow = scene.playerArrows.create(
                player.x,
                player.y,
                'arrow'
            );

            arrow.setScale(0.04);
            arrow.body.setSize(304, 128);
            arrow.damage = player.stats.damage;
            arrow.setRotation(angle);
            scene.physics.velocityFromRotation(
                angle,
                220,
                arrow.body.velocity
            );

            scene.time.delayedCall(2500, () => arrow.destroy());
        },
    },
};
