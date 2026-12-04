/**
 * BootScene.js — Carga de recursos con barra de progreso, creación de texturas procedurales
 * y de animaciones. Al terminar pasa al menú principal.
 *
 * Recursos:
 *  - assets/sprites: recortes de las láminas de referencia (ver docs/RECURSOS.md).
 *  - assets/backgrounds: fondos de los cinco sectores.
 *  - assets/audio: efectos y música (OGG + MP3; el navegador elige el formato compatible).
 */
UMBRAL.BootScene = class BootScene extends Phaser.Scene {
    constructor() { super('Boot'); }

    preload() {
        const W = UMBRAL.CONFIG.WIDTH, H = UMBRAL.CONFIG.HEIGHT;
        this.add.text(W / 2, H / 2 - 50, 'UMBRAL', UMBRAL.UI.text(48, UMBRAL.CONFIG.COLORS.magenta)).setOrigin(0.5);
        const label = this.add.text(W / 2, H / 2 + 40, 'Cargando… 0 %', UMBRAL.UI.text(18)).setOrigin(0.5);
        this.add.rectangle(W / 2, H / 2 + 10, 404, 18).setStrokeStyle(2, 0x3ff4ff);
        const bar = this.add.rectangle(W / 2 - 200, H / 2 + 10, 0, 12, 0x3ff4ff).setOrigin(0, 0.5);
        this.load.on('progress', v => { bar.width = 400 * v; label.setText('Cargando… ' + Math.round(v * 100) + ' %'); });
        this.load.on('loaderror', f => console.warn('No se pudo cargar', f.key, f.src));

        const sprites = ['coin', 'energy', 'memory', 'xp', 'potion', 'medkit', 'emp_device', 'emp_charge', 'shield',
            'terminal', 'generator', 'switch', 'door', 'keycard', 'datacore', 'key', 'map', 'teleporter', 'trapdoor',
            'fx_emp', 'fx_terminal', 'fx_generator', 'fx_door', 'checkpoint', 'flag', 'alert', 'message',
            'up_level', 'up_health', 'up_damage', 'up_speed',
            'drone0', 'drone1', 'drone2', 'camera0', 'camera1', 'turret0', 'turret1', 'guard0', 'guard1', 'guard2',
            'adrone0', 'adrone1', 'adrone2', 'spider0', 'spider1', 'spider2',
            'spikes', 'platform', 'barrier', 'saw', 'crusher', 'trap', 'steam', 'fire', 'boss'];
        sprites.forEach(k => this.load.image(k, 'assets/sprites/' + k + '.png'));
        this.load.spritesheet('player', 'assets/sprites/player.png', { frameWidth: 96, frameHeight: 80 });
        for (let i = 1; i <= 5; i++) this.load.image('bg' + i, 'assets/backgrounds/bg' + i + '.png');
        this.load.image('portrait', 'assets/ui/portrait.png');
        this.load.image('logo', 'assets/ui/logo.png');

        const sfx = ['k_big_kill', 'k_boss', 'k_coin', 'k_confirm', 'k_dash', 'k_gem', 'k_hit', 'k_hurt', 'k_impact',
            'k_kill', 'k_land', 'k_level_up', 'k_revive', 'k_ui', 'orig_jump', 'orig_death',
            's_alarm', 's_emp', 's_door', 's_generator', 's_laser', 's_victory', 's_defeat'];
        // Con HTML5 Audio cada sonido necesita varias instancias para poder solaparse.
        sfx.forEach(k => this.load.audio(k, ['assets/audio/sfx/' + k + '.ogg', 'assets/audio/sfx/' + k + '.mp3'], { instances: 4 }));
        this.load.audio('m_ambient', ['assets/audio/music/s_ambient.ogg', 'assets/audio/music/s_ambient.mp3']);
        this.load.audio('m_track', ['assets/audio/music/orig_track.ogg', 'assets/audio/music/orig_track.mp3']);
        this.load.audio('m_boss', ['assets/audio/music/battle_theme_a.ogg', 'assets/audio/music/battle_theme_a.mp3']);
    }

    create() {
        UMBRAL.Textures.createAll(this);
        this.createAnimations();
        UMBRAL.Audio.init(this.game);
        // Si el navegador ya permite el audio, se entra directamente al menú con música.
        if (!this.sound.locked) { this.scene.start('Menu'); return; }
        this.showPressStart();
    }

    /**
     * Los navegadores bloquean el sonido hasta que el usuario interactúa con la página.
     * Esta pantalla pide un clic o una tecla; en ese mismo gesto se desbloquea el audio y
     * el menú arranca ya con la música sonando a volumen moderado.
     */
    showPressStart() {
        const W = UMBRAL.CONFIG.WIDTH, H = UMBRAL.CONFIG.HEIGHT, C = UMBRAL.CONFIG.COLORS;
        this.children.removeAll(true);
        UMBRAL.UI.cityBackground(this, 'bg2');
        this.add.image(W / 2, 150, 'logo').setScale(1.6);
        this.add.text(W / 2, 222, 'ESCAPE DE LA ÚLTIMA SEÑAL', UMBRAL.UI.text(24, C.text)).setOrigin(0.5);
        const t = this.add.text(W / 2, 360, 'Haz clic o pulsa cualquier tecla para comenzar', UMBRAL.UI.text(24, C.cyan))
            .setOrigin(0.5).setBackgroundColor('#0a0d24').setPadding(18, 10, 18, 10);
        this.tweens.add({ targets: t, alpha: 0.45, duration: 650, yoyo: true, repeat: -1 });
        this.add.text(W / 2, 420, '(el navegador necesita este paso para activar el sonido)', UMBRAL.UI.text(15, C.dim)).setOrigin(0.5);
        let started = false;
        const go = () => {
            if (started) return;
            started = true;
            this.scene.start('Menu');
        };
        const begin = () => {
            if (this.sound.locked) {
                this.sound.once('unlocked', go);
                if (this.sound.unlock) this.sound.unlock();
                this.time.delayedCall(700, go); // por si el navegador tarda en confirmar el desbloqueo
            } else go();
        };
        this.input.once('pointerdown', begin);
        this.input.keyboard.once('keydown', begin);
    }

    /** Animaciones de la protagonista (índices del spritesheet generado desde la lámina). */
    createAnimations() {
        const a = (key, frames, rate, repeat) => this.anims.create({
            key, frames: this.anims.generateFrameNumbers('player', { frames }), frameRate: rate, repeat
        });
        a('p_idle', [0, 1], 3, -1);
        a('p_run', [4, 5, 6, 7, 8], 12, -1);
        a('p_jump', [9, 10, 11], 10, 0);
        a('p_fall', [12, 13], 8, -1);
        a('p_land', [15, 16, 17], 18, 0);
        a('p_attack', [19, 20, 21, 22], 18, 0);
        a('p_hurt', [23, 24], 10, 0);
        a('p_death', [26, 27, 28], 5, 0);
        a('p_emp', [29, 30], 8, 0);
        a('p_interact', [31], 1, 0);
        a('p_heal', [32], 1, 0);
    }
};
