// Audio System - Web Audio API with synthesized sounds
class AudioSystem {
    constructor() {
        this.ctx = null;
        this.initialized = false;
        this.muted = false;
    }

    init() {
        if (this.initialized) return;
        try {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
            this.initialized = true;
        } catch (e) {
            console.warn('Audio not supported');
        }
    }

    resume() {
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    playTone(freq, duration, type = 'square', volume = 0.1) {
        if (!this.ctx || this.muted) return;
        
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        
        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
        
        gain.gain.setValueAtTime(volume, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
        
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        
        osc.start();
        osc.stop(this.ctx.currentTime + duration);
    }

    playShoot() {
        this.playTone(880, 0.08, 'square', 0.08);
        setTimeout(() => this.playTone(440, 0.05, 'square', 0.05), 30);
    }

    playExplosion() {
        for (let i = 0; i < 5; i++) {
            setTimeout(() => {
                this.playTone(100 + Math.random() * 200, 0.2, 'sawtooth', 0.15);
            }, i * 30);
        }
    }

    playEnemyHit() {
        this.playTone(300, 0.15, 'square', 0.12);
        this.playTone(200, 0.1, 'square', 0.1);
    }

    playPlayerHit() {
        for (let i = 0; i < 8; i++) {
            setTimeout(() => {
                this.playTone(150 + Math.random() * 100, 0.1, 'sawtooth', 0.2);
            }, i * 25);
        }
    }

    playPowerUp() {
        const notes = [523, 659, 784, 1047];
        notes.forEach((n, i) => {
            setTimeout(() => this.playTone(n, 0.15, 'sine', 0.1), i * 80);
        });
    }

    playLevelUp() {
        const notes = [523, 659, 784, 1047, 1319];
        notes.forEach((n, i) => {
            setTimeout(() => this.playTone(n, 0.2, 'square', 0.12), i * 100);
        });
    }

    playGameOver() {
        const notes = [400, 350, 300, 250, 200, 150];
        notes.forEach((n, i) => {
            setTimeout(() => this.playTone(n, 0.3, 'sawtooth', 0.15), i * 200);
        });
    }

    playBackground() {
        if (!this.ctx || this.muted) return;
        
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(55, this.ctx.currentTime);
        
        gain.gain.setValueAtTime(0.03, this.ctx.currentTime);
        
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        
        osc.start();
        
        // Modulate frequency for ambient effect
        const lfo = this.ctx.createOscillator();
        const lfoGain = this.ctx.createGain();
        lfo.frequency.setValueAtTime(0.5, this.ctx.currentTime);
        lfoGain.gain.setValueAtTime(10, this.ctx.currentTime);
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);
        lfo.start();
    }

    toggleMute() {
        this.muted = !this.muted;
        return this.muted;
    }
}
