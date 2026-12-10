export const ENEMY_TYPES = {
    mushroom: {
        texture: 'mushroom',
        frame: 20,
        hp: 10,
        speed: 85,
        damage: 3,
        stopDistance: 24,
        weight: 1,
        speedVariation: 0.1,
        reverseHorizontal: true
    },
    bear: {
        texture: 'bear',
        frame: 16,
        hp: 25,
        speed: 50,
        damage: 15,
        stopDistance: 34,
        attackRange: 58,
        attackCooldown: 2000,
        weight: 5,
        speedVariation: 0.1,
        reverseHorizontal: false
    },
    toad: {
        texture: "toad",
        frame: 16,
        hp: 30,
        speed: 35,
        damage: 13,
        weight: 3,
        stopDistance: 30,
        speedVariation: 0.1,
        reverseHorizontal: false
    },

    spider: {
        texture: "spider",
        frame: 16,
        hp: 15,
        speed: 45,
        damage: 5,
        weight: 2,
        stopDistance: 21,
        speedVariation: 0.15,
        reverseHorizontal: false
    },

    ghost: {
        texture: 'ghost',
        frame: 16,
        hp: 50,
        speed: 40,
        damage: 8,
        weight: 0.5,
        stopDistance: 150,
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
        this.maxHp = t.hp;
        this.speed = t.speed * Phaser.Math.FloatBetween(
            1 - (t.speedVariation ?? 0),
            1 + (t.speedVariation ?? 0)
        );
        this.damage = t.damage;
        this.stopDistance = t.stopDistance ?? 20;
        this.attackRange = t.attackRange ?? this.stopDistance;
        this.attackCooldown = t.attackCooldown ?? 1000;
        this.weight = t.weight ?? 1;

        // Make enemies much harder to push
        this.body.mass = 20 * this.weight;
        this.weight = t.weight ?? 1;

        // Heavier enemies are harder to push
        this.body.mass = this.weight;

        this.knockbackUntil = 0;
        this.nextAttackTime = 0;

        this.currentDirection = 'down';
        this.isActionLocked = false;
        this.separationStrength = 45;
        this.separationDistance = 28;
        this.separationAngle = Phaser.Math.FloatBetween(0, Math.PI * 2);
        
        this.spiderMoving = true;
        this.spiderNextChange = 0;

        this.mushroomDirection = Phaser.Math.FloatBetween(0, Math.PI * 2);
        this.nextDirectionChange = 0;

        this.isBumping = false;
        this.bumpUntil = 0;
        this.bumpCooldown = 0;
        this.hasHitDuringBump = false;

        this.isRetreating = false;
        this.retreatUntil = 0;
        this.retreatAngle = 0;

        this.playAnimation('idle', this.currentDirection);
        this.createHealthBar();
    }

    createHealthBar() {
        this.healthBar = this.scene.add.container(this.x, this.y - 14);

        const left = this.scene.add.image(-8, 0, 'health-pieces', 138);
        const middle1 = this.scene.add.image(-4, 0, 'health-pieces', 139);
        const middle2 = this.scene.add.image(-1, 0, 'health-pieces', 139);
        const middle3 = this.scene.add.image(2, 0, 'health-pieces', 139);
        const middle4 = this.scene.add.image(5, 0, 'health-pieces', 139);
        const right = this.scene.add.image(8, 0, 'health-pieces', 140);
        this.healthBar.add([
            left, middle1, middle2, middle3, middle4, right
        ]);

        this.healthBar.setDepth(1000);
    }

    updateHealthBar() {
        const healthPercent = Phaser.Math.Clamp(
            this.hp / this.maxHp,
            0,
            1
        );

        const pieces = this.healthBar.list;

        // Left end
        pieces[0].setFrame(healthPercent > 0 ? 138 : 141);

        // Middle pieces
        for (let i = 0; i < 4; i++) {
            const threshold = (i + 1) / 4;

            pieces[i + 1].setFrame(
                healthPercent >= threshold ? 139 : 142
            );
        }

        // Right end
        pieces[5].setFrame(healthPercent >= 1 ? 140 : 143);
    }

    takeDamage(amount) {
        this.hp -= amount;
        // Play enemy death sound once
        if (this.hp <= 0 && !this.hasPlayedDeathSound) {
            this.hasPlayedDeathSound = true;
            this.scene.sound.play('enemyDeath');
        }
        this.updateHealthBar();
        // Flash red when taking damage
        if (this.damageTintEvent) {
            this.damageTintEvent.remove();
        }

        this.setTint(0xff3333);

        this.damageTintEvent = this.scene.time.delayedCall(500, () => {
            if (this.active) {
                this.clearTint();
            }
        });
        this.applyKnockback();

        // Don't interrupt an animation already playing
        if (this.isActionLocked) return;

        // Spider has no hit animation
        if (this.typeId === 'spider' && this.hp > 0) {
            return;
        }

        this.isActionLocked = true;
        this.body.setVelocity(0);

        if (this.typeId === 'spider') {
            this.playAnimation('death', 'down');
        } else {
            this.playAnimation('hit', this.currentDirection);
        }

        this.once('animationcomplete', () => {
            if (this.hp <= 0) {
                this.healthBar.destroy();
                this.destroy();
            } else {
                this.isActionLocked = false;
            }
        });
    }

    applyKnockback() {
        const player = this.scene.player;

        const angle = Phaser.Math.Angle.Between(
            player.x, player.y,
            this.x, this.y
        );

        // Lighter enemies receive stronger knockback
        const strength = 150 / Math.sqrt(this.weight);

        this.body.setVelocity(
            Math.cos(angle) * strength,
            Math.sin(angle) * strength
        );

        this.knockbackUntil = this.scene.time.now + 180;
    }

    shakeWhenPushed() {
        if (this.pushShakeTween?.isPlaying()) return;

        this.pushShakeTween = this.scene.tweens.add({
            targets: this,
            angle: { from: -3, to: 3 },
            duration: 45,
            yoyo: true,
            repeat: 2,
            onComplete: () => this.setAngle(0)
        });
    }

    attackPlayer() {
        if (this.isActionLocked) return;

        // Wait for the attack cooldown
        if (this.scene.time.now < this.nextAttackTime) {
            this.playAnimation('idle', this.currentDirection);
            return;
        }

        const key = `${this.animationPrefix}-attack-${this.currentDirection}`;

        if (!this.scene.anims.exists(key)) {
            console.warn(`Missing enemy animation: ${key}`);
            return;
        }

        this.isActionLocked = true;
        this.nextAttackTime = this.scene.time.now + this.attackCooldown;
        this.body.setVelocity(0);

        // Play attack sound for monsters that have one
        if (this.typeId === 'bear' || this.typeId === 'spider') {
            this.scene.sound.play(`${this.typeId}Hit`);
        }

        // Special bear attack
        if (this.typeId === 'bear') {
            const angle = Phaser.Math.Angle.Between(
                this.x, this.y,
                this.scene.player.x, this.scene.player.y
            );

            const directionX = Math.cos(angle);
            const directionY = Math.sin(angle);

            // Start the attack animation
            this.play(key);

            // Brief wind-up, then lunge forward
            this.scene.time.delayedCall(150, () => {
                if (!this.active) return;

                this.body.setVelocity(
                    directionX * 180,
                    directionY * 180
                );

                // Stop the forward lunge
                this.scene.time.delayedCall(180, () => {
                    if (!this.active) return;
                    this.body.setVelocity(0);
                });
            });

            // Finish the attack after the animation
            this.once('animationcomplete', () => {
                if (!this.active) return;

                if (this.hp <= 0) {
                    this.healthBar.destroy();
                    this.destroy();
                    return;
                }

                const distance = Phaser.Math.Distance.Between(
                    this.x, this.y,
                    this.scene.player.x, this.scene.player.y
                );

                // Only deal damage if the lunge brought the bear close enough
                if (distance <= this.stopDistance + 10) {
                    this.scene.player.takeDamage(this.damage);
                }

                // Retreat backward after slashing
                this.body.setVelocity(
                    -directionX * 150,
                    -directionY * 150
                );

                this.scene.time.delayedCall(180, () => {
                    if (!this.active) return;

                    this.body.setVelocity(0);
                    this.isActionLocked = false;
                });
            });

            return;
        }

        // Normal attack behavior for all other enemies
        this.once('animationcomplete', () => {
            if (this.hp <= 0) {
                this.healthBar.destroy();
                this.destroy();
                return;
            }

            const distance = Phaser.Math.Distance.Between(
                this.x, this.y,
                this.scene.player.x, this.scene.player.y
            );

            if (distance <= this.stopDistance + 10) {
                this.scene.player.takeDamage(this.damage);
            }

            this.isActionLocked = false;
        });

        this.play(key);
    }

    fireGhostProjectile() {
        const player = this.scene.player;
        this.scene.sound.play('ghostHit');
        const angle = Phaser.Math.Angle.Between(
            this.x, this.y,
            player.x, player.y
        );

        // Spawn slightly in front of the ghost
        const projectile = this.scene.physics.add.image(
            this.x + Math.cos(angle) * 12,
            this.y + Math.sin(angle) * 12,
            'ghost',
            30
        );

        this.scene.ghostProjectiles.add(projectile);

        projectile.setDepth(this.depth);
        projectile.setData('owner', this);

        // Travel toward the player's current position
        projectile.body.setAllowGravity(false);
        projectile.setVelocity(
            Math.cos(angle) * 120,
            Math.sin(angle) * 120
        );

        // Fade near the end of its travel
        this.scene.tweens.add({
            targets: projectile,
            alpha: 0,
            delay: 1450,
            duration: 350,
            onComplete: () => projectile.destroy()
        });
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
        this.healthBar.setPosition(this.x, this.y - 14);
        if (this.isActionLocked) return;

        // Let knockback movement finish before resuming AI
        if (this.scene.time.now < this.knockbackUntil) return;
        const player = this.scene.player;

        const distance = Phaser.Math.Distance.Between(
            this.x, this.y,
            player.x, player.y
        );

        // Calculate direction toward player
        const targetAngle = Phaser.Math.Angle.Between(
            this.x, this.y,
            player.x, player.y
        );

        let moveX = 0;
        let moveY = 0;

        if (this.typeId === 'mushroom') {
            const now = this.scene.time.now;

            // Start a bump attack occasionally when nearby
            if (
                !this.isBumping &&
                !this.isRetreating &&
                distance < 65 &&
                now >= this.bumpCooldown
            ) {
                this.isBumping = true;
                this.bumpUntil = now + 250;

                this.scene.sound.play('mushroomHit');

                this.bumpCooldown = now + 1500;
                this.bumpAngle = targetAngle;
                this.hasHitDuringBump = false;
            }

            // Rush toward the player
            if (this.isBumping) {
                moveX = Math.cos(this.bumpAngle) * this.speed * 2.2;
                moveY = Math.sin(this.bumpAngle) * this.speed * 2.2;

                if (now >= this.bumpUntil) {
                    this.isBumping = false;
                    this.isRetreating = true;
                    this.retreatUntil = now + 300;

                    // Run directly away from the player
                    this.retreatAngle = targetAngle + Math.PI;
                }
            }

            // Run away after attacking
            else if (this.isRetreating) {
                moveX = Math.cos(this.retreatAngle) * this.speed * 1.8;
                moveY = Math.sin(this.retreatAngle) * this.speed * 1.8;

                if (now >= this.retreatUntil) {
                    this.isRetreating = false;
                    this.nextDirectionChange = 0;
                }
            }

            // Wander continuously around the player
            else if (distance > 85) {
                // Chase if too far away
                moveX = Math.cos(targetAngle) * this.speed;
                moveY = Math.sin(targetAngle) * this.speed;
            } else {
                // Pick a new random direction periodically
                if (now >= this.nextDirectionChange) {
                    this.mushroomDirection += Phaser.Math.FloatBetween(
                        -Math.PI * 0.9,
                        Math.PI * 0.9
                    );

                    this.nextDirectionChange =
                        now + Phaser.Math.Between(250, 550);
                }

                moveX = Math.cos(this.mushroomDirection) * this.speed;
                moveY = Math.sin(this.mushroomDirection) * this.speed;

                // Gently steer back toward the player if wandering too far
                if (distance > 55) {
                    moveX += Math.cos(targetAngle) * 35;
                    moveY += Math.sin(targetAngle) * 35;
                }
            }

        } else if (this.typeId === 'spider') {
            const now = this.scene.time.now;

            if (now >= this.spiderNextChange) {
                this.spiderMoving = !this.spiderMoving;

                // Short pauses, followed by longer walking periods
                this.spiderNextChange = now + (
                    this.spiderMoving
                        ? Phaser.Math.Between(500, 800)
                        : Phaser.Math.Between(150, 250)
                );
            }

            if (distance > this.stopDistance && this.spiderMoving) {
                moveX = Math.cos(targetAngle) * this.speed;
                moveY = Math.sin(targetAngle) * this.speed;
            }
        } else if (this.typeId === 'ghost') {
            if (distance > this.stopDistance) {
                moveX = Math.cos(targetAngle) * this.speed;
                moveY = Math.sin(targetAngle) * this.speed;
            } else {
                moveX = 0;
                moveY = 0;

                if (this.scene.time.now >= this.nextAttackTime) {
                    this.nextAttackTime = this.scene.time.now + 1600;

                    this.playAnimation('attack', this.currentDirection);
                    this.fireGhostProjectile();
                }
            }
        } else if (distance > this.stopDistance) {
            moveX = Math.cos(targetAngle) * this.speed;
            moveY = Math.sin(targetAngle) * this.speed;
        }

        // Calculate separation from nearby enemies
        const nearbyEnemies = this.scene.enemies.getChildren();

        nearbyEnemies.forEach(other => {
            if (other === this || !other.active) return;

            const dx = this.x - other.x;
            const dy = this.y - other.y;

            const separationDistance = Math.hypot(dx, dy);

            if (separationDistance < this.separationDistance) {
                let angle;

                if (separationDistance < 0.01) {
                    angle = this.separationAngle;
                } else {
                    angle = Math.atan2(dy, dx);
                }

                const strength =
                    (1 - separationDistance / this.separationDistance) *
                    this.separationStrength;

                moveX += Math.cos(angle) * strength;
                moveY += Math.sin(angle) * strength;
            }
        });

        // Apply combined movement
        this.body.setVelocity(moveX, moveY);

        // Prevent diagonal movement from being faster
        this.body.velocity.limit(this.speed);

        // Determine facing direction
        let direction = this.currentDirection;

        if (Math.abs(player.x - this.x) > Math.abs(player.y - this.y)) {
            direction = player.x > this.x
                ? (this.reverseHorizontal ? 'left' : 'right')
                : (this.reverseHorizontal ? 'right' : 'left');
        } else {
            direction = player.y > this.y ? 'down' : 'up';
        }

        this.currentDirection = direction;

        // Attack when close enough to the player
        if (this.typeId !== 'ghost' && distance <= this.stopDistance) {
            this.body.setVelocity(0);
            this.attackPlayer();
            return;
        }

        // Otherwise, play walking animation
        const moving = this.body.velocity.length() > 5;
        this.playAnimation(moving ? 'walk' : 'idle', direction);
    }

}
