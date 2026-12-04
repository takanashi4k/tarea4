/**
 * GameScene.js — Escena de juego genérica. Construye y ejecuta cualquier nivel a partir de los
 * datos de levels.js (los cinco niveles de la historia y el Laboratorio reutilizan este código).
 *
 * Flujo del bucle principal (update):
 *   1. Si hay un diálogo abierto, solo se atiende el cierre del diálogo.
 *   2. Pausa (ESC) → abre PauseScene y detiene esta escena.
 *   3. Actualiza jugadora, enemigos, amenazas, mecanismos y proyectiles.
 *   4. Comprueba recogida de objetos, puntos de control, caídas al vacío y daños.
 *   5. Calcula el objeto interactuable más cercano y la indicación que verá el HUD.
 *   6. Muestra los consejos del tutorial según el avance horizontal.
 *
 * Condiciones de victoria/derrota:
 *   - Victoria: cumplir el objetivo del nivel abre la puerta de salida (o la terminal final en el
 *     nivel 5); al cruzarla se guarda el progreso y se muestra ResultScene (victoria).
 *   - Derrota: cuando la salud llega a 0 la jugadora deja de procesar entradas, se reproduce su
 *     animación de derrota y se muestra ResultScene (derrota) con opciones de reintentar desde el
 *     punto de control, reiniciar el nivel o volver al menú. El juego nunca se queda congelado.
 *
 * La escena HUDScene se ejecuta en paralelo y lee `this.state` en cada fotograma.
 */
UMBRAL.GameScene = class GameScene extends Phaser.Scene {
    constructor() { super('Game'); }

    init(data) {
        this.levelId = (data && data.level) || 1;
        this.TILE = UMBRAL.CONFIG.TILE;
    }

    create() {
        const isLab = this.levelId === 'lab';
        this.level = isLab ? UMBRAL.LAB : UMBRAL.LEVELS[this.levelId - 1];
        const progress = UMBRAL.Save.getProgress();
        // Copia de las estadísticas: solo se guardan al completar el nivel. Reiniciar el nivel
        // vuelve al estado del inicio, evitando acumular experiencia muriendo repetidamente.
        this.stats = JSON.parse(JSON.stringify(progress.stats));
        this.completed = false;
        this.bossDown = false;     // true cuando el núcleo ya fue destruido (desenlace sin interferencias)
        this.dialogOpen = false;
        // Reloj de juego propio: solo avanza mientras se juega (no durante pausas, diálogos ni
        // explicaciones del tutorial), así los aturdimientos y recargas no se consumen en pausa.
        this.now = 0;
        this.enemies = [];
        this.hazards = [];
        this.pickups = [];
        this.interactables = [];
        this.checkpoints = [];
        this.platforms = [];
        this.trapdoors = [];
        this.barriers = [];
        this.solidZones = [];
        this.switches = [];
        this.generators = [];
        this.strikes = [];
        this.tagged = [];          // entidades etiquetadas por letra (para resaltarlas en el tutorial)
        this.coachQueue = [];      // explicaciones del tutorial pendientes de mostrar
        this.coachSeen = {};
        this.lastCoachEnd = -1e9;  // instante (reloj de juego) en que se cerró la última explicación
        this.coachOpen = false;
        this.tut = this.level.tutorial || null;

        this.state = {
            levelName: this.level.name, subtitle: this.level.subtitle, isLab,
            coins: 0, bankCoins: isLab ? 0 : progress.coins, energy: 0, memory: 0, datacore: 0,
            generators: 0, generatorsTotal: 0, kills: 0, xpGained: 0,
            potions: isLab ? 3 : progress.potions,
            items: { keycard: false, key: false, map: false },
            objTerminal: false, objectiveDone: false, bossDefeated: false,
            prompt: null, tip: null, toasts: [], dialog: null, compass: null,
            damageFlashUntil: 0, alarmUntil: 0, startTime: this.now, boss: null
        };

        this.fx = new UMBRAL.Effects(this);
        this.buildWorld();
        this.setupCollisions();
        this.controls = new UMBRAL.Controls(this);

        // Cámara: sigue a la jugadora con suavizado y zona muerta.
        const cam = this.cameras.main;
        cam.setBounds(0, 0, this.worldW, this.worldH);
        cam.startFollow(this.player, true, 0.12, 0.12, 0, 40);
        cam.setDeadzone(120, 80);
        cam.setRoundPixels(true);
        cam.fadeIn(400, 0, 0, 0);

        this.tips = (this.level.tips || []).map(t => Object.assign({}, t, { done: false })).sort((a, b) => a.col - b.col);
        this.nextTip = 0;

        // HUD en paralelo (se reinicia junto con la escena para no arrastrar estado).
        if (this.scene.isActive('HUD') || this.scene.isPaused('HUD')) this.scene.stop('HUD');
        this.scene.launch('HUD');

        UMBRAL.Audio.playMusic(this.level.music);
        if (isLab) {
            this.input.keyboard.on('keydown-R', () => { if (!this.dialogOpen) this.scene.restart({ level: 'lab' }); });
        }
        // Cierre de diálogos y explicaciones por evento de teclado: así ninguna pulsación breve
        // se pierde aunque el navegador vaya lento.
        const confirmKeys = ['Enter', 'NumpadEnter', 'Space', 'KeyE'];
        this.onConfirmKey = (ev) => {
            const k = UMBRAL.Save.getSettings().keys;
            const isConfirm = confirmKeys.indexOf(ev.code) !== -1 || ev.code === 'Key' + k.interact || (k.jump === 'SPACE' && ev.code === 'Space');
            if (!isConfirm) return;
            if (this.coachOpen) { this.closeCoach(); this.swallowInput = true; }
            else if (this.dialogOpen) { this.closeDialog(); this.swallowInput = true; }
        };
        this.input.keyboard.on('keydown', this.onConfirmKey);
        this.events.once('shutdown', () => {
            this.input.keyboard.removeAllListeners('keydown-R');
            this.input.keyboard.off('keydown', this.onConfirmKey);
        });
    }

    /* ======================================================================== CONSTRUCCIÓN */

    buildWorld() {
        const T = this.TILE;
        const built = UMBRAL.LevelBuilder.build(this.level);
        this.grid = built.grid;
        this.rows = built.rows; this.cols = built.cols;
        this.worldW = this.cols * T; this.worldH = this.rows * T;
        this.physics.world.setBounds(0, 0, this.worldW, this.worldH + 400);
        this.physics.world.setBoundsCollision(true, true, true, false); // abajo abierto: se puede caer

        // Fondo con paralaje: la lámina del sector escalada a la altura de la pantalla.
        const bg = this.add.image(0, 0, this.level.bg).setOrigin(0, 0).setDepth(-10);
        bg.setScale((this.worldH + 20) / bg.height);
        const extra = bg.displayWidth - UMBRAL.CONFIG.WIDTH;
        const span = Math.max(1, this.worldW - UMBRAL.CONFIG.WIDTH);
        bg.setScrollFactor(Phaser.Math.Clamp(extra / span, 0.05, 1), 1);
        // Velo oscuro para que el terreno y los personajes destaquen sobre el fondo.
        this.add.rectangle(0, 0, UMBRAL.CONFIG.WIDTH, UMBRAL.CONFIG.HEIGHT, 0x05061a, 0.38).setOrigin(0).setScrollFactor(0).setDepth(-9);

        // Terreno: tilemap generado desde la cuadrícula.
        const data = [];
        for (let r = 0; r < this.rows; r++) {
            const row = [];
            for (let c = 0; c < this.cols; c++) {
                const ch = this.grid[r][c];
                if (ch === '#') row.push(this.isSolidCell(c, r - 1) ? 1 : 0);
                else if (ch === 'I') row.push(3);
                else if (ch === '-') row.push(2);
                else row.push(-1);
            }
            data.push(row);
        }
        const map = this.make.tilemap({ data, tileWidth: T, tileHeight: T });
        const tiles = map.addTilesetImage('tiles', 'tiles_' + this.level.theme, T, T, 0, 0);
        this.layer = map.createLayer(0, tiles, 0, 0).setDepth(5);
        this.layer.setCollision([0, 1, 3]);
        // Plataformas finas: solo colisionan por arriba (se atraviesan saltando desde abajo).
        this.layer.forEachTile(t => { if (t.index === 2) t.setCollision(false, false, true, false); });

        // Entidades: se recorre la cuadrícula y se crea cada elemento según la leyenda.
        let barrierIdx = 0;
        const switchesInOrder = [];
        for (let c = 0; c < this.cols; c++) {
            for (let r = 0; r < this.rows; r++) {
                const ch = this.grid[r][c];
                if (' #I-'.indexOf(ch) !== -1) continue;
                const cx = c * T + T / 2, cy = r * T + T / 2, bottom = (r + 1) * T, top = r * T;
                const props = built.props[c + ',' + r] || {};
                switch (ch) {
                    case '@': this.spawnPoint = { x: cx, y: bottom }; break;
                    case 'D': this.exitDoor = new UMBRAL.ExitDoor(this, cx, bottom, this.level.isLab); this.interactables.push(this.exitDoor); this.tag(ch, c, this.exitDoor.sprite); break;
                    case '!': { const cp = new UMBRAL.Checkpoint(this, cx, bottom); this.checkpoints.push(cp); this.tag(ch, c, cp.sprite); break; }
                    case 'Y': {
                        const idx = this.interactables.filter(i => i instanceof UMBRAL.Terminal).length;
                        const t = new UMBRAL.Terminal(this, cx, bottom, (this.level.terminals || [])[idx]);
                        this.interactables.push(t); this.tag(ch, c, t.sprite);
                        if (t.data.objective) this.objectiveTerminal = t;
                        break;
                    }
                    case 'G': { const g = new UMBRAL.Generator(this, cx, bottom); this.generators.push(g); this.interactables.push(g); this.tag(ch, c, g.sprite); break; }
                    case 'J': { const s = new UMBRAL.Switch(this, cx, bottom); switchesInOrder.push(s); this.interactables.push(s); this.tag(ch, c, s.sprite); break; }
                    case '|': case '%': {
                        const yTop = this.ceilingAbove(c, r);
                        const d = new UMBRAL.LockDoor(this, cx, yTop, bottom, ch === '|' ? 'keycard' : 'key');
                        this.interactables.push(d); this.solidZones.push(d.body); this.tag(ch, c, d.view);
                        break;
                    }
                    case '1': case '2': {
                        const tp = new UMBRAL.Teleporter(this, cx, bottom); tp.id = ch;
                        this.interactables.push(tp); this.tag(ch, c, tp.sprite);
                        break;
                    }
                    case 'm': case 'n': {
                        const mp = new UMBRAL.MovingPlatform(this, c * T, top, ch === 'n', props.range === undefined ? (ch === 'n' ? 5 : 4) : props.range);
                        this.platforms.push(mp); this.tag(ch, c, mp.sprite);
                        break;
                    }
                    case '_': { const td = new UMBRAL.TrapdoorTile(this, c * T, top); this.trapdoors.push(td); this.tag(ch, c, td.sprite); break; }
                    case 'S': { const h = new UMBRAL.Hazards.Spikes(this, cx, bottom); this.hazards.push(h); this.tag(ch, c, h.sprite); break; }
                    case 'L': case 'F': { const h = new UMBRAL.Hazards.Beam(this, cx, top, this.floorBelow(c, r), ch === 'L' ? 'laser' : 'efield'); this.hazards.push(h); this.tag(ch, c, h.rect); break; }
                    case 'B': {
                        const b = new UMBRAL.Hazards.Barrier(this, cx, top, this.floorBelow(c, r));
                        b.order = barrierIdx++;
                        this.barriers.push(b); this.hazards.push(b); this.solidZones.push(b.body); this.tag(ch, c, b.view);
                        break;
                    }
                    case 'A': { const h = new UMBRAL.Hazards.Toxic(this, cx, bottom); this.hazards.push(h); this.tag(ch, c, h.sprite); break; }
                    case 'W': { const h = new UMBRAL.Hazards.Saw(this, cx, bottom, props.range); this.hazards.push(h); this.tag(ch, c, h.sprite); break; }
                    case 'R': { const h = new UMBRAL.Hazards.Crusher(this, cx, top, this.floorBelow(c, r)); this.hazards.push(h); this.tag(ch, c, h.head); break; }
                    case 'T': { const h = new UMBRAL.Hazards.FallTrap(this, cx, top, this.floorBelow(c, r)); this.hazards.push(h); this.tag(ch, c, h.sprite); break; }
                    case 'V': { const h = new UMBRAL.Hazards.Steam(this, cx, bottom); this.hazards.push(h); this.tag(ch, c, h.base); break; }
                    case 'U': { const h = new UMBRAL.Hazards.Fire(this, cx, bottom); this.hazards.push(h); this.tag(ch, c, h.sprite); break; }
                    case 'd': case 'a': case 'c': case 't': case 'g': case 's': case 'N': {
                        const y = ('tgs'.indexOf(ch) !== -1) ? bottom : (ch === 'c' ? top + 14 : cy);
                        this.spawnEnemy(ch, cx, y);
                        break;
                    }
                    default:
                        if (UMBRAL.PICKUPS[ch]) { const pk = new UMBRAL.Pickup(this, cx, cy, ch); this.pickups.push(pk); this.tag(ch, c, pk); }
                }
            }
        }
        // Enlaces: interruptor n → barrera n; teletransportador 1 ↔ 2.
        switchesInOrder.forEach((s, i) => { s.target = this.barriers[i] || null; });
        const tps = this.interactables.filter(i => i instanceof UMBRAL.Teleporter);
        const t1 = tps.find(t => t.id === '1'), t2 = tps.find(t => t.id === '2');
        if (t1 && t2) { t1.partner = t2; t2.partner = t1; }
        this.state.generatorsTotal = this.generators.length;

        // Etiquetas informativas del Laboratorio.
        (this.level.labels || []).forEach(l => {
            this.add.text(l.col * T, l.row * T, l.text, UMBRAL.UI.text(14, UMBRAL.CONFIG.COLORS.green, { align: 'left' })).setDepth(4);
        });

        // Jugadora
        this.player = new UMBRAL.Player(this, this.spawnPoint.x, this.spawnPoint.y, this.stats);
        this.checkpoint = { x: this.spawnPoint.x, y: this.spawnPoint.y };

        // Proyectiles enemigos (sin gravedad).
        this.bullets = this.physics.add.group({ allowGravity: false });
        this.updateObjective();
    }

    /** Crea un enemigo por su letra de la leyenda (también lo usa el jefe para invocar drones). */
    spawnEnemy(ch, x, y) {
        const C = { d: UMBRAL.Drone, a: UMBRAL.AdvDrone, c: UMBRAL.SecurityCam, t: UMBRAL.Turret, g: UMBRAL.Guard, s: UMBRAL.Spider, N: UMBRAL.NexusCore }[ch];
        const e = new C(this, x, y);
        this.enemies.push(e);
        if (ch === 'N') this.state.boss = e;
        e.code = ch;
        this.tag(ch, Math.floor(x / this.TILE), e);
        e.once('destroy', () => { const i = this.enemies.indexOf(e); if (i !== -1) this.enemies.splice(i, 1); });
        return e;
    }

    setupCollisions() {
        const P = this.player;
        this.physics.add.collider(P, this.layer);
        this.physics.add.collider(P, this.platforms.map(p => p.sprite), (pl, spr) => {
            if (!pl.body.touching.down) return;
            const mp = this.platforms.find(m => m.sprite === spr);
            if (mp) this.tutorialEvent(mp.vertical ? 'elevator' : 'platform', spr);
        });
        this.physics.add.collider(P, this.trapdoors.map(t => t.sprite), (pl, tile) => {
            const td = this.trapdoors.find(t => t.sprite === tile);
            if (td && pl.body.blocked.down) td.stepped(this.now);
        });
        this.physics.add.collider(P, this.solidZones, (pl, zone) => {
            const b = this.barriers.find(x => x.body === zone);
            if (b) b.zap(pl);
        });
        // Enemigos contra el terreno (los fijos no se mueven, pero así no atraviesan paredes).
        this.physics.add.collider(this.enemies, this.layer, null, (e) => !(e instanceof UMBRAL.NexusCore) && !(e instanceof UMBRAL.SecurityCam));
        this.physics.add.collider(this.enemies, this.solidZones);
        this.physics.add.collider(this.enemies, this.platforms.map(p => p.sprite));
        // Contacto jugadora-enemigo: pisotón o daño.
        this.physics.add.overlap(P, this.enemies, (pl, e) => this.onEnemyContact(pl, e));
        // Proyectiles
        // Nota: Phaser puede invertir el orden de los argumentos en colisiones grupo-objeto,
        // así que se identifica explícitamente cuál de los dos es el proyectil.
        const hitBullet = (a, b) => this.killBullet(this.bullets.contains(a) ? a : b);
        this.physics.add.collider(this.bullets, this.layer, hitBullet);
        this.physics.add.collider(this.bullets, this.solidZones, hitBullet);
        this.physics.add.overlap(P, this.bullets, (x, y) => {
            const b = this.bullets.contains(x) ? x : y, pl = P;
            if (!b.active) return;
            pl.takeDamage(b.damage, b.x);
            this.killBullet(b);
        });
    }

    /* ======================================================================== CONSULTAS DE MAPA */

    isSolidCell(c, r) { return UMBRAL.LevelBuilder.isSolid(this.grid, c, r); }
    /** Y del primer bloque macizo por debajo (para rayos, barreras, trituradoras...). */
    floorBelow(c, r) {
        for (let k = r + 1; k < this.rows; k++) if (this.isSolidCell(c, k)) return k * this.TILE;
        return this.rows * this.TILE;
    }
    ceilingAbove(c, r) {
        for (let k = r - 1; k >= 0; k--) if (this.isSolidCell(c, k)) return (k + 1) * this.TILE;
        return 0;
    }
    isSolidAt(x, y) {
        const c = Math.floor(x / this.TILE), r = Math.floor(y / this.TILE);
        const ch = this.grid[r] && this.grid[r][c];
        return ch === '#' || ch === 'I' || ch === '-';
    }
    isOnIce(player) {
        const r = Math.floor((player.body.bottom + 2) / this.TILE), c = Math.floor(player.x / this.TILE);
        return this.grid[r] && this.grid[r][c] === 'I';
    }

    /* ======================================================================== BUCLE PRINCIPAL */

    update(realTime, delta) {
        const st = this.state;
        // La tecla que cerró un diálogo no debe provocar además un salto o una interacción.
        if (this.swallowInput) {
            ['interact', 'jump', 'attack', 'emp', 'potion'].forEach(a => this.controls.justDown(a));
            this.swallowInput = false;
        }
        if (this.coachOpen) {
            if (this.controls.justDown('interact') || this.controls.justDown('jump') || this.enterKey()) this.closeCoach();
            return;
        }
        if (this.dialogOpen) {
            if (this.controls.justDown('interact') || this.controls.justDown('jump') || this.enterKey()) this.closeDialog();
            return;
        }
        if (this.completed) return;
        if (this.controls.justDown('pause') && !this.player.dead) { this.pauseGame(); return; }
        this.now += Math.min(delta, 50);
        const time = this.now;

        const P = this.player;
        P.update(time, this.controls);
        this.platforms.forEach(p => p.update(time));
        this.trapdoors.forEach(t => t.update(time));
        this.enemies.slice().forEach(e => e.tick(time, delta, P));
        this.updateHazards(time, delta);
        this.updateStrikes(time);
        this.updateBullets(time);
        if (P.dead) { st.prompt = null; return; }

        this.updatePickups();
        this.updateCheckpoints();
        this.checkPit();
        this.updateInteraction();
        this.updateTips(time);
        this.updateCoach();
        this.updateCompass();
    }

    enterKey() {
        if (!this._enter) this._enter = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
        return Phaser.Input.Keyboard.JustDown(this._enter);
    }

    updateHazards(time, delta) {
        const pb = this.player.body;
        const prect = new Phaser.Geom.Rectangle(pb.x, pb.y, pb.width, pb.height);
        this.hazards.forEach(h => {
            h.update(time, delta);
            const r = h.hitRect();
            if (r && h.damage > 0 && !this.player.dead && Phaser.Geom.Rectangle.Overlaps(prect, r)) {
                if (this.player.takeDamage(h.damage * (this.level.difficulty.contact > 1 ? 1.1 : 1), r.centerX)) {
                    if (h.onHit) h.onHit(this.player);
                }
            }
        });
    }

    updateBullets(time) {
        this.bullets.getChildren().slice().forEach(b => {
            if (time > b.dieAt || b.x < -50 || b.x > this.worldW + 50 || b.y > this.worldH + 50) this.killBullet(b);
        });
    }

    updatePickups() {
        const pb = this.player.body;
        const prect = new Phaser.Geom.Rectangle(pb.x - 4, pb.y, pb.width + 8, pb.height);
        for (let i = this.pickups.length - 1; i >= 0; i--) {
            const p = this.pickups[i];
            // Los objetos temporales (escudo del jefe) se desvanecen si no se recogen a tiempo.
            if (p.expireAt && this.now > p.expireAt) { this.pickups.splice(i, 1); p.collect(); continue; }
            if (Phaser.Geom.Rectangle.Overlaps(prect, p.rect)) {
                this.pickups.splice(i, 1);
                this.collect(p);
            }
        }
    }

    /** Aplica el efecto de cada tipo de objeto recogido. */
    collect(p) {
        const st = this.state, X = UMBRAL.CONFIG.XP, C = UMBRAL.CONFIG.COLORS;
        const col = Phaser.Display.Color.HexStringToColor(p.def.color).color;
        this.fx.collect(p.x, p.y, col);
        p.collect();
        this.tutorialEvent({ o: 'coin', e: 'energy', y: 'memory', h: 'potion', '+': 'medkit', x: 'xpstar', u: 'shield' }[p.code], null);
        switch (p.code) {
            case 'o': st.coins++; UMBRAL.Audio.play('coin', { volume: 0.6 }); this.gainXp(X.coin, null, null, true); break;
            case 'e': st.energy++; UMBRAL.Audio.play('fragment'); this.gainXp(X.energy, p.x, p.y); break;
            case 'y': st.memory++; UMBRAL.Audio.play('fragment', { detune: -300 }); this.gainXp(X.memory, p.x, p.y);
                this.toast('Fragmento de memoria recuperado', C.magenta); break;
            case 'x': UMBRAL.Audio.play('fragment', { detune: 400 }); this.gainXp(X.xpOrb, p.x, p.y); break;
            case 'h':
                if (st.potions >= UMBRAL.CONFIG.PLAYER.maxPotions) { this.player.heal(25); }
                else { st.potions++; UMBRAL.Audio.play('confirm'); this.floatText(p.x, p.y - 20, '+1 POCIÓN', C.red); }
                break;
            case '+': this.player.heal(50); break;
            case 'z': this.player.empReadyAt = 0; UMBRAL.Audio.play('emp', { volume: 0.4, detune: 800 });
                this.floatText(p.x, p.y - 20, 'EMP RECARGADO', C.cyan); break;
            case 'u': this.player.shieldUntil = this.now + 6000; UMBRAL.Audio.play('confirm');
                this.toast('Escudo temporal activo (6 s)', C.cyan); this.showShieldBubble(); break;
            case 'k': st.items.keycard = true; UMBRAL.Audio.play('confirm'); this.toast('Has obtenido la TARJETA DE ACCESO', C.yellow); break;
            case 'q': st.items.key = true; UMBRAL.Audio.play('confirm'); this.toast('Has obtenido la LLAVE DE ACCESO', C.yellow); break;
            case 'j': st.datacore++; UMBRAL.Audio.play('levelup'); this.gainXp(X.datacore, p.x, p.y);
                this.toast('¡Núcleo de datos recuperado!', C.cyan); break;
            case 'p': st.items.map = true; UMBRAL.Audio.play('confirm'); this.toast('Mapa obtenido: la brújula del HUD señala tu objetivo', C.cyan); break;
        }
        this.updateObjective();
    }

    /**
     * Combate contra el núcleo: crea un escudo temporal recogible en un punto al azar del suelo de
     * la sala. Solo existe uno a la vez y desaparece solo si no se recoge en 15 s.
     */
    spawnShieldPickup() {
        if (this.bossDown || this.player.dead || this.pickups.some(p => p.code === 'u')) return;
        const T = this.TILE;
        const col = Phaser.Math.Between(66, 94);
        const p = new UMBRAL.Pickup(this, col * T + T / 2, 13 * T + T / 2 - 6, 'u');
        p.expireAt = this.now + 15000;
        this.pickups.push(p);
        this.toast('Ha aparecido un ESCUDO temporal: recógelo, te protege 6 s', UMBRAL.CONFIG.COLORS.cyan);
        this.fx.spark(p.x, p.y, 0x3ff4ff, 14);
    }

    showShieldBubble() {
        const b = this.add.image(this.player.x, this.player.y - 30, 'shield').setDepth(21).setAlpha(0.45).setScale(2.2);
        const ev = this.time.addEvent({ delay: 16, loop: true, callback: () => {
            b.setPosition(this.player.x, this.player.y - 30);
            const left = this.player.shieldUntil - this.now;
            b.setVisible(left > 1500 || Math.floor(left / 100) % 2 === 0);
            if (left <= 0 || !this.player.active) { b.destroy(); ev.remove(); }
        } });
    }

    updateCheckpoints() {
        const pb = this.player.body;
        const prect = new Phaser.Geom.Rectangle(pb.x, pb.y, pb.width, pb.height);
        this.checkpoints.forEach(cp => {
            if (!cp.active && Phaser.Geom.Rectangle.Overlaps(prect, cp.rect)) {
                cp.activate();
                this.tutorialEvent('checkpoint', cp.sprite);
                this.checkpoint = { x: cp.x, y: cp.y };
            }
        });
    }

    /** Caída al vacío: daño y regreso al último punto de control (si sigue con vida). */
    checkPit() {
        const P = this.player;
        if (P.y < this.worldH + 60) return;
        // En el tutorial puede definirse un daño de caída menor; si no, se usa el valor general.
        const pitDmg = (this.tut && this.tut.pitDamage !== undefined) ? this.tut.pitDamage : UMBRAL.CONFIG.PLAYER.pitDamage;
        P.takeDamage(pitDmg, P.x, { ignoreInvuln: true });
        if (!P.dead) {
            P.setPosition(this.checkpoint.x, this.checkpoint.y);
            P.body.setVelocity(0, 0);
            this.toast('Caída al vacío: vuelves al punto de control', UMBRAL.CONFIG.COLORS.yellow);
            this.tutorialEvent('pit', 'player');
        } else {
            P.body.setAllowGravity(false);
            P.body.setVelocity(0, 0);
        }
    }

    /** Busca el elemento interactuable más cercano, muestra su indicación y lo activa con E. */
    updateInteraction() {
        const P = this.player;
        let best = null, bestD = 1e9;
        this.interactables.forEach(it => {
            if (!it.canInteract(P)) return;
            const d = Math.abs(it.x - P.x);
            if (d < bestD) { bestD = d; best = it; }
        });
        this.state.prompt = best ? '[' + UMBRAL.Controls.label('interact') + '] ' + best.prompt() : null;
        if (best && this.controls.justDown('interact')) {
            P.play('p_interact', true);
            P.actionUntil = this.now + 250;
            best.interact(P);
        }
    }

    /**
     * Consejos del nivel. En los niveles normales se muestran en el recuadro inferior ("CONSEJO")
     * al avanzar más allá de su columna. En el entrenamiento y el laboratorio (`level.tutorial`)
     * cada explicación pertenece a UN elemento y aparece cuando la jugadora se acerca a él
     * (a menos de `dist` píxeles, 160 por defecto); así se explica el elemento que se tiene delante:
     *   - con `pause: true` la acción se detiene y se resaltan el elemento y lo que afecta (laboratorio);
     *   - sin `pause` el juego sigue y solo se resalta (entrenamiento).
     * `when` (opcional) limita la explicación a cierta condición, p. ej. 'barrierClosed'.
     */
    updateTips(time) {
        if (this.tut) {
            const T = this.TILE, P = this.player;
            this.tips.forEach(tip => {
                if (tip.done) return;
                const dx = Math.abs(P.x - (tip.col * T + T / 2));
                const dy = tip.row === undefined ? 0 : Math.abs(P.y - (tip.row * T + T));
                if (dx > (tip.dist || 160) || dy > 260) return;
                tip.done = true;
                if (tip.when && !this.tipCondition(tip.when)) return;
                if (this.tut.safePoints) this.setSafePoint(Math.floor(P.x / T));
                this.coach(null, { title: tip.title, text: tip.text, target: tip.focus, nonStop: !tip.pause, col: tip.col });
            });
            return;
        }
        while (this.nextTip < this.tips.length && this.player.x >= this.tips[this.nextTip].col * this.TILE) {
            const tip = this.tips[this.nextTip];
            this.nextTip++;
            this.state.tip = { text: this.fmt(tip.text), until: time + 10000, id: this.nextTip };
        }
        if (this.state.tip && time > this.state.tip.until) this.state.tip = null;
    }

    /** Condiciones con nombre que pueden exigir las explicaciones (ver `when`). */
    tipCondition(name) {
        if (name === 'barrierClosed') return this.barriers.some(b => !b.open);
        if (name === 'doorLocked') return this.interactables.some(i => i instanceof UMBRAL.LockDoor && !i.open);
        return true;
    }

    /** Brújula del mapa: apunta al siguiente objetivo pendiente. */
    updateCompass() {
        const st = this.state;
        if (!st.items.map) { st.compass = null; return; }
        const t = this.objectiveTarget();
        if (!t) { st.compass = null; return; }
        const dx = t.x - this.player.x, dy = t.y - this.player.y;
        st.compass = { angle: Math.atan2(dy, dx), dist: Math.round(Math.hypot(dx, dy) / this.TILE) };
    }

    objectiveTarget() {
        const need = this.level.objective.need;
        if (this.state.objectiveDone && this.exitDoor) return this.exitDoor;
        if (need.datacore) return this.pickups.find(p => p.code === 'j');
        if (need.memory) return this.pickups.find(p => p.code === 'y');
        if (need.generators) return this.generators.find(g => !g.active);
        if (need.terminal) return this.objectiveTerminal;
        if (need.boss) return this.state.bossDefeated ? this.objectiveTerminal : this.state.boss;
        return this.exitDoor;
    }

    /* ======================================================================== COMBATE */

    onEnemyContact(player, e) {
        if (e.dead || player.dead || e.stunned) return;
        const pb = player.body, eb = e.body;
        const stompable = !(e instanceof UMBRAL.NexusCore) && !(e instanceof UMBRAL.Turret) && !(e instanceof UMBRAL.SecurityCam);
        if (stompable && pb.velocity.y > 120 && pb.bottom <= eb.top + 16) {
            // Pisotón: daña al enemigo y rebota.
            e.hurt(this.stats.damage, player.x);
            pb.setVelocityY(-380);
            this.tutorialEvent('stomp', e);
            this.fx.spark(player.x, player.y, 0xffffff, 8);
            return;
        }
        if (e.contactDamage > 0) player.takeDamage(e.contactDamage, e.x);
    }

    /** Ataque cuerpo a cuerpo: golpea enemigos y desvía proyectiles delante de la jugadora. */
    playerAttack(player) {
        const f = player.facing;
        const box = new Phaser.Geom.Rectangle(player.x + (f > 0 ? 4 : -60), player.y - 66, 56, 62);
        const slash = this.add.graphics().setDepth(22);
        slash.lineStyle(4, 0x3ff4ff, 0.9);
        slash.beginPath();
        slash.arc(player.x + f * 10, player.y - 34, 36, f > 0 ? -1.2 : Math.PI - 0.4, f > 0 ? 0.4 : Math.PI + 1.2);
        slash.strokePath();
        this.tweens.add({ targets: slash, alpha: 0, duration: 180, onComplete: () => slash.destroy() });
        let hit = false;
        this.enemies.slice().forEach(e => {
            if (e.dead || !e.body) return;
            const eb = e.body;
            if (Phaser.Geom.Rectangle.Overlaps(box, new Phaser.Geom.Rectangle(eb.x, eb.y, eb.width, eb.height))) {
                e.hurt(this.stats.damage, player.x); hit = true;
                if (!e.dead) this.tutorialEvent('hit', e);
            }
        });
        this.bullets.getChildren().slice().forEach(b => {
            if (Phaser.Geom.Rectangle.Contains(box, b.x, b.y)) { this.killBullet(b); this.fx.spark(b.x, b.y, 0x3ff4ff, 6); }
        });
        if (hit) this.cameras.main.shake(60, 0.003);
    }

    /** Pulso EMP: aturde y daña sistemas electrónicos, apaga láseres/campos y rompe el escudo del jefe. */
    triggerEmp(player) {
        const R = UMBRAL.CONFIG.PLAYER.empRadius;
        const x = player.x, y = player.y - 30;
        this.fx.empWave(x, y, R);
        UMBRAL.Audio.play('emp');
        this.cameras.main.flash(120, 60, 200, 255);
        let affected = 0, firstStunned = null, firstBeam = null;
        this.enemies.slice().forEach(e => {
            if (e.dead) return;
            const d = Phaser.Math.Distance.Between(x, y, e.x, e.y);
            if (e instanceof UMBRAL.NexusCore) { if (d < R + 130 && e.awake) { e.breakShield(); affected++; } return; }
            if (d < R) {
                e.stun(UMBRAL.CONFIG.PLAYER.empStunMs);
                if (!firstStunned) firstStunned = e;
                if (e.electronic && e.flying) e.hurt(1, x);
                affected++;
            }
        });
        this.hazards.forEach(h => {
            if (h.empDisable && Math.abs(h.x - x) < R) { h.empDisable(4500); affected++; if (!firstBeam) firstBeam = h; }
        });
        this.bullets.getChildren().slice().forEach(b => { if (Phaser.Math.Distance.Between(x, y, b.x, b.y) < R) this.killBullet(b); });
        if (affected) this.floatText(x, y - 50, 'EMP: ' + affected + ' sistema(s) afectados', UMBRAL.CONFIG.COLORS.cyan);
        if (firstStunned && !firstStunned.dead) this.tutorialEvent('emp_stun', firstStunned);
        if (firstBeam) this.tutorialEvent('laser_emp', firstBeam.rect);
        this.tutorialEvent('emp_cooldown', 'hud:emp');
    }

    fireBullet(x, y, tx, ty, speed, damage, key) {
        const b = this.bullets.create(x, y, key || 'bullet');
        b.setDepth(18);
        b.body.setCircle(b.width / 2);
        const a = Math.atan2(ty - y, tx - x);
        b.body.setVelocity(Math.cos(a) * speed, Math.sin(a) * speed);
        b.damage = Math.round(damage * this.level.difficulty.contact);
        b.dieAt = this.now + 4000;
        UMBRAL.Audio.play('shoot', { volume: 0.35 });
        if (this.tut && this.cameras.main.worldView.contains(x, y)) this.tutorialEvent('bullet', b);
        return b;
    }
    /**
     * Elimina todos los proyectiles enemigos. Se aplaza hasta el final del fotograma ('postupdate')
     * porque esta función puede llamarse desde dentro de un choque (p. ej. al morir la jugadora por
     * un proyectil) y destruir cuerpos mientras Phaser todavía los recorre provocaba un error que
     * detenía todo el juego.
     */
    clearBullets() {
        this.events.once('postupdate', () => { if (this.bullets && this.bullets.scene) this.bullets.clear(true, true); });
    }
    killBullet(b) { if (b && b.active && this.bullets.contains(b)) { this.fx.spark(b.x, b.y, 0xff6677, 4); b.destroy(); } }

    /** Ataque del jefe en fase 3: línea de aviso y después rayo vertical. */
    laserStrike(x) {
        const top = this.TILE, bottom = 14 * this.TILE;
        const warn = this.add.rectangle(x, (top + bottom) / 2, 30, bottom - top, 0xff3355, 0.18).setDepth(17).setStrokeStyle(2, 0xff3355, 0.8);
        this.tweens.add({ targets: warn, alpha: 0.5, duration: 150, yoyo: true, repeat: 2 });
        this.time.delayedCall(900, () => {
            warn.destroy();
            if (this.bossDown) return; // el núcleo ya fue destruido: no se crea el rayo
            const beam = this.add.tileSprite(x, top, 16, bottom - top, 'beam_red').setOrigin(0.5, 0).setDepth(17);
            beam.setDisplaySize(30, bottom - top);
            UMBRAL.Audio.play('shoot', { volume: 0.7, detune: -900 });
            this.cameras.main.shake(120, 0.005);
            const s = { rect: new Phaser.Geom.Rectangle(x - 15, top, 30, bottom - top), until: this.now + 500, beam };
            this.strikes.push(s);
        });
    }
    updateStrikes(time) {
        const pb = this.player.body;
        this.strikes = this.strikes.filter(s => {
            if (time > s.until) { s.beam.destroy(); return false; }
            if (Phaser.Geom.Rectangle.Overlaps(s.rect, new Phaser.Geom.Rectangle(pb.x, pb.y, pb.width, pb.height))) this.player.takeDamage(25, s.rect.centerX);
            return true;
        });
    }

    countAlive(cls) { return this.enemies.filter(e => e instanceof cls && !e.dead).length; }

    /** Alarma de cámaras: alerta a los enemigos cercanos y acelera las torretas durante 6 s. */
    raiseAlarm(cam) {
        const now = this.now;
        if (now < this.state.alarmUntil - 4500) return;
        if (now > this.state.alarmUntil) {
            this.toast('¡ALARMA! Te han detectado', UMBRAL.CONFIG.COLORS.red);
            UMBRAL.Audio.play('alarm', { volume: 0.8 });
        }
        this.state.alarmUntil = now + 6000;
        this.tutorialEvent('alarm', cam);
        this.enemies.forEach(e => { if (e !== cam && !e.dead && Math.abs(e.x - cam.x) < 650) e.alert(6000); });
    }
    alarmActive() { return this.now < this.state.alarmUntil; }

    onEnemyKilled(e) {
        this.state.kills++;
        this.tutorialEvent('kill', 'hud:xp');
        this.gainXp(e.xpValue, e.x, e.y - 30);
    }

    /**
     * Al destruir el núcleo se limpia todo lo que pueda interferir con el desenlace: proyectiles,
     * rayos en curso, drones de refuerzo y escudos sin recoger; la jugadora queda protegida unos
     * segundos. Así nada puede matarla ni bloquear la pantalla antes de llegar a la terminal final.
     */
    onBossDefeated() {
        this.state.bossDefeated = true;
        this.bossDown = true;
        this.clearBullets();
        this.strikes.forEach(s => s.beam.destroy());
        this.strikes = [];
        this.enemies.slice().forEach(e => { if (!e.dead && !(e instanceof UMBRAL.NexusCore)) e.die(); });
        this.pickups = this.pickups.filter(p => { if (p.code === 'u') { p.destroy(); return false; } return true; });
        this.player.invulnUntil = Math.max(this.player.invulnUntil, this.now + 4000);
        this.time.delayedCall(1300, () => {
            this.toast('¡NÚCLEO DESTRUIDO! Activa la terminal de desconexión', UMBRAL.CONFIG.COLORS.green);
            UMBRAL.Audio.play('victory');
        });
        this.updateObjective();
    }

    /* ======================================================================== PROGRESIÓN */

    /** Suma experiencia, muestra el texto flotante y gestiona la subida de nivel. */
    gainXp(amount, x, y, silent) {
        this.state.xpGained += amount;
        if (x !== null && x !== undefined && !silent) this.floatText(x, y - 10, '+' + amount + ' XP', UMBRAL.CONFIG.COLORS.yellow);
        const gains = UMBRAL.Progression.addXp(this.stats, amount);
        gains.forEach((g, i) => {
            this.time.delayedCall(i * 600, () => {
                this.player.hp = this.stats.maxHp;
                this.tutorialEvent('levelup', 'hud:xp');
                UMBRAL.Audio.play('levelup');
                this.fx.heal(this.player.x, this.player.y - 30);
                this.toast('¡SUBIDA DE NIVEL! Nivel ' + g.level + ' · ' + g.parts.map(p => p.text).join(' · ') + ' · Salud restaurada', UMBRAL.CONFIG.COLORS.yellow, g.parts[0].icon);
            });
        });
    }

    onGeneratorActivated() {
        this.state.generators++;
        this.gainXp(UMBRAL.CONFIG.XP.generator, this.player.x, this.player.y - 60);
        this.toast('Generador activado (' + this.state.generators + '/' + this.state.generatorsTotal + ')', UMBRAL.CONFIG.COLORS.yellow);
        this.updateObjective();
    }

    onObjectiveTerminal(data) {
        if (data.finishes) { this.completeLevel(); return; }
        this.state.objTerminal = true;
        this.updateObjective();
    }

    /** Recalcula el texto del objetivo y abre la salida cuando se cumplen todos los requisitos. */
    updateObjective() {
        const st = this.state, obj = this.level.objective, need = obj.need;
        let done = true;
        const parts = [];
        if (need.terminal) { if (!st.objTerminal) done = false; }
        if (need.datacore) { parts.push(st.datacore + '/' + need.datacore); if (st.datacore < need.datacore) done = false; }
        if (need.memory) { parts.push(st.memory + '/' + need.memory); if (st.memory < need.memory) done = false; }
        if (need.generators) { parts.push(st.generators + '/' + need.generators); if (st.generators < need.generators) done = false; }
        if (need.boss) { if (!st.bossDefeated) done = false; }
        if (st.isLab) done = true;
        if (done && !st.objectiveDone) {
            st.objectiveDone = true;
            if (this.exitDoor && !st.isLab) this.exitDoor.unlock();
        }
        if (st.isLab) st.objective = obj.text;
        else if (need.boss && st.bossDefeated) st.objective = 'Ejecuta la secuencia de desconexión en la terminal';
        else if (st.objectiveDone) st.objective = '¡Objetivo cumplido! Cruza la puerta de SALIDA';
        else st.objective = obj.text + (parts.length ? ' (' + parts.join(', ') + ')' : '');
    }

    /* ======================================================================== DIÁLOGOS Y MENSAJES */

    openDialog(title, text, onClose) {
        this.dialogOpen = true;
        this.dialogClose = onClose;
        this.state.dialog = { title, text: this.fmt(text) };
        this.physics.pause();
        this.player.anims.pause();
    }
    closeDialog() {
        this.dialogOpen = false;
        this.state.dialog = null;
        this.physics.resume();
        this.player.anims.resume();
        UMBRAL.Audio.play('ui');
        const cb = this.dialogClose; this.dialogClose = null;
        if (cb) cb();
    }

    /** Mensaje destacado en el HUD (se apilan y desaparecen solos). */
    toast(text, color, icon) {
        this.state.toasts.push({ text: this.fmt(text), color: color || UMBRAL.CONFIG.COLORS.text, icon, born: this.now });
    }

    /** Texto flotante en el mundo (daño, XP, avisos junto a la jugadora). */
    floatText(x, y, text, color) {
        const t = this.add.text(x, y, this.fmt(text), UMBRAL.UI.text(15, color)).setOrigin(0.5).setDepth(40);
        this.tweens.add({ targets: t, y: y - 34, alpha: 0, duration: 1100, ease: 'Cubic.out', onComplete: () => t.destroy() });
    }

    /** Sustituye {accion} por la tecla configurada (p. ej. {emp} → F). */
    fmt(text) {
        return String(text).replace(/\{(\w+)\}/g, (m, a) => UMBRAL.CONFIG.DEFAULT_KEYS[a] ? UMBRAL.Controls.label(a) : m);
    }

    /* ======================================================================== ESTADOS DE PARTIDA */

    /* ======================================================================== TUTORIAL GUIADO */
    /*
     * Sistema de explicaciones (entrenamiento y laboratorio). Hay dos modos:
     *   - CON PAUSA (laboratorio): se congela la acción, se oscurece la pantalla salvo el elemento
     *     resaltado y se espera a que el jugador continúe (ENTER / E / clic).
     *   - SIN PAUSA (entrenamiento): el juego sigue; un recuadro superior explica el elemento y un
     *     anillo amarillo lo rodea durante unos segundos. Se cierra solo (o con un clic).
     * Las explicaciones que dependen de un suceso ("callouts") se muestran solo la primera vez.
     */

    /** Registra una entidad con su letra de la leyenda para poder resaltarla. */
    tag(ch, col, obj) { this.tagged.push({ ch, col, obj }); }

    /** Rectángulo en coordenadas del mundo de cualquier entidad u objeto gráfico. */
    rectOf(obj) {
        if (!obj) return null;
        if (obj instanceof Phaser.Geom.Rectangle) return obj;
        if (obj.getBounds) return obj.getBounds();
        return null;
    }

    /**
     * Traduce el destino de una explicación a algo que el HUD sabe resaltar. Un destino puede ser:
     *   'player' · 'hud:<indicador>' · {near:'<letra>'} (el elemento de esa letra más cercano a la
     *   columna de referencia) · {cells:[c0,r0,c1,r1]} (zona del mapa) · un objeto/rectángulo del
     *   mundo · o una LISTA de cualquiera de ellos (p. ej. el interruptor y la barrera que apaga,
     *   o la moneda y el contador de monedas del HUD: el objeto y lo que se ve afectado).
     * Devuelve siempre una lista de {kind, rect|key, src}; si un objeto está vivo se guarda en `src`
     * para que el anillo lo siga mientras se mueve. `refCol` es la columna desde la que se busca.
     */
    resolveFocus(t, refCol) {
        if (!t) return null;
        if (Array.isArray(t)) { const l = [].concat(...t.map(x => this.resolveFocus(x, refCol) || [])); return l.length ? l : null; }
        if (refCol === undefined) refCol = Math.floor(this.player.x / this.TILE);
        if (t === 'player') return [{ kind: 'world', rect: this.player.getBounds(), src: this.player }];
        if (typeof t === 'string' && t.indexOf('hud:') === 0) return [{ kind: 'hud', key: t.slice(4) }];
        if (t.cells) {
            const T = this.TILE, c = t.cells;
            return [{ kind: 'world', rect: new Phaser.Geom.Rectangle(c[0] * T, c[1] * T, (c[2] - c[0] + 1) * T, (c[3] - c[1] + 1) * T) }];
        }
        if (t.near) {
            const cands = this.tagged.filter(x => x.ch === t.near && x.obj.active !== false && !x.obj.dead)
                .sort((a, b) => Math.abs(a.col - refCol) - Math.abs(b.col - refCol));
            const src = cands.length ? cands[0].obj : null;
            const r = src ? this.rectOf(src) : null;
            return r ? [{ kind: 'world', rect: Phaser.Geom.Rectangle.Clone(r), src }] : null;
        }
        const r = this.rectOf(t);
        return r ? [{ kind: 'world', rect: Phaser.Geom.Rectangle.Clone(r), src: (t.getBounds ? t : null) }] : null;
    }

    /**
     * Pide mostrar una explicación. `key` evita repetirla (null = siempre, para las estaciones).
     * `item.event` marca las explicaciones por suceso: en el laboratorio se espaciaron con un
     * tiempo de espera para no encadenar pausas; si no toca aún, no se marca como vista y podrá
     * aparecer la próxima vez que ocurra el suceso.
     */
    coach(key, item) {
        if (!this.tut || this.completed || this.player.dead) return;
        if (key) {
            if (this.coachSeen[key]) return;
            if (item.event && this.tut.cooldownMs && this.now - this.lastCoachEnd < this.tut.cooldownMs) return;
            this.coachSeen[key] = true;
        }
        // El destino se resuelve ahora (cuando ocurre el suceso) y no al mostrarla: si hay cola, la
        // jugadora ya podría haberse alejado del elemento y no se encontraría.
        item.focus0 = this.resolveFocus(item.target, item.col);
        // Sin pausa solo importa lo más reciente (lo anterior ya queda atrás): las pendientes caducadas se descartan.
        const isNonStop = item.nonStop !== undefined ? item.nonStop : !!this.tut.nonStop;
        if (isNonStop) this.coachQueue = this.coachQueue.filter(q => !(q.nonStop !== undefined ? q.nonStop : !!this.tut.nonStop));
        this.coachQueue.push(item);
        // Una explicación sin pausa no debe bloquear a otra: la visible se acorta, pero se deja leer
        // al menos ~3 s desde que apareció para que no parpadee.
        const cur = this.state.coach;
        if (cur && cur.nonStop) cur.until = Math.min(cur.until, Math.max(this.now + 300, cur.startedAt + 3200));
        if (!cur) this.nextCoach();
    }

    nextCoach() {
        const item = this.coachQueue.shift();
        if (!item) return;
        const nonStop = item.nonStop !== undefined ? item.nonStop : !!this.tut.nonStop;
        const text = this.fmt(item.text);
        this.state.coach = {
            title: item.title || '', text, target: item.target, focus: item.focus0 || this.resolveFocus(item.target), nonStop,
            // Sin pausa: dura según la longitud del texto (tiempo de lectura). Con pausa: no caduca.
            startedAt: this.now,
            until: this.now + Math.min(12000, Math.max(5500, text.length * 55)),
            readyAt: performance.now() + (item.minMs || 1100) // tiempo mínimo de lectura antes de continuar
        };
        this.state.tip = null;
        if (nonStop) return;
        if (!this.coachOpen) {
            this.coachOpen = true;
            this.physics.pause();
            this.player.anims.pause();
            UMBRAL.Audio.play('confirm', { volume: 0.5 });
        }
    }

    closeCoach() {
        const c = this.state.coach;
        if (!c) return;
        if (!c.nonStop && performance.now() < c.readyAt) return;
        if (!c.nonStop) UMBRAL.Audio.play('ui');
        this.state.coach = null;
        this.lastCoachEnd = this.now;
        if (this.coachQueue.length) { this.nextCoach(); return; }
        if (this.coachOpen) {
            this.coachOpen = false;
            this.physics.resume();
            this.player.anims.resume();
        }
    }

    /** Cada fotograma: mantiene el anillo sobre su objetivo y cierra las explicaciones sin pausa vencidas. */
    updateCoach() {
        const c = this.state.coach;
        if (!c || !c.nonStop) return;
        if (c.focus) {
            // El anillo sigue a los objetos que se mueven; si un objeto desaparece se deja de resaltar.
            c.focus = c.focus.filter(f => !f.src || (f.src.active !== false && !f.src.dead));
            c.focus.forEach(f => { if (f.src) { const r = this.rectOf(f.src); if (r) f.rect = r; } });
            if (!c.focus.length) c.focus = null;
        }
        if (this.now > c.until) this.closeCoach();
    }

    /** Suceso del juego que, en el tutorial, dispara su explicación (una sola vez). */
    tutorialEvent(key, target) {
        if (!this.tut || !key) return;
        const c = this.tut.callouts[key];
        if (!c) return;
        this.coach(key, { title: c.title, text: c.text, target: target || c.focus, event: true });
    }

    /** Punto seguro de reaparición en la estación del tutorial (sobre el suelo de esa columna). */
    setSafePoint(col) {
        const T = this.TILE;
        const r0 = Math.max(0, Math.floor(this.player.y / T) - 2);
        for (let r = r0; r < this.rows; r++) {
            if (this.isSolidAt(col * T + T / 2, r * T + 2) && !this.isSolidAt(col * T + T / 2, r * T - T + 2)) {
                this.checkpoint = { x: col * T + T / 2, y: r * T };
                return;
            }
        }
    }

    /** Icono de configuración del HUD: abre Opciones y, al cerrarlas, vuelve directamente al juego. */
    openSettings() {
        if (this.completed || this.player.dead) return;
        this.scene.pause();
        this.scene.launch('Options', { from: 'Game', level: this.levelId });
    }

    pauseGame() {
        UMBRAL.Audio.play('ui');
        this.scene.pause();
        this.scene.launch('Pause', { level: this.levelId });
    }

    onPlayerDeath() {
        if (this.completed) return; // si el nivel ya está completado no se muestra la derrota
        this.state.prompt = null;
        this.clearBullets();
        this.time.delayedCall(1300, () => {
            UMBRAL.Audio.stopMusic();
            UMBRAL.Audio.play('defeat');
            this.scene.pause();
            this.scene.launch('Result', { victory: false, level: this.levelId, hasCheckpoint: true });
        });
    }

    /** Opción "Reintentar desde el punto de control" de la pantalla de derrota. */
    respawnAtCheckpoint() {
        this.player.body.setAllowGravity(true);
        this.player.respawn(this.checkpoint.x, this.checkpoint.y);
        this.cameras.main.flash(250, 60, 255, 160);
        this.fx.heal(this.player.x, this.player.y - 30);
        UMBRAL.Audio.playMusic(this.level.music, true);
        this.toast('Señal restablecida en el punto de control', UMBRAL.CONFIG.COLORS.green);
    }

    /** Victoria: guarda el progreso y muestra la pantalla de resultados. */
    completeLevel() {
        if (this.completed || this.player.dead) return;
        this.completed = true;
        const st = this.state;
        this.player.frozen = true;
        this.player.body.setVelocity(0, 0);
        st.prompt = null;
        if (st.isLab) { UMBRAL.UI.fadeTo(this, 'Menu'); this.scene.stop('HUD'); return; }
        UMBRAL.Audio.stopMusic();
        UMBRAL.Audio.play('victory');
        this.cameras.main.flash(400, 255, 255, 255);
        this.tweens.add({ targets: this.player, alpha: 0, y: this.player.y - 20, duration: 700 });

        const id = this.levelId;
        const p = UMBRAL.Save.getProgress();
        p.stats = this.stats;
        p.coins = st.bankCoins + st.coins;
        p.potions = st.potions;
        if (p.completed.indexOf(id) === -1) p.completed.push(id);
        p.unlocked = Math.max(p.unlocked, Math.min(5, id + 1));
        p.current = Math.min(5, id + 1);
        if (id === 5) p.finished = true;
        // La historia del nivel y la transición siguiente quedan registradas en el Archivo
        // aunque el jugador salte las secuencias.
        [this.level.story, this.level.next].forEach(sq => { if (sq && p.storySeen.indexOf(sq) === -1) p.storySeen.push(sq); });
        UMBRAL.Save.saveProgress(p);

        const summary = {
            coins: st.coins, energy: st.energy, memory: st.memory, kills: st.kills, xp: st.xpGained,
            level: this.stats.level, time: Math.round((this.now - st.startTime) / 1000)
        };
        this.time.delayedCall(1100, () => {
            this.scene.pause();
            this.scene.launch('Result', { victory: true, level: id, summary });
        });
    }
};
