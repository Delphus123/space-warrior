// Player System
class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 30;
        this.height = 30;
        this.speed = 5;
        this.alive = true;
        this.invincible = false;
        this.invincibleTimer = 0;
        
        // Weapons
        this.weaponLevel = 1;
        this.shootCooldown = 0;
        this.shootDelay = 15;
        
        // Power-ups
        this.shield = false;
        this.shieldTimer = 0;
        this.spread = false;
        this.spreadTimer = 0;
        
        // Visual
        this.thrusting = false;
    }

    update(keys, canvasWidth, canvasHeight) {
        // Movement
        let moving = false;
        
        if (keys['KeyW'] || keys['ArrowUp']) {
            this.y -= this.speed;
            moving = true;
        }
        if (keys['KeyS'] || keys['ArrowDown']) {
            this.y += this.speed;
            moving = true;
        }
        if (keys['KeyA'] || keys['ArrowLeft']) {
            this.x -= this.speed;
            moving = true;
        }
        if (keys['KeyD'] || keys['ArrowRight']) {
            this.x += this.speed;
            moving = true;
        }
        
        this.thrusting = moving && (keys['KeyA'] || keys['ArrowLeft'] || keys['KeyD'] || keys['ArrowRight']);
        
        // Boundaries
        this.x = Math.max(this.width/2, Math.min(canvasWidth - this.width/2, this.x));
        this.y = Math.max(this.height/2, Math.min(canvasHeight - this.height/2, this.y));
        
        // Cooldowns
        if (this.shootCooldown > 0) this.shootCooldown--;
        
        // Power-up timers
        if (this.shieldTimer > 0) {
            this.shieldTimer--;
            if (this.shieldTimer <= 0) this.shield = false;
        }
        
        if (this.spreadTimer > 0) {
            this.spreadTimer--;
            if (this.spreadTimer <= 0) this.spread = false;
        }
        
        // Invincibility
        if (this.invincibleTimer > 0) {
            this.invincibleTimer--;
            if (this.invincibleTimer <= 0) {
                this.invincible = false;
            }
        }
    }

    canShoot() {
        return this.shootCooldown <= 0;
    }

    shoot() {
        if (!this.canShoot()) return [];
        
        this.shootCooldown = this.shootDelay;
        const bullets = [];
        
        // Base bullet
        bullets.push({
            x: this.x + 20,
            y: this.y,
            vx: 12,
            vy: 0,
            color: '#00ffff',
            size: 8,
            damage: 1,
            isEnemy: false
        });
        
        // Spread shot
        if (this.spread) {
            bullets.push({
                x: this.x + 20,
                y: this.y,
                vx: 10,
                vy: -3,
                color: '#00ffff',
                size: 6,
                damage: 1,
                isEnemy: false
            });
            bullets.push({
                x: this.x + 20,
                y: this.y,
                vx: 10,
                vy: 3,
                color: '#00ffff',
                size: 6,
                damage: 1,
                isEnemy: false
            });
        }
        
        // Weapon level 2+ adds extra bullets
        if (this.weaponLevel >= 2) {
            bullets.push({
                x: this.x + 15,
                y: this.y - 8,
                vx: 11,
                vy: 0,
                color: '#00aaff',
                size: 6,
                damage: 1,
                isEnemy: false
            });
            bullets.push({
                x: this.x + 15,
                y: this.y + 8,
                vx: 11,
                vy: 0,
                color: '#00aaff',
                size: 6,
                damage: 1,
                isEnemy: false
            });
        }
        
        return bullets;
    }

    hit() {
        if (this.invincible || this.shield) {
            return false;
        }
        
        this.alive = false;
        return true;
    }

    activateShield() {
        this.shield = true;
        this.shieldTimer = 600; // 10 seconds at 60fps
    }

    activateSpread() {
        this.spread = true;
        this.spreadTimer = 480; // 8 seconds
    }

    upgradeWeapon() {
        if (this.weaponLevel < 3) {
            this.weaponLevel++;
        }
    }

    makeInvincible(duration) {
        this.invincible = true;
        this.invincibleTimer = duration;
    }

    draw(ctx) {
        // Skip if invincible (flicker)
        if (this.invincible && Math.floor(Date.now() / 100) % 2 === 0) return;
        
        ctx.save();
        ctx.translate(this.x, this.y);
        
        // Thrust effect
        if (this.thrusting) {
            ctx.fillStyle = '#ff6600';
            ctx.beginPath();
            ctx.moveTo(-25, -5);
            ctx.lineTo(-35 - Math.random() * 10, 0);
            ctx.lineTo(-25, 5);
            ctx.closePath();
            ctx.fill();
        }
        
        // Ship body
        ctx.fillStyle = '#00aaff';
        ctx.beginPath();
        ctx.moveTo(20, 0);
        ctx.lineTo(-15, -15);
        ctx.lineTo(-10, 0);
        ctx.lineTo(-15, 15);
        ctx.closePath();
        ctx.fill();
        
        // Cockpit
        ctx.fillStyle = '#00ffff';
        ctx.beginPath();
        ctx.ellipse(5, 0, 8, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Engine glow
        ctx.fillStyle = '#ff4400';
        ctx.beginPath();
        ctx.arc(-12, 0, 4, 0, Math.PI * 2);
        ctx.fill();
        
        // Shield effect
        if (this.shield) {
            ctx.strokeStyle = `rgba(0, 255, 136, ${0.3 + Math.sin(Date.now() / 100) * 0.2})`;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, 30, 0, Math.PI * 2);
            ctx.stroke();
        }
        
        ctx.restore();
    }

    getBounds() {
        return {
            x: this.x - 15,
            y: this.y - 15,
            width: 30,
            height: 30
        };
    }

    reset(x, y) {
        this.x = x;
        this.y = y;
        this.alive = true;
        this.invincible = false;
        this.invincibleTimer = 0;
        this.weaponLevel = 1;
        this.shootDelay = 15;
        this.shield = false;
        this.spread = false;
    }
}
