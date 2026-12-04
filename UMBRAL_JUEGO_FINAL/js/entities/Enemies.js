/**
 * Enemies.js — Enemigos de NEXUS.
 *
 * Todos heredan de Enemy, que aporta: vida, daño por contacto, aturdimiento por EMP,
 * estado de alerta (icono "!" y sonido), retroceso al recibir golpes y muerte con explosión
 * y experiencia. Cada subclase implementa `think(time, delta, player)` con su comportamiento:
 *
 *  Drone        patrulla en el aire → detecta → se coloca sobre la jugadora y dispara.
 *  SecurityCam  barre un cono de visión; si ve a la jugadora activa la alarma del sector.
 *  Turret       fija en el suelo; dispara en horizontal cuando la jugadora está en su línea.
 *  Guard        patrulla sin caer por los bordes; persigue y ataca cuerpo a cuerpo con aviso.
 *  AdvDrone     persigue volando y realiza embestidas con un aviso previo.
 *  Spider       patrulla rápida; salta hacia la jugadora.
 *  NexusCore    jefe final con escudo (solo el EMP lo abre) y tres fases de ataque.
 *
 * Los multiplicadores de dificultad del nivel (vida, velocidad, cadencia, daño) se aplican aquí.
 */
UMBRAL.Enemy = class Enemy extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y, key, cfg) {
        super(scene, x, y, key);
        scene.add.existing(this);
        scene.physics.add.existing(this);
        const d = scene.level.difficulty;
        this.cfg = cfg;
        this.diff = d;
        this.maxHp = Math.max(1, Math.round(cfg.hp * d.hp));
        this.hp = this.maxHp;
        this.contactDamage = Math.round((cfg.contact || 0) * d.contact);
        this.xpValue = cfg.xp || 10;
        this.flying = !!cfg.flying;
        this.electronic = cfg.electronic !== false; // el EMP les causa daño además de aturdir
        this.stunnedUntil = 0;
        this.alertUntil = 0;
        this.dead = false;
        this.home = { x, y };
        this.dir = -1;
        this.setDepth(15);
        if (this.flying) this.body.setAllowGravity(false);
        this.alertIcon = scene.add.image(x, y - 40, 'alert').setVisible(false).setDepth(30);
    }

    get stunned() { return this.scene.now < this.stunnedUntil; }
    get alerted() { return this.scene.now < this.alertUntil; }

    /** Entra en alerta: icono de advertencia y sonido (solo al pasar de calma a alerta). */
    alert(ms) {
        const now = this.scene.now;
        if (!this.alerted) {
            UMBRAL.Audio.play('alarm', { volume: 0.25 });
            this.alertIcon.setVisible(true).setScale(1.4);
            this.scene.tweens.add({ targets: this.alertIcon, scale: 1, duration: 200 });
        }
        this.alertUntil = Math.max(this.alertUntil, now + (ms || 3000));
    }

    stun(ms) {
        this.stunnedUntil = this.scene.now + ms;
        this.wasStunned = true;
        this.setTint(0x66ccff);
    }

    hurt(dmg, fromX) {
        if (this.dead) return;
        this.hp -= dmg;
        this.setTintFill(0xffffff);
        this.scene.time.delayedCall(80, () => { if (!this.dead) { this.clearTint(); if (this.stunned) this.setTint(0x66ccff); } });
        this.scene.fx.spark(this.x, this.y, 0xffffff);
        UMBRAL.Audio.play('hit', { volume: 0.7 });
        if (!this.flying && fromX !== undefined && this.body) this.body.setVelocityX((this.x > fromX ? 1 : -1) * 140);
        this.alert(4000);
        if (this.hp <= 0) this.die();
    }

    die() {
        if (this.dead) return;
        this.dead = true;
        this.alertIcon.destroy();
        this.body.enable = false;
        this.scene.onEnemyKilled(this);
        this.scene.fx.explode(this.x, this.y);
        UMBRAL.Audio.play(this.cfg.big ? 'explode' : 'kill');
        this.scene.tweens.add({ targets: this, alpha: 0, scale: this.scale * 1.3, duration: 260, onComplete: () => this.destroy() });
    }

    /** Llamado por GameScene en cada fotograma. */
    tick(time, delta, player) {
        if (this.dead) return;
        if (this.stunned) {
            // Aturdido: no ataca; los voladores pierden altura poco a poco.
            // Los voladores aturdidos caen al suelo (allí se pueden golpear); los anclados no se mueven.
            if (this.anchored) this.body.setVelocity(0, 0);
            else if (this.flying) this.body.setVelocity(this.body.velocity.x * 0.85, 120);
            else this.body.setVelocityX(this.body.velocity.x * 0.9);
            this.alertIcon.setVisible(false);
        } else {
            if (this.wasStunned) { this.wasStunned = false; this.clearTint(); }
            this.think(time, delta, player);
            this.alertIcon.setVisible(this.alerted);
        }
        this.alertIcon.setPosition(this.x, this.y - this.displayHeight / 2 - 14);
    }

    think() { }

    /** Distancia y diferencias respecto a la jugadora (centro del cuerpo). */
    rel(player) {
        const dx = player.x - this.x, dy = (player.y - 28) - this.y;
        return { dx, dy, dist: Math.hypot(dx, dy) };
    }

    /** ¿Hay suelo delante? Evita que los enemigos terrestres caigan por los bordes. */
    groundAhead(dir) {
        const footY = this.body.bottom + 4;
        const x = dir > 0 ? this.body.right + 4 : this.body.left - 4;
        return this.scene.isSolidAt(x, footY);
    }
};

/* ------------------------------------------------------------------ Dron de vigilancia */
UMBRAL.Drone = class Drone extends UMBRAL.Enemy {
    constructor(scene, x, y) {
        super(scene, x, y, 'drone0', { hp: 2, contact: 12, xp: 15, flying: true });
        this.body.setSize(36, 28);
        this.nextShot = 0;
        this.shotFrameUntil = 0;
    }
    think(time, delta, player) {
        const r = this.rel(player);
        const sp = this.diff.speed;
        if (!player.dead && r.dist < 240) this.alert(2500);
        if (this.alerted && !player.dead) {
            // Se coloca por encima de la jugadora, manteniendo distancia, y dispara.
            const tx = player.x - Math.sign(r.dx || 1) * 90, ty = player.y - 150;
            this.body.setVelocity(Phaser.Math.Clamp((tx - this.x) * 2, -110 * sp, 110 * sp), Phaser.Math.Clamp((ty - this.y) * 2, -90, 90));
            if (time > this.nextShot && r.dist < 380) {
                this.nextShot = time + 1900 / this.diff.fire;
                this.shotFrameUntil = time + 250;
                this.scene.fireBullet(this.x, this.y + 6, player.x, player.y - 28, 190, 10);
            }
            this.setFlipX(r.dx < 0);
        } else {
            if (Math.abs(this.x - this.home.x) > 96) this.dir = this.x > this.home.x ? -1 : 1;
            this.body.setVelocity(this.dir * 55 * sp, (this.home.y - this.y) * 2);
            this.setFlipX(this.dir < 0);
        }
        this.setTexture(time < this.shotFrameUntil ? 'drone2' : (this.alerted ? 'drone1' : 'drone0'));
        this.y += Math.sin(time / 300 + this.home.x) * 0.25;
    }
};

/* ------------------------------------------------------------------ Cámara de seguridad */
UMBRAL.SecurityCam = class SecurityCam extends UMBRAL.Enemy {
    constructor(scene, x, y) {
        super(scene, x, y, 'camera0', { hp: 2, contact: 0, xp: 10, flying: true });
        this.body.setImmovable(true);
        this.anchored = true;
        this.cone = scene.add.graphics().setDepth(5);
        this.range = 250;
        this.halfAngle = Phaser.Math.DegToRad(17);
        this.seeing = false;
    }
    think(time, delta, player) {
        // Barrido del cono entre -45° y +45° respecto a la vertical.
        const ang = Math.PI / 2 + Math.sin(time / 1100 + this.home.x) * Phaser.Math.DegToRad(45);
        const r = this.rel(player);
        const pa = Math.atan2(r.dy, r.dx);
        this.seeing = !player.dead && r.dist < this.range && Math.abs(Phaser.Math.Angle.Wrap(pa - ang)) < this.halfAngle;
        if (this.seeing) { this.scene.raiseAlarm(this); this.alert(1500); }
        this.setTexture(this.seeing || this.alerted ? 'camera1' : 'camera0');
        this.setFlipX(Math.cos(ang) < 0);
        this.drawCone(ang, this.seeing ? 0xff3355 : 0xffe14d, this.seeing ? 0.35 : 0.16);
    }
    drawCone(ang, color, alpha) {
        const g = this.cone, ox = this.x, oy = this.y + 10;
        g.clear();
        g.fillStyle(color, alpha);
        g.beginPath();
        g.moveTo(ox, oy);
        g.lineTo(ox + Math.cos(ang - this.halfAngle) * this.range, oy + Math.sin(ang - this.halfAngle) * this.range);
        g.lineTo(ox + Math.cos(ang + this.halfAngle) * this.range, oy + Math.sin(ang + this.halfAngle) * this.range);
        g.closePath();
        g.fillPath();
    }
    tick(time, delta, player) {
        super.tick(time, delta, player);
        if (this.stunned && !this.dead) this.cone.clear();
        if (this.body) this.body.setVelocity(0, 0);
        if (!this.dead) this.setPosition(this.home.x, this.home.y);
    }
    die() { this.cone.destroy(); super.die(); }
};

/* ------------------------------------------------------------------ Torreta defensiva */
UMBRAL.Turret = class Turret extends UMBRAL.Enemy {
    constructor(scene, x, y) {
        super(scene, x, y, 'turret0', { hp: 4, contact: 10, xp: 25, flying: true });
        this.setOrigin(0.5, 1);
        this.body.setSize(34, 36).setOffset(6, this.height - 36);
        this.body.setImmovable(true);
        this.anchored = true;
        this.nextShot = 0;
        this.fireUntil = 0;
    }
    think(time, delta, player) {
        const r = this.rel(player);
        const face = r.dx < 0 ? -1 : 1;
        this.setFlipX(face < 0);
        const inLine = Math.abs(r.dx) < 400 && Math.abs(player.y - 20 - (this.y - 20)) < 70 && !player.dead;
        if (inLine) this.alert(1500);
        const rate = (this.scene.alarmActive() ? 1100 : 1700) / this.diff.fire;
        if (inLine && time > this.nextShot) {
            this.nextShot = time + rate;
            this.fireUntil = time + 200;
            this.scene.fireBullet(this.x + face * 24, this.y - 24, this.x + face * 400, this.y - 24, 250, 12);
        }
        this.setTexture(time < this.fireUntil ? 'turret1' : 'turret0');
        // turret1 es más ancho (incluye el rayo): se desplaza el origen para no "saltar".
        this.setOrigin(time < this.fireUntil ? (face > 0 ? 0.2 : 0.8) : 0.5, 1);
        this.body.setVelocity(0, 0);
    }
};

/* ------------------------------------------------------------------ Guardia robótico */
UMBRAL.Guard = class Guard extends UMBRAL.Enemy {
    constructor(scene, x, y) {
        super(scene, x, y, 'guard0', { hp: 5, contact: 10, xp: 35, electronic: true });
        this.setOrigin(0.5, 1);
        this.body.setSize(26, 52).setOffset((this.width - 26) / 2, this.height - 52);
        this.state = 'patrol';
        this.stateUntil = 0;
        this.nextAttack = 0;
    }
    think(time, delta, player) {
        const r = this.rel(player);
        const sp = this.diff.speed;
        const sees = !player.dead && Math.abs(r.dx) < 260 && Math.abs(player.y - this.y) < 70;
        if (sees) this.alert(2500);
        if (this.state === 'windup') {
            this.body.setVelocityX(0);
            if (time > this.stateUntil) {
                // Golpe: daña si la jugadora sigue al alcance delante del guardia.
                this.state = 'strike'; this.stateUntil = time + 280;
                this.clearTint();
                this.setTexture('guard2');
                const front = (player.x - this.x) * this.dir;
                if (front > -10 && front < 70 && Math.abs(player.y - this.y) < 50) player.takeDamage(18 * this.diff.contact, this.x);
                UMBRAL.Audio.play('attack', { volume: 0.4, detune: -600 });
            }
            return;
        }
        if (this.state === 'strike') {
            this.body.setVelocityX(0);
            if (time > this.stateUntil) { this.state = 'patrol'; this.setTexture('guard0'); }
            return;
        }
        let speed = 45 * sp;
        if (this.alerted && !player.dead) {
            this.dir = r.dx < 0 ? -1 : 1;
            speed = 105 * sp;
            if (Math.abs(r.dx) < 48 && Math.abs(player.y - this.y) < 50 && time > this.nextAttack) {
                this.state = 'windup'; this.stateUntil = time + 330; this.nextAttack = time + 1300;
                // Aviso: se ilumina en naranja durante toda la preparación del golpe.
                this.setTexture('guard1'); this.setTintFill(0xffaa33);
                this.scene.tutorialEvent('guard_windup', this);
                return;
            }
        }
        if (this.body.blocked.left) this.dir = 1;
        if (this.body.blocked.right) this.dir = -1;
        if (this.body.blocked.down && !this.groundAhead(this.dir)) {
            if (this.alerted) speed = 0; else this.dir *= -1;
        }
        this.body.setVelocityX(this.dir * speed);
        this.setFlipX(this.dir < 0);
        this.setTexture(this.alerted ? 'guard1' : 'guard0');
    }
};

/* ------------------------------------------------------------------ Dron avanzado */
UMBRAL.AdvDrone = class AdvDrone extends UMBRAL.Enemy {
    constructor(scene, x, y) {
        super(scene, x, y, 'adrone0', { hp: 3, contact: 16, xp: 40, flying: true });
        this.body.setSize(40, 26);
        this.mode = 'hover';
        this.modeUntil = 0;
        this.nextDash = 0;
    }
    think(time, delta, player) {
        const r = this.rel(player);
        const sp = this.diff.speed;
        if (!player.dead && r.dist < 320) this.alert(3000);
        if (!this.alerted || player.dead) {
            if (Math.abs(this.x - this.home.x) > 120) this.dir = this.x > this.home.x ? -1 : 1;
            this.body.setVelocity(this.dir * 70 * sp, (this.home.y - this.y) * 2);
            this.setTexture('adrone0'); this.setFlipX(this.dir < 0); this.mode = 'hover';
            return;
        }
        if (this.mode === 'prep') {
            // Aviso de embestida: se detiene y parpadea.
            this.body.setVelocity(0, 0);
            this.setAlpha(Math.floor(time / 70) % 2 ? 0.5 : 1);
            if (time > this.modeUntil) {
                this.mode = 'dash'; this.modeUntil = time + 480; this.setAlpha(1);
                const a = Math.atan2(r.dy, r.dx);
                this.body.setVelocity(Math.cos(a) * 380 * sp, Math.sin(a) * 380 * sp);
                UMBRAL.Audio.play('attack', { volume: 0.4, detune: 400 });
            }
            this.setTexture('adrone2');
            return;
        }
        if (this.mode === 'dash') {
            this.setTexture('adrone1');
            this.setFlipX(this.body.velocity.x < 0);
            if (time > this.modeUntil || this.body.blocked.down || this.body.blocked.left || this.body.blocked.right) {
                this.mode = 'hover'; this.nextDash = time + 2600 / this.diff.fire;
            }
            return;
        }
        // Persecución: se acerca a una posición diagonal sobre la jugadora.
        const tx = player.x - Math.sign(r.dx || 1) * 140, ty = player.y - 120;
        this.body.setVelocity(Phaser.Math.Clamp((tx - this.x) * 2.2, -140 * sp, 140 * sp), Phaser.Math.Clamp((ty - this.y) * 2.2, -120, 120));
        this.setFlipX(r.dx < 0);
        this.setTexture('adrone0');
        if (time > this.nextDash && r.dist < 300) { this.mode = 'prep'; this.modeUntil = time + 450; }
    }
};

/* ------------------------------------------------------------------ Enemigo tipo araña */
UMBRAL.Spider = class Spider extends UMBRAL.Enemy {
    constructor(scene, x, y) {
        super(scene, x, y, 'spider0', { hp: 2, contact: 12, xp: 20 });
        this.setOrigin(0.5, 1);
        this.body.setSize(34, 24).setOffset((this.width - 34) / 2, this.height - 24);
        this.nextLeap = 0;
    }
    think(time, delta, player) {
        const r = this.rel(player);
        const sp = this.diff.speed;
        const ground = this.body.blocked.down;
        if (!player.dead && Math.abs(r.dx) < 210 && Math.abs(player.y - this.y) < 90) this.alert(2000);
        if (ground && this.alerted && time > this.nextLeap && !player.dead) {
            this.nextLeap = time + 1500 / this.diff.fire;
            this.dir = r.dx < 0 ? -1 : 1;
            this.body.setVelocity(this.dir * 190 * sp, -360);
            UMBRAL.Audio.play('jump', { volume: 0.25, detune: 700 });
        } else if (ground) {
            if (this.body.blocked.left) this.dir = 1;
            if (this.body.blocked.right) this.dir = -1;
            if (!this.groundAhead(this.dir)) this.dir *= -1;
            this.body.setVelocityX(this.dir * (this.alerted ? 40 : 70) * sp);
        }
        this.setTexture(!ground || this.alerted ? 'spider1' : 'spider0');
        this.setFlipX(this.dir > 0);
    }
    die() {
        this.setTexture('spider2');
        super.die();
    }
};

/* ------------------------------------------------------------------ Jefe: Núcleo NEXUS */
UMBRAL.NexusCore = class NexusCore extends UMBRAL.Enemy {
    constructor(scene, x, y) {
        super(scene, x, y, 'boss', { hp: 34, contact: 15, xp: 300, flying: true, big: true });
        this.maxHp = 34; this.hp = 34;      // vida fija: la dificultad del jefe se controla con sus fases
        this.body.setCircle(48, this.width / 2 - 48, this.height / 2 - 48);
        this.body.setImmovable(true);
        this.awake = false;
        this.shieldDownUntil = 0;
        this.nextBurst = 0; this.nextAimed = 0; this.nextSummon = 0; this.nextStrike = 0;
        this.nextShield = 0;        // próximo escudo temporal que aparecerá para la jugadora
        this.dronesBefore = 0;      // drones vivos en el fotograma anterior (para dar respiro entre oleadas)
        this.shield = scene.add.image(x, y, 'glow').setDepth(16).setTint(0x3ff4ff);
        this.shield.setDisplaySize(170, 170);
        this.strikes = [];
        this.lastShieldMsg = 0;
    }
    get shielded() { return this.scene.now > this.shieldDownUntil; }
    get phase() { const f = this.hp / this.maxHp; return f > 0.66 ? 1 : (f > 0.33 ? 2 : 3); }

    /** El EMP cercano derriba el escudo durante 5 s. */
    breakShield() {
        if (this.dead) return;
        this.shieldDownUntil = this.scene.now + 5000;
        this.scene.toast('¡ESCUDO DEL NÚCLEO CAÍDO! ¡ATACA AHORA!', UMBRAL.CONFIG.COLORS.yellow);
        UMBRAL.Audio.play('boss');
        this.scene.cameras.main.shake(200, 0.008);
    }
    stun() { /* el núcleo no se aturde: el EMP solo rompe el escudo */ }

    hurt(dmg, fromX) {
        if (this.dead || !this.awake) return;
        if (this.shielded) {
            this.scene.fx.spark(this.x, this.y, 0x3ff4ff);
            UMBRAL.Audio.play('impact', { volume: 0.6 });
            if (this.scene.now - this.lastShieldMsg > 2500) {
                this.lastShieldMsg = this.scene.now;
                this.scene.floatText(this.x, this.y - 80, 'ESCUDO ACTIVO: usa el EMP ({emp})', UMBRAL.CONFIG.COLORS.cyan);
            }
            return;
        }
        super.hurt(dmg, fromX);
    }

    think(time, delta, player) {
        if (!this.awake) {
            if (player.x > this.scene.TILE * 62) {
                this.awake = true;
                this.scene.toast('NEXUS: «PROTOCOLO DE DEFENSA FINAL ACTIVADO»', UMBRAL.CONFIG.COLORS.red);
                this.nextBurst = time + 1500; this.nextAimed = time + 3000; this.nextSummon = time + 8000; this.nextStrike = time + 5000;
                this.nextShield = time + 14000;
                UMBRAL.Audio.play('boss');
            }
            this.shield.setPosition(this.x, this.y);
            return;
        }
        // Movimiento: vaivén horizontal (un ciclo cada ~9,4 s, como en la primera versión) y flotación.
        this.x = this.home.x + Math.sin(time / 1500) * 210;
        this.y = this.home.y + Math.sin(time / 700) * 12;
        const ph = this.phase;
        const f = this.diff.fire;
        if (!player.dead) {
            if (time > this.nextBurst) {
                // Proyectiles por ráfaga: 10 en la fase 1; en las fases 2 y 3 se lanzan algo menos
                // (9 y 11, frente a 10 y 14 de la primera versión) para poder avanzar entre ráfagas.
                const n = ph === 1 ? 10 : (ph === 2 ? 9 : 11);
                for (let i = 0; i < n; i++) {
                    const a = (i / n) * Math.PI * 2 + time / 900;
                    this.scene.fireBullet(this.x, this.y, this.x + Math.cos(a) * 100, this.y + Math.sin(a) * 100, 140, 12, 'bullet_boss');
                }
                UMBRAL.Audio.play('shoot', { volume: 0.5, detune: -500 });
                this.nextBurst = time + (ph === 1 ? 2700 : (ph === 2 ? 2900 : 2500)) / f;
            }
            if (ph >= 2 && time > this.nextAimed) {
                for (let k = -0.5; k <= 0.5; k++) {
                    const a = Math.atan2(player.y - 28 - this.y, player.x - this.x) + k * 0.25;
                    this.scene.fireBullet(this.x, this.y, this.x + Math.cos(a) * 100, this.y + Math.sin(a) * 100, 230, 14, 'bullet_boss');
                }
                this.nextAimed = time + 2400 / f;
            }
            // Drones de refuerzo (fases 2 y 3). Cuando la jugadora acaba con todos los que había,
            // NEXUS espera unos segundos antes de enviar más: así hay un respiro entre oleadas.
            const dronesNow = this.scene.countAlive(UMBRAL.Drone);
            if (this.dronesBefore > 0 && dronesNow === 0) this.nextSummon = Math.max(this.nextSummon, time + 9000);
            this.dronesBefore = dronesNow;
            if (ph >= 2 && time > this.nextSummon) {
                this.nextSummon = time + 11000;
                if (dronesNow < 2) {
                    this.scene.spawnEnemy('d', this.x + Phaser.Math.Between(-120, 120), this.y + 40).alert(10000);
                    this.scene.toast('NEXUS despliega un dron', UMBRAL.CONFIG.COLORS.red);
                }
            }
            // Escudos temporales para la jugadora: esporádicos (cada 26-34 s) y de uno en uno.
            if (time > this.nextShield) {
                this.nextShield = time + Phaser.Math.Between(26000, 34000);
                this.scene.spawnShieldPickup();
            }
            if (ph === 3 && time > this.nextStrike) {
                this.nextStrike = time + 4600 / f;
                this.scene.laserStrike(player.x);
            }
        }
        // Escudo visible (cian) o caído (parpadeo rojo del núcleo expuesto).
        this.shield.setPosition(this.x, this.y);
        this.shield.setVisible(this.shielded);
        this.shield.setAlpha(0.45 + Math.sin(time / 120) * 0.15);
        if (!this.shielded) this.setTint(Math.floor(time / 120) % 2 ? 0xffffff : 0xff8899); else this.clearTint();
    }
    die() {
        this.shield.destroy();
        // Cadena de explosiones antes de desaparecer. Se guardan escena y posición en variables
        // locales porque el sprite se destruye antes de que terminen los temporizadores.
        const sc = this.scene, bx = this.x, by = this.y;
        for (let i = 0; i < 8; i++) {
            sc.time.delayedCall(i * 140, () => {
                sc.fx.explode(bx + Phaser.Math.Between(-90, 90), by + Phaser.Math.Between(-40, 40));
                UMBRAL.Audio.play('explode', { volume: 0.7 });
            });
        }
        sc.cameras.main.shake(900, 0.012);
        super.die();
        sc.onBossDefeated();
    }
};
