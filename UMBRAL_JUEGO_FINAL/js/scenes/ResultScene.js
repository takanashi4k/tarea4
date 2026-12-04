/**
 * ResultScene.js — Pantallas de victoria y derrota.
 *
 * Victoria: mensaje de nivel completado, resumen de recompensas y opciones para continuar
 *           (transición narrativa → siguiente nivel, o desenlace tras el nivel 5) o volver al menú.
 * Derrota:  mensaje de derrota y opciones para reintentar desde el punto de control, reiniciar
 *           el nivel completo o volver al menú. Todo sin recargar la página.
 */
UMBRAL.ResultScene = class ResultScene extends Phaser.Scene {
    constructor() { super('Result'); }
    init(data) { this.data_ = data; }

    create() {
        const d = this.data_, W = UMBRAL.CONFIG.WIDTH, H = UMBRAL.CONFIG.HEIGHT, C = UMBRAL.CONFIG.COLORS, T = UMBRAL.UI.text;
        this.scene.stop('HUD');
        this.add.rectangle(W / 2, H / 2, W, H, d.victory ? 0x021014 : 0x14020a, 0.82);
        this.cameras.main.fadeIn(300, 0, 0, 0);
        UMBRAL.UI.panel(this, W / 2, H / 2, 600, 460, { border: d.victory ? 0x3dff9a : 0xff3355 });

        if (d.victory) {
            const L = UMBRAL.LEVELS[d.level - 1];
            this.add.image(W / 2 - 210, 84, 'flag');
            this.add.text(W / 2, 70, 'SECTOR COMPLETADO', T(32, C.green)).setOrigin(0.5);
            this.add.text(W / 2, 108, L.id + '. ' + L.name, T(18, C.text)).setOrigin(0.5);
            const s = d.summary;
            const rows = [
                ['coin', 'Monedas recogidas', s.coins], ['energy', 'Fragmentos de energía', s.energy],
                ['memory', 'Fragmentos de memoria', s.memory], ['drone0', 'Enemigos neutralizados', s.kills],
                ['xp', 'Experiencia ganada', s.xp + ' XP'], ['up_level', 'Nivel del personaje', s.level],
                ['message', 'Tiempo', Math.floor(s.time / 60) + ':' + String(s.time % 60).padStart(2, '0')]
            ];
            rows.forEach((r, i) => {
                const y = 148 + i * 30;
                this.add.image(W / 2 - 190, y, r[0]).setDisplaySize(24, 24);
                this.add.text(W / 2 - 165, y, r[1], T(16)).setOrigin(0, 0.5);
                this.add.text(W / 2 + 200, y, String(r[2]), T(16, C.yellow)).setOrigin(1, 0.5);
            });
            const last = d.level === 5;
            this.menu = UMBRAL.UI.menu(this, W / 2, 380, [
                { label: last ? 'VER DESENLACE' : 'CONTINUAR', primary: true, onSelect: () => this.continue() },
                { label: 'MENÚ PRINCIPAL', onSelect: () => this.toMenu() }
            ], { width: 320, height: 42, gap: 10 });
        } else {
            this.add.text(W / 2, 82, 'SEÑAL PERDIDA', T(36, C.red)).setOrigin(0.5);
            this.add.text(W / 2, 128, 'Tu salud ha llegado a 0. NEXUS ha interrumpido tu conexión.', T(16, C.text, { wordWrap: { width: 520 }, align: 'center' })).setOrigin(0.5);
            this.add.sprite(W / 2, 222, 'player', 28).setScale(1.6);
            this.menu = UMBRAL.UI.menu(this, W / 2, 300, [
                { label: 'REINTENTAR DESDE PUNTO DE CONTROL', primary: true, onSelect: () => this.retry() },
                { label: d.level === 'lab' ? 'REINICIAR ZONA' : 'REINICIAR NIVEL', onSelect: () => this.restart() },
                { label: 'MENÚ PRINCIPAL', onSelect: () => this.toMenu() }
            ], { width: 520, height: 42, gap: 10 });
        }
    }

    retry() {
        const game = this.scene.get('Game');
        this.scene.stop();
        this.scene.resume('Game');
        this.scene.launch('HUD');
        game.respawnAtCheckpoint();
    }
    restart() {
        const game = this.scene.get('Game');
        this.scene.stop();
        this.scene.resume('Game');
        game.scene.restart({ level: this.data_.level });
    }
    continue() {
        const id = this.data_.level;
        const L = UMBRAL.LEVELS[id - 1];
        this.scene.stop('Game');
        const next = id < 5 ? { scene: 'Game', data: { level: id + 1 } } : { scene: 'Menu' };
        this.scene.start('Story', { seq: L.next, next });
    }
    toMenu() {
        this.scene.stop('Game');
        this.scene.start('Menu');
    }
};
