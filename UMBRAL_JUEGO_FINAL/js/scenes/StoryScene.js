/**
 * StoryScene.js — Presenta una secuencia narrativa página a página.
 *
 * - Efecto de máquina de escribir; ENTER / ESPACIO / clic completa el texto o avanza.
 * - ESC o el botón "Saltar" terminan la secuencia en cualquier momento.
 * - Al terminar (o saltar) la secuencia queda registrada en el Archivo del menú, desde donde
 *   puede volver a consultarse.
 * Recibe { seq: id de UMBRAL.STORY, next: { scene, data } } con la escena a la que continuar.
 */
UMBRAL.StoryScene = class StoryScene extends Phaser.Scene {
    constructor() { super('Story'); }

    init(data) {
        this.seqId = data.seq;
        this.seq = UMBRAL.STORY[data.seq];
        this.next = data.next || { scene: 'Menu' };
        this.page = 0;
        // La escena se reutiliza entre secuencias: hay que reiniciar su estado. Antes `done`
        // quedaba en true tras la primera secuencia y ninguna tecla permitía avanzar.
        this.done = false;
        this.typer = null;
    }

    create() {
        const W = UMBRAL.CONFIG.WIDTH, H = UMBRAL.CONFIG.HEIGHT, C = UMBRAL.CONFIG.COLORS;
        this.cameras.main.fadeIn(400, 0, 0, 0);
        UMBRAL.Audio.playMusic(this.seqId === 'ending' ? 'm_track' : 'm_ambient');
        this.bg = this.add.image(W / 2, H / 2, 'bg1');
        this.add.rectangle(W / 2, H / 2, W, H, 0x05061a, 0.45);
        this.add.text(W / 2, 24, this.seq.title.toUpperCase(), UMBRAL.UI.text(16, C.magenta)).setOrigin(0.5);

        UMBRAL.UI.panel(this, W / 2, H - 120, 900, 190, { alpha: 0.93 });
        this.portrait = this.add.image(110, H - 128, 'portrait').setScale(0.38);
        // El borde superior del recuadro está en y=H-215: la etiqueta del narrador queda 30 px por
        // debajo (antes casi tocaba el borde) y el texto empieza justo debajo de la etiqueta.
        this.who = this.add.text(70, H - 185, '', UMBRAL.UI.text(18, C.cyan)).setOrigin(0, 0.5);
        this.body = this.add.text(70, H - 164, '', UMBRAL.UI.text(20, C.text, { wordWrap: { width: 820 }, lineSpacing: 8 }));
        this.counter = this.add.text(W - 40, H - 40, '', UMBRAL.UI.text(13, C.dim)).setOrigin(1, 0.5);
        this.add.text(70, H - 40, 'ENTER / ESPACIO / clic: continuar   ·   ESC: saltar', UMBRAL.UI.text(13, C.dim)).setOrigin(0, 0.5);
        UMBRAL.UI.smallButton(this, W - 70, 24, 'SALTAR >>', () => this.finish());

        // Se registra como vista nada más mostrarse, aunque el jugador la salte.
        UMBRAL.Save.markStorySeen(this.seqId);
        this.events.once('shutdown', () => { this.input.keyboard.removeAllListeners(); this.input.removeAllListeners(); });
        this.input.keyboard.on('keydown-ENTER', () => this.advance());
        this.input.keyboard.on('keydown-SPACE', () => this.advance());
        this.input.keyboard.on('keydown-ESC', () => this.finish());
        this.input.on('pointerdown', (p, objs) => { if (!objs.length) this.advance(); });
        this.showPage();
    }

    showPage() {
        const pg = this.seq.pages[this.page];
        const W = UMBRAL.CONFIG.WIDTH, H = UMBRAL.CONFIG.HEIGHT;
        this.bg.setTexture(pg.bg || 'bg1');
        this.bg.setScale(Math.max(W / this.bg.width, H / this.bg.height));
        this.portrait.setVisible(!!pg.portrait);
        const x = pg.portrait ? 200 : 70;
        this.who.setX(x).setText(pg.who);
        this.who.setColor(pg.who === 'NEXUS' ? UMBRAL.CONFIG.COLORS.red : (pg.who === 'SEÑAL' ? UMBRAL.CONFIG.COLORS.green : UMBRAL.CONFIG.COLORS.cyan));
        this.body.setX(x).setWordWrapWidth(pg.portrait ? 690 : 820);
        this.counter.setText((this.page + 1) + ' / ' + this.seq.pages.length);
        this.full = pg.text;
        this.shown = 0;
        this.body.setText('');
        if (this.typer) this.typer.remove();
        const ev = this.time.addEvent({ delay: 22, loop: true, callback: () => {
            this.shown += 1;
            this.body.setText(this.full.slice(0, this.shown));
            if (this.shown >= this.full.length) { ev.remove(); if (this.typer === ev) this.typer = null; }
        } });
        this.typer = ev;
    }

    advance() {
        if (this.done) return;
        if (this.typer) { this.typer.remove(); this.typer = null; this.body.setText(this.full); return; }
        UMBRAL.Audio.play('ui', { volume: 0.5 });
        this.page++;
        if (this.page >= this.seq.pages.length) this.finish();
        else this.showPage();
    }

    finish() {
        if (this.done) return;
        this.done = true;
        UMBRAL.Save.markStorySeen(this.seqId);
        UMBRAL.UI.fadeTo(this, this.next.scene, this.next.data);
    }
};
