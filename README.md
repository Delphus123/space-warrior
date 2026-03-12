# Cosmic Defender 🚀

A full-featured browser-based space shooter game with particle systems, enemy AI, collision detection, and audio.

## Features

- **Particle Systems**: Explosions, thrust trails, sparks, shield effects
- **Enemy AI**: Multiple enemy types (scout, fighter, tank, boss) with unique behaviors
- **Collision Detection**: Rectangle and circle-based collision systems
- **Audio**: Web Audio API with synthesized 8-bit sounds
- **Power-ups**: Shield, spread shot, weapon upgrade, extra life
- **Progressive Difficulty**: Waves increase in difficulty, bosses every 10 levels
- **High Score**: Persistent high score via localStorage

## Controls

| Key | Action |
|-----|--------|
| W / ↑ | Move Up |
| S / ↓ | Move Down |
| A / ← | Move Left |
| D / → | Move Right |
| Space | Fire |
| P | Pause |

## Enemy Types

- **Scout** (pink): Fast, zigzag movement, 1 HP
- **Fighter** (orange): Medium speed, shoots back, 2 HP
- **Tank** (red): Slow, high HP, 5 HP
- **Boss** (purple): Appears every 10 waves, multiple phases

## Power-ups

- **S** (green): Shield - 10 seconds invincibility
- **W** (yellow): Spread Shot - 3 bullets at once
- **P** (magenta): Power Up - Upgrade weapon level
- **+** (red): Extra Life

## How to Play

Open `index.html` in a modern web browser.

## Tech Stack

- Vanilla JavaScript (ES6+)
- HTML5 Canvas
- Web Audio API
- CSS3 Animations

## Files

```
cosmic-defender/
├── index.html       # Main HTML
├── css/
│   └── style.css   # Styling
├── js/
│   ├── main.js     # Entry point
│   ├── game.js    # Game engine
│   ├── player.js  # Player system
│   ├── enemy.js   # Enemy AI
│   ├── particle.js # Particle system
│   ├── collision.js # Collision detection
│   └── audio.js   # Sound system
└── README.md
```

## License

MIT
