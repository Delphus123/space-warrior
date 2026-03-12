// Particle System
class Particle {
    constructor(x, y, vx, vy, color, size, life, decay = 0.98) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.color = color;
        this.size = size;
        this.life = life;
        this.maxLife = life;
        this.decay = decay;
        this.alive = true;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vx *= this.decay;
        this.vy *= this.decay;
        this.life--;
        if (this.life <= 0) this.alive = false;
    }

    draw(ctx) {
        const alpha = this.life / this.maxLife;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * alpha, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
    }
}

class ParticleSystem {
    constructor() {
        this.particles = [];
    }

    emit(x, y, count, config) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = config.speed * (0.5 + Math.random() * 0.5);
            const vx = Math.cos(angle) * speed + (config.vx || 0);
            const vy = Math.sin(angle) * speed + (config.vy || 0);
            
            this.particles.push(new Particle(
                x, y, vx, vy,
                config.colors[Math.floor(Math.random() * config.colors.length)],
                config.size * (0.5 + Math.random() * 0.5),
                config.life * (0.5 + Math.random() * 0.5),
                config.decay || 0.98
            ));
        }
    }

    emitExplosion(x, y, color = '#ff6600', count = 30) {
        this.emit(x, y, count, {
            speed: 5,
            size: 4,
            life: 40,
            colors: [color, '#ffaa00', '#ff4400', '#ffff00'],
            decay: 0.96
        });
    }

    emitSpark(x, y, count = 10) {
        this.emit(x, y, count, {
            speed: 3,
            size: 2,
            life: 20,
            colors: ['#00ff88', '#88ffcc', '#ffffff'],
            decay: 0.92
        });
    }

    emitThrust(x, y, direction) {
        this.emit(x, y, 5, {
            speed: 4,
            size: 3,
            life: 15,
            colors: ['#00aaff', '#0088ff', '#ffffff'],
            vx: -direction * 2,
            decay: 0.9
        });
    }

    emitShield(x, y) {
        this.emit(x, y, 20, {
            speed: 2,
            size: 5,
            life: 30,
            colors: ['#00ff88', '#00ffff', '#ffffff'],
            decay: 0.95
        });
    }

    emitEnemyDeath(x, y) {
        this.emit(x, y, 40, {
            speed: 6,
            size: 5,
            life: 50,
            colors: ['#ff0066', '#ff00aa', '#ff6600', '#ffff00'],
            decay: 0.95
        });
    }

    emitPowerUp(x, y) {
        this.emit(x, y, 25, {
            speed: 4,
            size: 4,
            life: 40,
            colors: ['#00ff00', '#88ff00', '#ffff00', '#ffffff'],
            decay: 0.93
        });
    }

    update() {
        this.particles = this.particles.filter(p => {
            p.update();
            return p.alive;
        });
    }

    draw(ctx) {
        this.particles.forEach(p => p.draw(ctx));
    }

    clear() {
        this.particles = [];
    }
}
