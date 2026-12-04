/**
 * Hazards.js — Obstáculos y amenazas del entorno.
 *
 * Cada amenaza expone:
 *   update(time, delta)  → anima y actualiza su ciclo
 *   hitRect()            → rectángulo dañino actual (o null si está inactiva)
 *   damage               → daño que causa al tocarla
 *   onHit(player)        → efecto extra opcional (empuje del vapor, por ejemplo)
 *   empDisable(ms)       → (opcional) el EMP la apaga temporalmente
 * GameScene comprueba cada fotograma si el cuerpo de la jugadora se superpone con hitRect().
 *
 * Los ciclos tienen un desfase según la posición para que no todas las trampas se activen a la vez
 * y el jugador pueda observar patrones.
 */
UMBRAL.Hazards = {};
const HZ = UMBRAL.Hazards;

/* Pinchos fijos */
HZ.Spikes = class {
    constructor(scene, x, y) {
        this.sprite = scene.add.image(x, y, 'spikes').setOrigin(0.5, 1).setDepth(8);
        this.sprite.setDisplaySize(32, 16);
        this.rect = new Phaser.Geom.Rectangle(x - 14, y - 12, 28, 12);
        this.damage = 15;
    }
    update() { }
    hitRect() { return this.rect; }
};

/* Rayo vertical cíclico: láser de seguridad (rojo) o campo eléctrico (azul). */
HZ.Beam = class {
    constructor(scene, x, yTop, yBottom, kind) {
        this.scene = scene;
        this.kind = kind;
        this.x = x;
        const h = yBottom - yTop;
        const electric = kind === 'efield';
        this.damage = electric ? 25 : 20;
        this.onMs = electric ? 1700 : 1500;
        this.offMs = electric ? 1300 : 1400;
        this.phase = (x * 7) % (this.onMs + this.offMs);
        this.disabledUntil = 0;
        this.width = electric ? 22 : 12;
        // Emisores arriba y abajo
        const col = electric ? 0x1f7bff : 0xff2244;
        this.emitTop = scene.add.rectangle(x, yTop + 5, 26, 10, 0x2a2f55).setStrokeStyle(2, col).setDepth(9);
        this.emitBot = scene.add.rectangle(x, yBottom - 4, 26, 8, 0x2a2f55).setStrokeStyle(2, col).setDepth(9);
        this.beam = scene.add.tileSprite(x, yTop + 10, 16, h - 14, electric ? 'beam_blue' : 'beam_red').setOrigin(0.5, 0).setDepth(9);
        this.beam.setDisplaySize(this.width + 4, h - 14);
        this.rect = new Phaser.Geom.Rectangle(x - this.width / 2, yTop + 10, this.width, h - 14);
        this.active = true;
    }
    update(time) {
        const cycle = (time + this.phase) % (this.onMs + this.offMs);
        const disabled = time < this.disabledUntil;
        this.active = !disabled && cycle < this.onMs;
        const warning = !disabled && !this.active && cycle > this.onMs + this.offMs - 350;
        if (this.active) {
            this.beam.setVisible(true).setAlpha(this.kind === 'efield' ? 0.6 + Math.random() * 0.4 : 1);
            this.beam.tilePositionY -= 4;
            this.beam.scaleX = (this.width + 4) / 16 * (this.kind === 'efield' ? 0.8 + Math.random() * 0.5 : 1);
        } else if (warning) {
            // Aviso parpadeante justo antes de encenderse.
            this.beam.setVisible(Math.floor(time / 60) % 2 === 0).setAlpha(0.25);
        } else {
            this.beam.setVisible(false);
        }
        this.emitTop.setFillStyle(disabled ? 0x111122 : 0x2a2f55);
    }
    hitRect() { return this.active ? this.rect : null; }
    empDisable(ms) {
        this.disabledUntil = this.scene.now + ms;
        this.scene.fx.spark(this.x, this.rect.centerY, 0x6fe6ff);
    }
};

/* Barrera de energía: muro sólido que solo se apaga con su interruptor/generador. */
HZ.Barrier = class {
    constructor(scene, x, yTop, yBottom) {
        this.scene = scene;
        const h = yBottom - yTop;
        this.view = scene.add.tileSprite(x, yTop + h / 2, 16, h, 'beam_purple').setDepth(9);
        this.view.setDisplaySize(26, h);
        this.frame = scene.add.image(x, yTop + h / 2, 'barrier').setDepth(8).setAlpha(0.55);
        this.frame.setDisplaySize(40, h);
        this.body = scene.add.zone(x, yTop + h / 2, 26, h);
        scene.physics.add.existing(this.body, true);
        this.open = false;
        this.damage = 0;
        this.lastZap = 0;
    }
    update(time) { if (!this.open) { this.view.tilePositionY += 2; this.view.setAlpha(0.75 + Math.sin(time / 90) * 0.2); } }
    hitRect() { return null; }
    /** Choque contra la barrera: chispa, sonido y pista (con límite de frecuencia). */
    zap(player) {
        const t = this.scene.now;
        if (t - this.lastZap < 1500) return;
        this.lastZap = t;
        this.scene.fx.spark(this.body.x, player.y - 30, 0xe08bff);
        UMBRAL.Audio.play('impact', { volume: 0.4 });
        this.scene.floatText(player.x, player.y - 80, 'Barrera activa: busca su interruptor', UMBRAL.CONFIG.COLORS.magenta);
    }
    deactivate() {
        if (this.open) return;
        this.open = true;
        this.body.body.enable = false;
        UMBRAL.Audio.play('door');
        this.scene.tweens.add({ targets: [this.view, this.frame], alpha: 0, scaleY: 0.05, duration: 700 });
    }
};

/* Zona tóxica: daña mientras se pisa. */
HZ.Toxic = class {
    constructor(scene, x, y) {
        this.sprite = scene.add.tileSprite(x, y, 32, 18, 'acid').setOrigin(0.5, 1).setDepth(8);
        this.rect = new Phaser.Geom.Rectangle(x - 15, y - 12, 30, 12);
        this.damage = 10;
        this.t = Math.random() * 100;
    }
    update(time) { this.sprite.tilePositionX = Math.sin(time / 400 + this.t) * 6; }
    hitRect() { return this.rect; }
};

/* Sierra giratoria con vaivén horizontal. */
HZ.Saw = class {
    constructor(scene, x, y, range) {
        this.sprite = scene.add.image(x, y - 20, 'saw').setDepth(9);
        this.x0 = x; this.range = (range === undefined ? 2 : range) * 32;
        this.rect = new Phaser.Geom.Rectangle(0, 0, 30, 30);
        this.damage = 25;
    }
    update(time) {
        this.sprite.x = this.x0 + Math.sin(time / 650) * this.range;
        this.sprite.rotation += 0.25;
        this.rect.setTo(this.sprite.x - 15, this.sprite.y - 15, 30, 30);
    }
    hitRect() { return this.rect; }
};

/* Trituradora: cae desde el techo con un ciclo de espera → golpe → pausa → subida. */
HZ.Crusher = class {
    constructor(scene, x, yTop, yFloor) {
        this.scene = scene;
        this.top = yTop; this.floor = yFloor;
        this.head = scene.add.image(x, yTop, 'crusher').setOrigin(0.5, 0).setDepth(9);
        this.head.setFlipY(true);
        this.rod = scene.add.tileSprite(x, yTop - 32, 12, 8, 'rod').setOrigin(0.5, 0).setDepth(8);
        this.y = yTop;
        this.state = 'wait';
        this.until = (x * 3) % 1800;
        this.damage = 40;
        this.rect = new Phaser.Geom.Rectangle(0, 0, 0, 0);
    }
    update(time, delta) {
        const dt = delta / 1000;
        const maxY = this.floor - this.head.height;
        if (this.state === 'wait' && time > this.until) { this.state = 'warn'; this.until = time + 400; }
        else if (this.state === 'warn') {
            this.head.x += Math.random() * 2 - 1; // temblor de aviso
            if (time > this.until) this.state = 'slam';
        } else if (this.state === 'slam') {
            this.y += 620 * dt;
            if (this.y >= maxY) {
                this.y = maxY; this.state = 'hold'; this.until = time + 450;
                UMBRAL.Audio.play('impact', { volume: 0.5 });
                this.scene.fx.dust(this.head.x, this.floor, 10);
                if (Math.abs(this.scene.player.x - this.head.x) < 300) this.scene.cameras.main.shake(100, 0.004);
            }
        } else if (this.state === 'hold' && time > this.until) this.state = 'rise';
        else if (this.state === 'rise') {
            this.y -= 110 * dt;
            if (this.y <= this.top) { this.y = this.top; this.state = 'wait'; this.until = time + 1400; }
        }
        this.head.y = this.y;
        this.rod.y = this.top - 32;
        this.rod.height = Math.max(8, this.y - this.top + 40);
        this.rect.setTo(this.head.x - this.head.width / 2 + 4, this.y + 6, this.head.width - 8, this.head.height - 6);
    }
    hitRect() { return (this.state === 'slam' || this.state === 'hold') ? this.rect : null; }
};

/* Trampa de caída: pinchos del techo que se desprenden al pasar por debajo. */
HZ.FallTrap = class {
    constructor(scene, x, yTop, yFloor) {
        this.scene = scene;
        this.x = x; this.top = yTop; this.floor = yFloor;
        this.sprite = scene.add.image(x, yTop, 'trap').setOrigin(0.5, 0).setDepth(9);
        this.state = 'idle';
        this.vy = 0; this.until = 0;
        this.damage = 25;
        this.rect = new Phaser.Geom.Rectangle(0, 0, 0, 0);
    }
    update(time, delta) {
        const p = this.scene.player;
        if (this.state === 'idle' && !p.dead && Math.abs(p.x - this.x) < 40 && p.y > this.top) {
            this.state = 'shake'; this.until = time + 380;
            UMBRAL.Audio.play('impact', { volume: 0.3, detune: 800 });
        } else if (this.state === 'shake') {
            this.sprite.x = this.x + (Math.random() * 4 - 2);
            if (time > this.until) { this.state = 'fall'; this.vy = 0; this.sprite.x = this.x; }
        } else if (this.state === 'fall') {
            this.vy += 1400 * delta / 1000;
            this.sprite.y += this.vy * delta / 1000;
            if (this.sprite.y + this.sprite.height >= this.floor) {
                this.sprite.y = this.floor - this.sprite.height;
                this.state = 'down'; this.until = time + 1200;
                this.scene.fx.dust(this.x, this.floor, 8);
                UMBRAL.Audio.play('impact', { volume: 0.5 });
            }
        } else if (this.state === 'down' && time > this.until) {
            // Se recompone en el techo para volver a estar armada.
            this.state = 'reset';
            this.scene.tweens.add({ targets: this.sprite, alpha: 0, duration: 300, onComplete: () => {
                this.sprite.y = this.top; this.sprite.alpha = 1; this.state = 'idle';
            } });
        }
        this.rect.setTo(this.sprite.x - 16, this.sprite.y + 6, 32, this.sprite.height - 6);
    }
    hitRect() { return this.state === 'fall' ? this.rect : null; }
};

/* Respiradero de vapor: chorro cíclico que daña y empuja hacia arriba. */
HZ.Steam = class {
    constructor(scene, x, y) {
        this.scene = scene;
        this.x = x; this.y = y;
        this.base = scene.add.image(x, y, 'steam').setOrigin(0.5, 1).setDepth(9);
        this.base.setCrop(0, this.base.height * 0.55, this.base.width, this.base.height * 0.45);
        this.emitter = scene.add.particles(0, 0, 'dot', {
            x: x, y: y - 14, speedY: { min: -260, max: -180 }, speedX: { min: -20, max: 20 },
            lifespan: 520, scale: { start: 1.6, end: 4 }, alpha: { start: 0.7, end: 0 },
            tint: 0xc9c2ff, frequency: 25, emitting: false
        }).setDepth(10);
        this.cycle = 2800; this.on = 1100; this.phase = (x * 5) % this.cycle;
        this.damage = 8;
        this.rect = new Phaser.Geom.Rectangle(x - 14, y - 110, 28, 100);
        this.active = false;
    }
    update(time) {
        const c = (time + this.phase) % this.cycle;
        const was = this.active;
        this.active = c < this.on;
        if (this.active !== was) {
            if (this.active) this.emitter.start(); else this.emitter.stop();
        }
    }
    hitRect() { return this.active ? this.rect : null; }
    onHit(player) { player.body.setVelocityY(-380); }
};

/* Fuego cíclico en el suelo. */
HZ.Fire = class {
    constructor(scene, x, y) {
        this.sprite = scene.add.image(x, y, 'fire').setOrigin(0.5, 1).setDepth(9);
        this.cycle = 2600; this.on = 1300; this.phase = (x * 11) % this.cycle;
        this.damage = 15;
        this.rect = new Phaser.Geom.Rectangle(x - 12, y - 40, 24, 30);
        this.active = true;
    }
    update(time) {
        const c = (time + this.phase) % this.cycle;
        this.active = c < this.on;
        // Apagado: llama pequeña y tenue; justo antes de encenderse, crece (aviso visual).
        const warn = !this.active && c > this.cycle - 300;
        this.sprite.setScale(1, this.active ? 1 + Math.sin(time / 60) * 0.06 : 0.8);
        this.sprite.setAlpha(this.active ? 1 : 0.5);
        if (this.active) this.sprite.clearTint(); else this.sprite.setTint(warn ? 0xffaa66 : 0x55557a);
    }
    hitRect() { return this.active ? this.rect : null; }
};
