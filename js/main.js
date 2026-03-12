// Main Entry Point
document.addEventListener('DOMContentLoaded', () => {
    // Create canvas
    const canvas = document.getElementById('gameCanvas');
    canvas.width = 800;
    canvas.height = 600;
    
    // Initialize game
    const game = new Game(canvas);
    
    // Start button
    document.getElementById('start-btn').addEventListener('click', () => {
        document.getElementById('start-screen').classList.add('hidden');
        game.start();
    });
    
    // Restart button
    document.getElementById('restart-btn').addEventListener('click', () => {
        document.getElementById('gameover-screen').classList.add('hidden');
        game.start();
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', e => {
        if (e.code === 'Enter') {
            if (!document.getElementById('start-screen').classList.contains('hidden')) {
                document.getElementById('start-screen').classList.add('hidden');
                game.start();
            } else if (!document.getElementById('gameover-screen').classList.contains('hidden')) {
                document.getElementById('gameover-screen').classList.add('hidden');
                game.start();
            }
        }
    });
    
    console.log('Cosmic Defender initialized!');
});
