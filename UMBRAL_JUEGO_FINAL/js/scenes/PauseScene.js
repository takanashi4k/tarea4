/**
 * PauseScene.js — Menú de pausa sobre el juego (GameScene queda detenida mientras está abierto).
 * Opciones: continuar, reiniciar nivel, opciones, laboratorio de pruebas y volver al menú.
 */
UMBRAL.PauseScene = class PauseScene extends Phaser.Scene {
    constructor() { super('Pause'); }
    init(data) { this.levelId = data.level; }

    create() {
        const W = UMBRAL.CONFIG.WIDTH, H = UMBRAL.CONFIG.HEIGHT, C = UMBRAL.CONFIG.COLORS;
        // Un clic fuera del recuadro continúa la partida.
        const shade = this.add.rectangle(W / 2, H / 2, W, H, 0x02030c, 0.75).setInteractive();
        shade.on('pointerdown', p => { if (Math.abs(p.x - W / 2) > 210 || Math.abs(p.y - H / 2) > 210) this.resume(); });
        UMBRAL.UI.panel(this, W / 2, H / 2, 420, 420);
        this.add.text(W / 2, 92, 'PAUSA', UMBRAL.UI.text(32, C.cyan)).setOrigin(0.5);
        const isLab = this.levelId === 'lab';
        const items = [
            { label: 'CONTINUAR', primary: true, onSelect: () => this.resume() },
            { label: isLab ? 'REINICIAR ZONA' : 'REINICIAR NIVEL', onSelect: () => this.restart(this.levelId) },
            { label: 'OPCIONES', onSelect: () => { this.scene.stop(); this.scene.launch('Options', { from: 'Pause', level: this.levelId }); } },
            isLab ? { label: 'CONTROLES: ver Opciones', disabled: true, onSelect: () => { } }
                  : { label: 'LABORATORIO DE PRUEBAS', onSelect: () => this.restart('lab') },
            { label: 'MENÚ PRINCIPAL', onSelect: () => this.toMenu() }
        ];
        this.menu = UMBRAL.UI.menu(this, W / 2, 160, items, { width: 340, height: 46, gap: 12 });
        this.add.text(W / 2, H - 70, isLab ? 'El progreso de la historia no se ve afectado' : 'ESC o clic fuera del recuadro: continuar', UMBRAL.UI.text(13, C.dim)).setOrigin(0.5);
        this.input.keyboard.once('keydown-ESC', () => this.resume());
        this.input.keyboard.once('keydown-P', () => this.resume());
    }

    resume() {
        this.scene.stop();
        this.scene.resume('Game');
    }
    restart(level) {
        this.scene.stop();
        const game = this.scene.get('Game');
        this.scene.resume('Game');
        game.scene.restart({ level });
    }
    toMenu() {
        this.scene.stop('HUD');
        this.scene.stop('Game');
        this.scene.start('Menu');
    }
};
