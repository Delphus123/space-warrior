// Enemy AI System
class Enemy {
    constructor(x, y, type, level) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.level = level;
        this.alive = true;
        this.width = 30;
        this.height = 30;
        
        // Type-specific properties
        this.setupType(type);
    }

    setupType(type) {
        switch(type) {
            case 'scout':
                this.speed = 3 + this.level * 0.3;
                this.health = 1;
                this.score = 100;
                this.color = '#ff0066';
                this.size = 20;
                this.pattern = 'zigzag';
                break;
            case 'fighter':
                this.speed = 2 + this.level * 0.2;
                this.health = 2;
                this.score = 200;
                this.color = '#ff6600';
                this.size = 25;
                this.pattern = 'straight';
                this.shootChance = 0.01;
                break;
            case 'tank':
                this.speed = 1 + this.level * 0.1;
                this.health = 5;
                this.score = 500;
                this.color = '#ff0000';
                this.size = 35;
                this.pattern = 'slow';
                this.shootChance = 0.02;
                break;
            case 'boss':
                this.speed = 1.5;
                this.health = 20 + this.level * 5;
                this.score = 2000;
                this.color = '#ff00ff';
                this.size = 60;
                this.pattern = 'boss';
                this.shootChance = 0.03;
                this.phase = 0;
                break;
            default:
                this.speed = 2;
                this.health = 1;
                this.score = 100;
                this.color = '#ff0066';
                this.size = 25;
                this.pattern = 'straight';
        }
        
        this.maxHealth = this.health;
        this.time = 0;
        this.baseX = this.x;
    }

    update(playerX, playerY, canvasWidth, canvasHeight) {
        this.time++;
        
        switch(this.pattern) {
            case 'zigzag':
                this.x -= this.speed;
                this.y = this.baseY + Math.sin(this.time * 0.1) * 80;
                if (this.time % 120 === 0) this.baseY = Math.random() * (canvasHeight - 200) + 50;
                break;
                
            case 'straight':
                this.x -= this.speed;
                if (this.x < -50) this.alive = false;
                break;
                
            case 'slow':
                this.x -= this.speed;
                this.y += Math.sin(this.time * 0.05) * 0.5;
                break;
                
            case 'boss':
                this.x = canvasWidth - 150 - Math.sin(this.time * 0.02) * 50;
                
                // Boss phases
                if (this.health < this.maxHealth * 0.5) {
                    this.phase = 1;
                }
                
                if (this.phase === 0) {
                    // Phase 1: Move and shoot
                    this.y += Math.sin(this.time * 0.03) * 3;
                } else {
                    // Phase 2: Faster, erratic movement
                    this.y += Math.sin(this.time * 0.1) * 5;
                    this.x -= Math.cos(this.time * 0.05) * 2;
                }
                break;
        }
        
        // Keep in bounds
        this.y = Math.max(30, Math.min(canvasHeight - 30, this.y));
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        
        // Health bar for tanks and bosses
        if (this.health < this.maxHealth) {
            ctx.fillStyle = '#333';
            ctx.fillRect(-this.size, -this.size - 10, this.size * 2, 5);
            ctx.fillStyle = this.health > this.maxHealth * 0.3 ? '#00ff00' : '#ff0000';
            ctx.fillRect(-this.size, -this.size - 10, (this.size * 2) * (this.health / this.maxHealth), 5);
        }
        
        // Draw enemy based on type
        ctx.fillStyle = this.color;
        
        switch(this.type) {
            case 'scout':
                // Triangle shape
                ctx.beginPath();
                ctx.moveTo(-this.size/2, 0);
                ctx.lineTo(this.size/2, -this.size/2);
                ctx.lineTo(this.size/2, this.size/2);
                ctx.closePath();
                ctx.fill();
                break;
                
            case 'fighter':
                // Diamond shape
                ctx.beginPath();
                ctx.moveTo(0, -this.size/2);
                ctx.lineTo(this.size/2, 0);
                ctx.lineTo(0, this.size/2);
                ctx.lineTo(-this.size/2, 0);
                ctx.closePath();
                ctx.fill();
                break;
                
            case 'tank':
                // Square with border
                ctx.fillRect(-this.size/2, -this.size/2, this.size, this.size);
                ctx.strokeStyle = '#ff6666';
                ctx.lineWidth = 3;
                ctx.strokeRect(-this.size/2, -this.size/2, this.size, this.size);
                break;
                
            case 'boss':
                // Large complex shape
                ctx.beginPath();
                ctx.arc(0, 0, this.size/2, 0, Math.PI * 2);
                ctx.fill();
                
                // Eyes
                ctx.fillStyle = '#ffff00';
                ctx.beginPath();
                ctx.arc(-10, -5, 5, 0, Math.PI * 2);
                ctx.arc(10, -5, 5, 0, Math.PI * 2);
                ctx.fill();
                
                // Core
                ctx.fillStyle = this.phase === 1 ? '#ff0000' : '#00ffff';
                ctx.beginPath();
                ctx.arc(0, 5, 8, 0, Math.PI * 2);
                ctx.fill();
                break;
        }
        
        // Glow effect
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 15;
        ctx.restore();
    }

    shoot() {
        if (Math.random() < this.shootChance) {
            return {
                x: this.x - this.size/2,
                y: this.y,
                vx: -5 - this.level * 0.3,
                vy: 0,
                color: '#ff0000',
                size: 6,
                isEnemy: true
            };
        }
        return null;
    }

    hit() {
        this.health--;
        if (this.health <= 0) {
            this.alive = false;
            return true;
        }
        return false;
    }

    getBounds() {
        return {
            x: this.x - this.size/2,
            y: this.y - this.size/2,
            width: this.size,
            height: this.size
        };
    }
}

class EnemyManager {
    constructor() {
        this.enemies = [];
        this.spawnTimer = 0;
        this.spawnInterval = 120;
        this.wave = 1;
        this.bossSpawned = false;
    }

    update(playerX, playerY, canvasWidth, canvasHeight) {
        // Spawn enemies
        this.spawnTimer++;
        if (this.spawnTimer >= this.spawnInterval && !this.bossSpawned) {
            this.spawnEnemy(canvasWidth, canvasHeight);
            this.spawnTimer = 0;
            
            // Increase difficulty
            if (this.spawnInterval > 40) {
                this.spawnInterval -= 0.5;
            }
        }
        
        // Boss every 10 waves
        if (this.wave % 10 === 0 && !this.bossSpawned && this.enemies.length === 0) {
            this.spawnBoss(canvasWidth, canvasHeight);
        }
        
        // Update enemies
        this.enemies.forEach(enemy => {
            enemy.update(playerX, playerY, canvasWidth, canvasHeight);
        });
        
        // Remove dead enemies
        this.enemies = this.enemies.filter(e => e.alive);
    }

    spawnEnemy(canvasWidth, canvasHeight) {
        const types = ['scout', 'scout', 'fighter', 'fighter', 'tank'];
        const weights = [0.4, 0.4, 0.15, 0.15, 0.05];
        
        let r = Math.random();
        let type = 'scout';
        for (let i = 0; i < weights.length; i++) {
            r -= weights[i];
            if (r <= 0) {
                type = types[i];
                break;
            }
        }
        
        const y = Math.random() * (canvasHeight - 100) + 50;
        const enemy = new Enemy(canvasWidth + 30, y, type, this.wave);
        enemy.baseY = y;
        this.enemies.push(enemy);
    }

    spawnBoss(canvasWidth, canvasHeight) {
        const boss = new Enemy(canvasWidth - 100, canvasHeight / 2, 'boss', this.wave);
        this.enemies.push(boss);
        this.bossSpawned = true;
    }

    checkWaveComplete() {
        if (this.bossSpawned && this.enemies.length === 0) {
            this.bossSpawned = false;
            this.wave++;
            return true;
        }
        return false;
    }

    draw(ctx) {
        this.enemies.forEach(enemy => enemy.draw(ctx));
    }

    getEnemies() {
        return this.enemies;
    }

    clear() {
        this.enemies = [];
        this.spawnTimer = 0;
    }

    reset() {
        this.clear();
        this.wave = 1;
        this.spawnInterval = 120;
        this.bossSpawned = false;
    }
}
