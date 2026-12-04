/**
 * Player.js — La protagonista (ECO).
 *
 * Responsabilidades:
 *  - Movimiento con aceleración/frenado (resbala sobre hielo), salto con "coyote time",
 *    salto memorizado y altura variable (soltar el botón corta el salto).
 *  - Acciones: ataque cuerpo a cuerpo, pulso EMP con recarga, uso de pociones.
 *  - Salud, invulnerabilidad temporal tras recibir daño, escudo temporal y muerte.
 *  - Selección de la animación adecuada según el estado (prioridad: muerte > daño > acción >
 *    aire > aterrizaje > correr/reposo).
 * La interacción con objetos (tecla E) la resuelve GameScene porque necesita conocer el entorno.
 */
UMBRAL.Player = class Player extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y, stats) {
        super(scene, x, y, 'player', 0);
        scene.add.existing(this);
        scene.physics.add.existing(this);
        const P = UMBRAL.CONFIG.PLAYER;
        this.P = P;
        this.setOrigin(0.5, 1);
        // Caja de colisión ajustada al cuerpo (el fotograma de 96×80 incluye espacio para efectos).
        this.body.setSize(24, 54).setOffset(36, 26);
        this.setDepth(20);
        this.body.setMaxVelocity(P.speed * 2, 900);

        this.stats = stats;           // referencia compartida con GameScene (nivel, XP, daño...)
        this.hp = stats.maxHp;
        this.facing = 1;
        this.dead = false;
        this.frozen = false;          // bloqueado durante diálogos o al completar el nivel
        this.invulnUntil = 0;
        this.shieldUntil = 0;
        this.empReadyAt = 0;
        this.attackReadyAt = 0;
        this.actionUntil = 0;         // durante una acción (ataque, EMP) no se cambia la animación
        this.hurtUntil = 0;
        this.landUntil = 0;
        this.lastGround = 0;
        this.jumpBufferUntil = 0;
        this.jumpCut = false;
        this.wasOnGround = false;
        this.prevVy = 0;
        this.play('p_idle');
    }

    get onGround() { return this.body.blocked.down || this.body.touching.down; }

    update(time, controls) {
        if (this.dead) return;
        const body = this.body;
        const P = this.P;

        if (this.frozen) {
            body.setAccelerationX(0);
            body.setVelocityX(0);
            if (this.onGround && time > this.actionUntil) this.play('p_idle', true);
            return;
        }

        // ---------- Movimiento horizontal ----------
        const onGround = this.onGround;
        const onIce = onGround && this.scene.isOnIce(this);
        const dir = (controls.isDown('right') ? 1 : 0) - (controls.isDown('left') ? 1 : 0);
        const maxSpeed = P.speed * this.stats.speedMul;
        body.setMaxVelocityX ? body.setMaxVelocityX(maxSpeed) : body.maxVelocity.set(maxSpeed, 900);
        const accel = onGround ? (onIce ? P.accel * 0.35 : P.accel) : P.airAccel;
        // Al cambiar de sentido se aplica aceleración extra para que el control sea más preciso.
        const turning = dir !== 0 && Math.sign(body.velocity.x) === -dir && !onIce;
        body.setAccelerationX(dir * accel * (turning ? 2 : 1));
        body.setDragX(onIce ? P.iceDrag : (onGround ? P.drag : P.drag * 0.35));
        if (dir !== 0 && time > this.actionUntil) this.facing = dir;
        this.setFlipX(this.facing < 0);

        // ---------- Salto ----------
        if (onGround) this.lastGround = time;
        if (controls.justDown('jump')) this.jumpBufferUntil = time + P.bufferMs;
        const canJump = onGround || (time - this.lastGround < P.coyoteMs);
        // Solo se impide un segundo salto mientras se sube por el aire. Sobre un ascensor o una
        // plataforma que sube, la jugadora "sube" a la velocidad de la plataforma pero está apoyada,
        // así que debe poder saltar igualmente (antes la velocidad vertical negativa lo impedía).
        if (this.jumpBufferUntil > time && canJump && (onGround || body.velocity.y >= -50)) {
            body.setVelocityY(-P.jump);
            this.jumpBufferUntil = 0;
            this.lastGround = -9999;
            this.jumpCut = false;
            UMBRAL.Audio.play('jump', { volume: 0.6 });
            this.scene.fx.dust(this.x, this.y);
        }
        // Altura variable: si se suelta el botón mientras sube, se recorta el impulso una vez.
        if (!controls.isDown('jump') && body.velocity.y < -180 && !this.jumpCut) {
            body.setVelocityY(body.velocity.y * 0.5);
            this.jumpCut = true;
        }

        // ---------- Aterrizaje ----------
        if (onGround && !this.wasOnGround && this.prevVy > 260) {
            this.landUntil = time + 160;
            UMBRAL.Audio.play('land', { volume: 0.5 });
            this.scene.fx.dust(this.x, this.y, 8);
        }
        this.wasOnGround = onGround;
        this.prevVy = body.velocity.y;

        // ---------- Acciones ----------
        if (controls.justDown('attack')) this.tryAttack(time);
        if (controls.justDown('emp')) this.tryEmp(time);
        if (controls.justDown('potion')) this.tryPotion();

        // ---------- Parpadeo de invulnerabilidad ----------
        if (time < this.invulnUntil) this.setAlpha(Math.floor(time / 80) % 2 ? 0.35 : 1);
        else this.setAlpha(1);

        this.updateAnimation(time, onGround);
    }

    updateAnimation(time, onGround) {
        if (time < this.hurtUntil) return this.play('p_hurt', true);
        if (time < this.actionUntil) return;
        if (!onGround) return this.play(this.body.velocity.y < 0 ? 'p_jump' : 'p_fall', true);
        if (time < this.landUntil) return this.play('p_land', true);
        if (Math.abs(this.body.velocity.x) > 30) return this.play('p_run', true);
        this.play('p_idle', true);
    }

    tryAttack(time) {
        if (time < this.attackReadyAt) return;
        this.attackReadyAt = time + this.P.attackCooldownMs;
        this.actionUntil = time + 260;
        this.play('p_attack', true);
        UMBRAL.Audio.play('attack', { volume: 0.6 });
        this.scene.playerAttack(this);
    }

    tryEmp(time) {
        if (time < this.empReadyAt) {
            const s = Math.ceil((this.empReadyAt - time) / 1000);
            this.scene.floatText(this.x, this.y - 70, 'EMP recargando: ' + s + ' s', UMBRAL.CONFIG.COLORS.dim);
            return;
        }
        this.empReadyAt = time + this.P.empCooldownMs;
        this.actionUntil = time + 380;
        this.play('p_emp', true);
        this.scene.triggerEmp(this);
    }

    tryPotion() {
        const st = this.scene.state;
        if (st.potions <= 0) { this.scene.floatText(this.x, this.y - 70, 'Sin pociones', UMBRAL.CONFIG.COLORS.red); return; }
        if (this.hp >= this.stats.maxHp) { this.scene.floatText(this.x, this.y - 70, 'Salud completa', UMBRAL.CONFIG.COLORS.dim); return; }
        st.potions -= 1;
        this.heal(40);
        this.scene.tutorialEvent('potionUse', 'hud:hp');
        this.actionUntil = this.scene.now + 300;
        this.play('p_heal', true);
    }

    heal(amount) {
        const before = this.hp;
        this.hp = Math.min(this.stats.maxHp, this.hp + amount);
        UMBRAL.Audio.play('heal');
        this.scene.fx.heal(this.x, this.y - 30);
        this.scene.floatText(this.x, this.y - 70, '+' + (this.hp - before) + ' SALUD', UMBRAL.CONFIG.COLORS.green);
    }

    /** Recibe daño desde una posición (para el retroceso). Devuelve true si el daño se aplicó. */
    takeDamage(amount, fromX, opts) {
        const time = this.scene.now;
        if (this.dead || this.frozen) return false;
        if (time < this.invulnUntil && !(opts && opts.ignoreInvuln)) return false;
        if (time < this.shieldUntil) {
            this.scene.fx.spark(this.x, this.y - 30, 0x3ff4ff);
            UMBRAL.Audio.play('impact', { volume: 0.5 });
            return false;
        }
        amount = Math.round(amount);
        this.hp = Math.max(0, this.hp - amount);
        // En el entrenamiento la salud nunca baja de 10: se puede practicar sin perder.
        const tut = this.scene.tut;
        if (tut && this.hp < tut.minHp) { this.hp = tut.minHp; this.scene.tutorialEvent('lowhp', 'hud:hp'); }
        this.invulnUntil = time + this.P.invulnMs;
        this.hurtUntil = time + 280;
        const dir = fromX === undefined ? -this.facing : (this.x >= fromX ? 1 : -1);
        this.body.setVelocity(dir * 230, -260);
        this.setTintFill(0xff3355);
        this.scene.time.delayedCall(110, () => this.clearTint());
        this.scene.cameras.main.shake(140, 0.006);
        this.scene.fx.hit(this.x, this.y - 30);
        this.scene.floatText(this.x, this.y - 70, '-' + amount, UMBRAL.CONFIG.COLORS.red);
        UMBRAL.Audio.play('hurt');
        this.scene.state.damageFlashUntil = time + 250;
        this.scene.tutorialEvent('damage', 'hud:hp');
        if (this.hp <= 0) this.die();
        return true;
    }

    /** Muerte: se detiene toda la lógica del jugador y GameScene muestra la pantalla de derrota. */
    die() {
        this.dead = true;
        this.body.setAcceleration(0, 0);
        this.body.setVelocityX(0);
        this.setAlpha(1);
        this.play('p_death', true);
        UMBRAL.Audio.play('death');
        this.scene.onPlayerDeath();
    }

    /** Reaparición en el punto de control tras elegir "Reintentar". */
    respawn(x, y) {
        this.dead = false;
        this.frozen = false;
        this.hp = this.stats.maxHp;
        this.setPosition(x, y);
        this.body.setVelocity(0, 0);
        this.invulnUntil = this.scene.now + 2000;
        this.empReadyAt = 0;
        this.clearTint();
        this.play('p_idle');
    }
};
