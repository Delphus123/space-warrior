// Collision Detection System
class CollisionManager {
    constructor() {
        this.bulletEnemyCollisions = 0;
        this.enemyPlayerCollisions = 0;
    }

    checkRectCollision(a, b) {
        return a.x < b.x + b.width &&
               a.x + a.width > b.x &&
               a.y < b.y + b.height &&
               a.y + a.height > b.y;
    }

    checkCircleCollision(a, b, radiusA, radiusB) {
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        return distance < radiusA + radiusB;
    }

    checkBulletEnemyCollision(bullet, enemy) {
        const enemyBounds = enemy.getBounds();
        const bulletBounds = {
            x: bullet.x - bullet.size/2,
            y: bullet.y - bullet.size/2,
            width: bullet.size,
            height: bullet.size
        };
        
        return this.checkRectCollision(bulletBounds, enemyBounds);
    }

    checkEnemyPlayerCollision(enemy, player) {
        const enemyBounds = enemy.getBounds();
        const playerBounds = player.getBounds();
        
        return this.checkRectCollision(enemyBounds, playerBounds);
    }

    checkBulletPlayerCollision(bullet, player) {
        if (bullet.isEnemy) {
            return this.checkCircleCollision(
                {x: bullet.x, y: bullet.y},
                {x: player.x, y: player.y},
                bullet.size,
                15
            );
        }
        return false;
    }

    checkPowerUpPlayerCollision(powerUp, player) {
        return this.checkCircleCollision(
            {x: powerUp.x, y: powerUp.y},
            {x: player.x, y: player.y},
            powerUp.size || 15,
            15
        );
    }

    processBulletEnemyCollisions(bullets, enemies, particleSystem, audio) {
        const hits = [];
        
        bullets.forEach(bullet => {
            if (bullet.isEnemy) return;
            
            enemies.forEach(enemy => {
                if (!enemy.alive) return;
                
                if (this.checkBulletEnemyCollision(bullet, enemy)) {
                    bullet.alive = false;
                    const killed = enemy.hit();
                    
                    if (killed) {
                        particleSystem.emitEnemyDeath(enemy.x, enemy.y);
                        audio.playEnemyHit();
                        hits.push({
                            enemy: enemy,
                            score: enemy.score
                        });
                    } else {
                        particleSystem.emitSpark(bullet.x, bullet.y, 5);
                    }
                }
            });
        });
        
        return hits;
    }

    processEnemyPlayerCollisions(enemies, player, particleSystem, audio) {
        if (!player.alive) return { hit: false, gameOver: false };
        
        let hit = false;
        
        enemies.forEach(enemy => {
            if (!enemy.alive) return;
            
            if (this.checkEnemyPlayerCollision(enemy, player)) {
                enemy.alive = false;
                particleSystem.emitEnemyDeath(enemy.x, enemy.y);
                
                if (player.hit()) {
                    hit = true;
                    particleSystem.emitExplosion(player.x, player.y, '#00ff88', 50);
                    audio.playPlayerHit();
                } else {
                    particleSystem.emitShield(player.x, player.y);
                    audio.playPowerUp();
                }
            }
        });
        
        return { hit, gameOver: hit && !player.alive };
    }

    processEnemyBulletCollisions(enemyBullets, player, particleSystem, audio) {
        if (!player.alive) return false;
        
        let hit = false;
        
        enemyBullets.forEach(bullet => {
            if (!bullet.isEnemy) return;
            
            if (this.checkBulletPlayerCollision(bullet, player)) {
                bullet.alive = false;
                
                if (player.hit()) {
                    hit = true;
                    particleSystem.emitExplosion(player.x, player.y, '#00ff88', 50);
                    audio.playPlayerHit();
                } else {
                    particleSystem.emitShield(player.x, player.y);
                }
            }
        });
        
        return hit;
    }

    processPowerUpCollisions(powerUps, player, audio) {
        const collected = [];
        
        powerUps.forEach(powerUp => {
            if (!powerUp.alive) return;
            
            if (this.checkPowerUpPlayerCollision(powerUp, player)) {
                powerUp.alive = false;
                collected.push(powerUp.type);
                audio.playPowerUp();
            }
        });
        
        return collected;
    }
}

// PowerUp class
class PowerUp {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.alive = true;
        this.size = 15;
        this.vx = -2;
        this.time = 0;
        
        switch(type) {
            case 'shield':
                this.color = '#00ff00';
                break;
            case 'spread':
                this.color = '#ffff00';
                break;
            case 'weapon':
                this.color = '#ff00ff';
                break;
            case 'life':
                this.color = '#ff0000';
                break;
        }
    }

    update() {
        this.x += this.vx;
        this.time++;
        
        if (this.x < -20) {
            this.alive = false;
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        
        const pulse = 1 + Math.sin(this.time * 0.1) * 0.2;
        ctx.scale(pulse, pulse);
        
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(0, 0, this.size, 0, Math.PI * 2);
        ctx.fill();
        
        // Glow
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 20;
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // Icon
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        let icon = '?';
        switch(this.type) {
            case 'shield': icon = 'S'; break;
            case 'spread': icon = 'W'; break;
            case 'weapon': icon = 'P'; break;
            case 'life': icon = '+'; break;
        }
        ctx.fillText(icon, 0, 0);
        
        ctx.restore();
    }

    apply(player) {
        switch(this.type) {
            case 'shield':
                player.activateShield();
                break;
            case 'spread':
                player.activateSpread();
                break;
            case 'weapon':
                player.upgradeWeapon();
                break;
            case 'life':
                player.makeInvincible(180);
                break;
        }
    }
}
