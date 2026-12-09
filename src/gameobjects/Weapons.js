export const Weapons = {
    sword: {
        name: 'Sword',
        cooldown: stats => stats.fireDelay * 0.75,
        attack(player, angle) {
            const scene = player.scene;

            const radius = 30;
            const arcWidth = Math.PI; // 180 degrees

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

            // Damage enemies inside the same semicircle
            const enemies = scene.enemies.getChildren();

            enemies.forEach(enemy => {
                if (!enemy.active) return;

                const dx = enemy.x - player.x;
                const dy = enemy.y - player.y;

                const distance = Math.hypot(dx, dy);

                // Check whether enemy is inside the radius
                if (distance > radius) return;

                // Check whether enemy is in front of the player
                const dot = dx * Math.cos(angle) + dy * Math.sin(angle);

                if (dot >= 0) {
                    enemy.takeDamage(player.stats.damage);
                }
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
            const arrow = scene.playerArrows.create(player.x, player.y, 'arrow');
            arrow.damage = player.stats.damage;
            arrow.setRotation(angle);
            scene.physics.velocityFromRotation(angle, 220, arrow.body.velocity);

            scene.time.delayedCall(1500, () => arrow.destroy()); //despawn if misses
        },
    },
}