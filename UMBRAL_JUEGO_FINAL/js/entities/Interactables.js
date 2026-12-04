/**
 * Interactables.js — Objetos recolectables, mecanismos y elementos con los que se interactúa.
 *
 * Recolectables (Pickup): se recogen al tocarlos; cada tipo tiene su efecto (ver PICKUPS).
 * Interactuables: exponen `canInteract(player)`, `prompt()` e `interact(player)`. GameScene
 * elige el más cercano a la jugadora, muestra su indicación en el HUD y lo activa con la tecla E.
 * Mecanismos sólidos (plataformas móviles, ascensor, puertas trampa, puertas con cerradura)
 * tienen cuerpo físico y GameScene les añade colisión con la jugadora y los enemigos.
 */
UMBRAL.PICKUPS = {
    o: { key: 'coin', name: 'Moneda', color: '#ffe14d' },
    e: { key: 'energy', name: 'Fragmento de energía', color: '#3ff4ff' },
    y: { key: 'memory', name: 'Fragmento de memoria', color: '#c48bff' },
    x: { key: 'xp', name: 'Experiencia', color: '#ffe14d' },
    h: { key: 'potion', name: 'Poción de salud', color: '#ff6b7a' },
    '+': { key: 'medkit', name: 'Botiquín', color: '#3dff9a' },
    z: { key: 'emp_charge', name: 'Carga EMP', color: '#3ff4ff' },
    u: { key: 'shield', name: 'Escudo temporal', color: '#3ff4ff' },
    k: { key: 'keycard', name: 'Tarjeta de acceso', color: '#ffe14d' },
    q: { key: 'key', name: 'Llave de acceso', color: '#ffe14d' },
    j: { key: 'datacore', name: 'Núcleo de datos', color: '#3ff4ff' },
    p: { key: 'map', name: 'Mapa del sector', color: '#3ff4ff' }
};

UMBRAL.Pickup = class Pickup extends Phaser.GameObjects.Image {
    constructor(scene, x, y, code) {
        const def = UMBRAL.PICKUPS[code];
        super(scene, x, y, def.key);
        this.code = code;
        this.def = def;
        scene.add.existing(this);
        this.setDepth(12);
        this.collected = false;
        // Flotación suave para que se identifiquen como objetos recogibles.
        scene.tweens.add({ targets: this, y: y - 5, duration: 700 + Math.random() * 300, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
        if (code === 'y' || code === 'j' || code === 'k' || code === 'q') {
            this.halo = scene.add.image(x, y, 'glow').setDepth(11).setAlpha(0.5).setScale(1.4);
            scene.tweens.add({ targets: this.halo, alpha: 0.15, duration: 600, yoyo: true, repeat: -1 });
        }
        this.rect = new Phaser.Geom.Rectangle(x - 13, y - 15, 26, 30);
    }
    collect() {
        this.collected = true;
        if (this.halo) this.halo.destroy();
        this.scene.tweens.killTweensOf(this);
        this.scene.tweens.add({ targets: this, y: this.y - 26, alpha: 0, scale: 1.6, duration: 280, onComplete: () => this.destroy() });
    }
};

/* Base para objetos con los que se interactúa pulsando E. */
UMBRAL.Interactable = class Interactable {
    constructor(scene, x, y) { this.scene = scene; this.x = x; this.y = y; this.range = 40; }
    canInteract(player) { return Math.abs(player.x - this.x) < this.range && Math.abs(player.y - this.y) < 50; }
    prompt() { return 'Interactuar'; }
    interact() { }
};

/* Terminal: muestra un mensaje; algunas son objetivo del nivel o completan la historia. */
UMBRAL.Terminal = class Terminal extends UMBRAL.Interactable {
    constructor(scene, x, y, data) {
        super(scene, x, y);
        this.data = data || { title: 'TERMINAL', text: '...' };
        this.sprite = scene.add.image(x, y, 'terminal').setOrigin(0.5, 1).setDepth(7);
        this.screen = scene.add.image(x + 2, y - 30, 'fx_terminal').setDepth(8).setAlpha(0).setScale(0.8);
        this.used = false;
        if (this.data.objective) {
            this.marker = scene.add.image(x, y - 66, 'message').setDepth(8);
            scene.tweens.add({ targets: this.marker, y: y - 72, duration: 500, yoyo: true, repeat: -1 });
        }
    }
    locked() { return this.data.requiresBoss && !this.scene.state.bossDefeated; }
    prompt() { return this.locked() ? 'Terminal bloqueada: destruye el núcleo' : (this.data.objective ? 'Activar terminal' : 'Leer terminal'); }
    interact() {
        if (this.locked()) {
            UMBRAL.Audio.play('impact', { volume: 0.5 });
            return;
        }
        if (!this.used) {
            this.used = true;
            this.scene.gainXp(UMBRAL.CONFIG.XP.terminal, this.x, this.y - 60);
            this.sprite.setTint(0x9ffcff);
            if (this.marker) this.marker.destroy();
        }
        UMBRAL.Audio.play('confirm');
        this.screen.setAlpha(1);
        this.scene.tweens.add({ targets: this.screen, alpha: 0, scale: 1.3, duration: 700, onComplete: () => this.screen.setScale(0.8) });
        this.scene.openDialog(this.data.title, this.data.text, () => {
            if (this.data.objective) this.scene.onObjectiveTerminal(this.data);
        });
    }
};

/* Generador: al activarlo se ilumina y cuenta para el objetivo del nivel. */
UMBRAL.Generator = class Generator extends UMBRAL.Interactable {
    constructor(scene, x, y) {
        super(scene, x, y);
        this.sprite = scene.add.image(x, y, 'generator').setOrigin(0.5, 1).setDepth(7).setTint(0x5a5a70);
        this.light = scene.add.image(x, y - 26, 'fx_generator').setDepth(8).setAlpha(0);
        this.active = false;
    }
    canInteract(p) { return !this.active && super.canInteract(p); }
    prompt() { return 'Activar generador'; }
    interact() {
        this.active = true;
        this.sprite.clearTint();
        UMBRAL.Audio.play('generator');
        this.scene.cameras.main.flash(200, 255, 220, 120);
        this.light.setAlpha(1);
        this.scene.tweens.add({ targets: this.light, alpha: 0.4, scale: 1.2, duration: 500, yoyo: true, repeat: -1 });
        this.scene.fx.spark(this.x, this.y - 30, 0xffe14d, 24);
        this.scene.onGeneratorActivated(this);
    }
};

/* Interruptor: desactiva la barrera enlazada (mismo orden de aparición). */
UMBRAL.Switch = class Switch extends UMBRAL.Interactable {
    constructor(scene, x, y) {
        super(scene, x, y);
        this.sprite = scene.add.image(x, y, 'switch').setOrigin(0.5, 1).setDepth(7).setTint(0xff6677);
        this.on = false;
        this.target = null;
    }
    canInteract(p) { return !this.on && super.canInteract(p); }
    prompt() { return 'Accionar interruptor'; }
    interact() {
        this.on = true;
        this.sprite.clearTint();
        UMBRAL.Audio.play('confirm');
        this.scene.fx.spark(this.x, this.y - 20, 0x3dff9a, 14);
        this.scene.tweens.add({ targets: this.sprite, scaleX: 1.15, scaleY: 0.9, duration: 90, yoyo: true });
        if (this.target) {
            const r = this.target.view.getBounds();
            this.target.deactivate();
            this.scene.toast('Barrera desactivada', UMBRAL.CONFIG.COLORS.green);
            this.scene.tutorialEvent('switch', r);
        }
    }
};

/* Puerta de salida: bloqueada hasta cumplir el objetivo del nivel. */
UMBRAL.ExitDoor = class ExitDoor extends UMBRAL.Interactable {
    constructor(scene, x, y, alwaysOpen) {
        super(scene, x, y);
        this.range = 34;
        this.sprite = scene.add.image(x, y, 'door').setOrigin(0.5, 1).setDepth(6);
        this.portal = scene.add.image(x, y - 30, 'fx_door').setDepth(6).setAlpha(0);
        this.label = scene.add.text(x, y - 80, 'BLOQUEADA', UMBRAL.UI.text(13, UMBRAL.CONFIG.COLORS.red)).setOrigin(0.5).setDepth(6);
        this.open = false;
        this.sprite.setTint(0xa04060);
        if (alwaysOpen) this.unlock(true);
    }
    unlock(silent) {
        if (this.open) return;
        this.open = true;
        this.sprite.clearTint();
        this.label.setText('SALIDA ▼').setColor(UMBRAL.CONFIG.COLORS.green);
        this.portal.setAlpha(1);
        this.scene.tweens.add({ targets: this.portal, scale: 1.15, alpha: 0.6, duration: 600, yoyo: true, repeat: -1 });
        if (!silent) {
            UMBRAL.Audio.play('door');
            this.scene.toast('¡La puerta de salida se ha abierto!', UMBRAL.CONFIG.COLORS.green);
            this.scene.tutorialEvent('door', this.sprite);
            this.scene.fx.spark(this.x, this.y - 30, 0x3ff4ff, 26);
        }
    }
    prompt() { return this.open ? 'Cruzar la puerta' : 'Puerta bloqueada: completa el objetivo'; }
    interact() {
        if (this.open) this.scene.completeLevel();
        else UMBRAL.Audio.play('impact', { volume: 0.5 });
    }
};

/* Puerta con cerradura (tarjeta "|" o llave "%"): columna sólida hasta el techo. */
UMBRAL.LockDoor = class LockDoor extends UMBRAL.Interactable {
    constructor(scene, x, yTop, yBottom, needs) {
        super(scene, x, yBottom);
        this.range = 46;
        this.needs = needs; // 'keycard' o 'key'
        const h = yBottom - yTop;
        this.view = scene.add.image(x, yBottom, 'trapdoor').setOrigin(0.5, 1).setDepth(8);
        this.view.setDisplaySize(34, h);
        this.icon = scene.add.image(x, yBottom - h - 14, needs === 'key' ? 'key' : 'keycard').setDepth(8).setScale(0.8);
        this.body = scene.add.zone(x, yTop + h / 2, 30, h);
        scene.physics.add.existing(this.body, true);
        this.open = false;
    }
    canInteract(p) { return !this.open && Math.abs(p.x - this.x) < this.range && p.y > this.view.y - this.view.displayHeight - 10; }
    itemName() { return this.needs === 'key' ? 'LLAVE DE ACCESO' : 'TARJETA DE ACCESO'; }
    prompt() { return this.scene.state.items[this.needs] ? 'Abrir puerta (' + this.itemName().toLowerCase() + ')' : 'Necesitas la ' + this.itemName(); }
    interact() {
        if (!this.scene.state.items[this.needs]) {
            UMBRAL.Audio.play('impact', { volume: 0.5 });
            this.scene.floatText(this.x, this.y - 90, 'Necesitas la ' + this.itemName(), UMBRAL.CONFIG.COLORS.red);
            return;
        }
        this.open = true;
        this.body.body.enable = false;
        UMBRAL.Audio.play('door');
        this.scene.toast('Puerta desbloqueada', UMBRAL.CONFIG.COLORS.green);
        this.scene.tweens.add({ targets: this.view, scaleY: 0.02, alpha: 0.2, duration: 500 });
        this.scene.tweens.add({ targets: this.icon, alpha: 0, y: this.icon.y - 20, duration: 400 });
    }
};

/* Teletransportador: pareja de plataformas "1" y "2". */
UMBRAL.Teleporter = class Teleporter extends UMBRAL.Interactable {
    constructor(scene, x, y) {
        super(scene, x, y);
        this.sprite = scene.add.image(x, y, 'teleporter').setOrigin(0.5, 1).setDepth(6);
        scene.tweens.add({ targets: this.sprite, alpha: 0.75, duration: 500, yoyo: true, repeat: -1 });
        this.partner = null;
    }
    canInteract(p) { return this.partner && super.canInteract(p); }
    prompt() { return 'Teletransportarse'; }
    interact(player) {
        UMBRAL.Audio.play('emp', { volume: 0.5, detune: 900 });
        this.scene.fx.spark(player.x, player.y - 30, 0x3ff4ff, 20);
        player.setPosition(this.partner.x, this.partner.y - 2);
        player.body.setVelocity(0, 0);
        this.scene.cameras.main.flash(180, 120, 240, 255);
        this.scene.fx.spark(player.x, player.y - 30, 0x3ff4ff, 20);
    }
};

/* Punto de control: guarda la posición de reaparición. */
UMBRAL.Checkpoint = class Checkpoint {
    constructor(scene, x, y) {
        this.scene = scene; this.x = x; this.y = y;
        this.sprite = scene.add.image(x, y, 'checkpoint').setOrigin(0.5, 1).setDepth(6).setTint(0x666680);
        this.flag = scene.add.image(x + 14, y - 8, 'flag').setOrigin(0.2, 1).setDepth(6).setScale(0.1).setAlpha(0);
        this.active = false;
        this.rect = new Phaser.Geom.Rectangle(x - 18, y - 60, 36, 60);
    }
    activate() {
        if (this.active) return;
        this.active = true;
        this.sprite.clearTint();
        this.scene.tweens.add({ targets: this.flag, scale: 1, alpha: 1, duration: 350, ease: 'Back.out' });
        UMBRAL.Audio.play('confirm');
        this.scene.fx.spark(this.x, this.y - 30, 0x3dff9a, 16);
        this.scene.toast('Punto de control activado', UMBRAL.CONFIG.COLORS.green);
    }
};

/* Plataforma móvil horizontal ("m") o ascensor vertical ("n"). */
UMBRAL.MovingPlatform = class MovingPlatform {
    constructor(scene, x, y, vertical, range) {
        this.scene = scene;
        this.vertical = vertical;
        this.sprite = scene.physics.add.image(x, y, 'platform').setOrigin(0, 0).setDepth(7);
        this.sprite.body.setAllowGravity(false).setImmovable(true);
        this.sprite.body.setSize(96, 16).setOffset(0, 2);
        // Solo se pisa desde arriba.
        this.sprite.body.checkCollision.down = false;
        this.sprite.body.checkCollision.left = false;
        this.sprite.body.checkCollision.right = false;
        if (vertical) this.sprite.setTint(0x9ffcff);
        this.a = vertical ? y : x;
        this.b = vertical ? y - range * 32 : x + range * 32;
        this.speed = vertical ? 65 : 75;
        this.towardB = true;
        this.pauseUntil = 0;
        if (range === 0) this.speed = 0;
    }
    update(time) {
        const body = this.sprite.body;
        if (time < this.pauseUntil || this.speed === 0) { body.setVelocity(0, 0); return; }
        const pos = this.vertical ? this.sprite.y : this.sprite.x;
        const target = this.towardB ? this.b : this.a;
        const dir = Math.sign(target - pos);
        if (dir === 0 || Math.abs(target - pos) < 2) {
            this.towardB = !this.towardB;
            this.pauseUntil = time + 700; // pausa en los extremos para facilitar subirse
            body.setVelocity(0, 0);
            return;
        }
        if (this.vertical) body.setVelocity(0, dir * this.speed); else body.setVelocity(dir * this.speed, 0);
    }
};

/* Puerta trampa: losa que se hunde poco después de pisarla y reaparece. */
UMBRAL.TrapdoorTile = class TrapdoorTile {
    constructor(scene, x, y) {
        this.scene = scene;
        this.home = { x, y };
        this.sprite = scene.physics.add.image(x, y, 'trapdoor_tile').setOrigin(0, 0).setDepth(7);
        this.sprite.body.setAllowGravity(false).setImmovable(true);
        this.sprite.body.checkCollision.down = false;
        this.sprite.body.checkCollision.left = false;
        this.sprite.body.checkCollision.right = false;
        this.state = 'idle';
        this.until = 0;
    }
    /** Llamado por la colisión con la jugadora. */
    stepped(time) {
        if (this.state !== 'idle') return;
        this.state = 'shake'; this.until = time + 450;
        UMBRAL.Audio.play('impact', { volume: 0.3, detune: 500 });
    }
    update(time) {
        if (this.state === 'shake') {
            this.sprite.x = this.home.x + (Math.random() * 3 - 1.5);
            if (time > this.until) {
                this.state = 'open'; this.until = time + 2600;
                this.sprite.body.enable = false;
                this.scene.tweens.add({ targets: this.sprite, angle: 80, alpha: 0.3, duration: 200 });
            }
        } else if (this.state === 'open' && time > this.until) {
            this.state = 'idle';
            this.sprite.setPosition(this.home.x, this.home.y).setAngle(0).setAlpha(1);
            this.sprite.body.enable = true;
            this.sprite.body.reset(this.home.x, this.home.y);
        }
    }
};
