/**
 * HUDScene.js — Interfaz durante el juego. Se ejecuta en paralelo a GameScene y, en cada
 * fotograma, lee `game.state`, de modo que cualquier cambio (daño, recogida, XP, objetivo)
 * se refleja inmediatamente.
 *
 * Distribución (compacta y en los bordes para no tapar la acción):
 *   arriba-izquierda: salud, nivel y experiencia, monedas y fragmentos
 *   arriba-centro:    objetivo actual (+ brújula si se tiene el mapa, + barra del jefe)
 *   arriba-derecha:   estado del EMP, pociones y objetos especiales
 *   abajo:            indicación de interacción y consejos del tutorial
 *   centro:           avisos (subida de nivel, alarma...) y diálogos de terminal
 * Toda la información usa texto o iconos además del color (accesibilidad).
 */
UMBRAL.HUDScene = class HUDScene extends Phaser.Scene {
    constructor() { super('HUD'); }

    create() {
        const W = UMBRAL.CONFIG.WIDTH, H = UMBRAL.CONFIG.HEIGHT, C = UMBRAL.CONFIG.COLORS, T = UMBRAL.UI.text;
        this.game_ = this.scene.get('Game');

        // Bordes de daño y de alarma
        this.dmg = this.add.rectangle(W / 2, H / 2, W - 6, H - 6).setStrokeStyle(10, 0xff2244, 0.8).setAlpha(0);
        this.alarm = this.add.rectangle(W / 2, H / 2, W - 4, H - 4).setStrokeStyle(6, 0xff2244, 1).setAlpha(0);
        this.alarmText = this.add.text(W / 2, H - 120, '⚠ ALARMA ACTIVA', T(16, C.red)).setOrigin(0.5).setAlpha(0);

        // ---------- Panel izquierdo ----------
        UMBRAL.UI.panel(this, 168, 46, 324, 80, { alpha: 0.95 });
        this.add.image(26, 24, 'up_health').setScale(0.8);
        this.hpBarBg = this.add.rectangle(44, 24, 190, 14, 0x3a1020).setOrigin(0, 0.5).setStrokeStyle(1, 0xff6b7a);
        this.hpBar = this.add.rectangle(45, 24, 188, 12, 0xff3355).setOrigin(0, 0.5);
        this.hpText = this.add.text(240, 24, '', T(13)).setOrigin(0, 0.5);
        this.add.image(26, 46, 'up_level').setScale(0.7);
        this.lvText = this.add.text(44, 46, '', T(13, C.yellow)).setOrigin(0, 0.5);
        this.xpBarBg = this.add.rectangle(100, 46, 134, 8, 0x2a2a10).setOrigin(0, 0.5).setStrokeStyle(1, 0xffe14d);
        this.xpBar = this.add.rectangle(101, 46, 132, 6, 0xffe14d).setOrigin(0, 0.5);
        this.xpText = this.add.text(240, 46, '', T(12, C.dim)).setOrigin(0, 0.5);
        this.add.image(26, 70, 'coin').setScale(0.75);
        this.coinText = this.add.text(40, 70, '', T(14, C.yellow)).setOrigin(0, 0.5);
        this.add.image(116, 70, 'energy').setScale(0.6);
        this.energyText = this.add.text(128, 70, '', T(14, C.cyan)).setOrigin(0, 0.5);
        this.add.image(196, 70, 'memory').setScale(0.6);
        this.memText = this.add.text(208, 70, '', T(14, '#d9b3ff')).setOrigin(0, 0.5);

        // ---------- Panel derecho ----------
        UMBRAL.UI.panel(this, W - 128, 46, 244, 80, { alpha: 0.95 });
        this.empIcon = this.add.image(W - 228, 26, 'emp_device').setScale(0.75);
        this.empText = this.add.text(W - 210, 26, '', T(14, C.cyan)).setOrigin(0, 0.5);
        this.empBar = this.add.rectangle(W - 210, 38, 120, 4, 0x3ff4ff).setOrigin(0, 0.5);
        this.add.image(W - 228, 60, 'potion').setScale(0.7);
        this.potText = this.add.text(W - 210, 60, '', T(14, C.red)).setOrigin(0, 0.5);
        this.itemIcons = {
            keycard: this.add.image(W - 110, 62, 'keycard').setScale(0.7),
            key: this.add.image(W - 74, 62, 'key').setScale(0.7),
            map: this.add.image(W - 38, 62, 'map').setScale(0.7)
        };
        this.shieldText = this.add.text(W - 128, 96, '', T(14, C.cyan)).setOrigin(0.5).setBackgroundColor('#0a0d24').setPadding(6, 2, 6, 2);

        // ---------- Objetivo ----------
        // El centro de la franja superior NO es el centro de la pantalla: el panel izquierdo termina
        // en x=330 y los iconos de pausa/ajustes empiezan en x=655. El objetivo, la brújula y la
        // barra del jefe se centran en el hueco entre ambos (x≈492) y con un margen a cada lado.
        this.midX = (330 + 655) / 2;
        this.objW = 296;
        this.objBg = UMBRAL.UI.panel(this, this.midX, 24, this.objW, 34, { alpha: 0.95, border: 0xff3fd2 });
        this.objText = this.add.text(this.midX, 24, '', T(13, C.text, { align: 'center', wordWrap: { width: this.objW - 28 } })).setOrigin(0.5);
        this.compass = this.add.text(this.midX, 54, '', T(14, C.cyan)).setOrigin(0.5);

        // Barra del jefe (280 px de ancho: deja ~22 px libres junto al panel izquierdo y a los iconos)
        this.bossGroup = this.add.container(this.midX, 96).setVisible(false);
        const bb = this.add.rectangle(0, 0, 280, 16, 0x2a0010).setStrokeStyle(2, 0xff3355);
        this.bossBar = this.add.rectangle(-138, 0, 276, 12, 0xff3355).setOrigin(0, 0.5);
        this.bossLabel = this.add.text(0, -18, 'NÚCLEO NEXUS', T(14, C.red)).setOrigin(0.5);
        this.bossShield = this.add.text(0, 20, '', T(12, C.cyan)).setOrigin(0.5);
        this.bossGroup.add([bb, this.bossBar, this.bossLabel, this.bossShield]);

        // ---------- Parte inferior ----------
        this.promptText = this.add.text(W / 2, H - 92, '', T(17, C.cyan)).setOrigin(0.5)
            .setBackgroundColor('#0a0d24').setPadding(12, 6, 12, 6);
        this.tipBox = this.add.container(W / 2, H - 40);
        const tipBg = UMBRAL.UI.panel(this, 0, 0, 760, 54, { border: 0x3dff9a });
        this.tipLabel = this.add.text(-370, -22, 'CONSEJO', T(11, C.green)).setOrigin(0, 0.5);
        this.tipText = this.add.text(0, 4, '', T(15, C.text, { align: 'center', wordWrap: { width: 720 } })).setOrigin(0.5);
        this.tipBox.add([tipBg, this.tipLabel, this.tipText]).setVisible(false);

        // ---------- Avisos ----------
        this.toastTexts = [];

        // ---------- Diálogo de terminal ----------
        this.dialog = this.add.container(W / 2, H / 2).setVisible(false).setDepth(50);
        const dbg = UMBRAL.UI.panel(this, 0, 0, 640, 260, { alpha: 0.96 });
        const dIcon = this.add.image(-280, -96, 'terminal').setScale(0.8);
        this.dTitle = this.add.text(-250, -100, '', T(20, C.cyan)).setOrigin(0, 0.5);
        this.dText = this.add.text(0, 0, '', T(17, C.text, { wordWrap: { width: 580 }, align: 'left', lineSpacing: 6 })).setOrigin(0.5);
        this.dHint = this.add.text(0, 104, '', T(13, C.dim)).setOrigin(0.5);
        this.dialog.add([dbg, dIcon, this.dTitle, this.dText, this.dHint]);

        // ---------- Iconos de pausa y configuración (además de la tecla ESC) ----------
        this.makeIconButton(672, 24, 'pause', 'Pausa (ESC)', () => { if (this.game_.scene.isActive()) this.game_.pauseGame(); });
        this.makeIconButton(672, 64, 'gear', 'Configuración', () => { if (this.game_.scene.isActive()) this.game_.openSettings(); });
        this.iconTip = this.add.text(0, 0, '', T(13)).setBackgroundColor('#0a0d24').setPadding(6, 3, 6, 3).setVisible(false).setDepth(60);

        // ---------- Entrenador del tutorial: atenuado con hueco + anillo + explicación ----------
        this.coachShade = this.add.graphics().setDepth(70);
        this.coachRing = this.add.graphics().setDepth(71);
        this.coachPanel = this.add.container(W / 2, 0).setDepth(72).setVisible(false);
        this.coachBg = this.add.graphics();
        this.coachTitle = this.add.text(-340, 0, '', T(20, C.yellow)).setOrigin(0, 0);
        this.coachText = this.add.text(-340, 0, '', T(17, C.text, { wordWrap: { width: 680 }, lineSpacing: 5 })).setOrigin(0, 0);
        this.coachHint = this.add.text(340, 0, '', T(14, C.cyan)).setOrigin(1, 0);
        this.coachPanel.add([this.coachBg, this.coachTitle, this.coachText, this.coachHint]);

        // Clic en cualquier parte: cierra el diálogo de terminal o la explicación del tutorial.
        this.input.on('pointerdown', (p, objs) => {
            if (objs && objs.length) return;
            const g = this.game_;
            if (!g || !g.state) return;
            if (g.state.coach) g.closeCoach();
            else if (g.dialogOpen) g.closeDialog();
        });

        // Cartel de inicio de nivel
        const g = this.game_;
        if (g && g.state) {
            const ban = this.add.container(W / 2, H / 2 - 40);
            const t1 = this.add.text(0, -18, g.state.levelName, T(34, C.cyan)).setOrigin(0.5);
            const t2 = this.add.text(0, 20, g.state.subtitle, T(18, C.text)).setOrigin(0.5);
            const t3 = this.add.text(0, 52, 'OBJETIVO: ' + g.state.objective, T(15, C.yellow, { wordWrap: { width: 700 }, align: 'center' })).setOrigin(0.5);
            ban.add([t1, t2, t3]);
            this.tweens.add({ targets: ban, alpha: 0, delay: 2600, duration: 700, onComplete: () => ban.destroy() });
        }
    }

    update(time) {
        const g = this.game_;
        if (!g || !g.state || !g.player) return;
        const st = g.state, P = g.player, S = g.stats, C = UMBRAL.CONFIG.COLORS;
        const gt = g.now;

        // Salud
        const hpFrac = Phaser.Math.Clamp(P.hp / S.maxHp, 0, 1);
        this.hpBar.width = 188 * hpFrac;
        this.hpBar.fillColor = hpFrac > 0.5 ? 0x3dff9a : (hpFrac > 0.25 ? 0xffc23f : 0xff3355);
        this.hpText.setText(P.hp + '/' + S.maxHp);
        // Nivel y experiencia
        const need = UMBRAL.Progression.xpToNext(S.level);
        this.lvText.setText('NV ' + S.level);
        this.xpBar.width = 132 * Phaser.Math.Clamp(S.xp / need, 0, 1);
        this.xpText.setText('XP ' + S.xp + '/' + need);
        this.coinText.setText('x' + (st.bankCoins + st.coins));
        this.energyText.setText('x' + st.energy);
        this.memText.setText('x' + st.memory);

        // EMP
        const left = P.empReadyAt - gt;
        if (left <= 0) {
            this.empText.setText('EMP: LISTO [' + UMBRAL.Controls.label('emp') + ']').setColor(C.cyan);
            this.empIcon.clearTint().setAlpha(1);
            this.empBar.width = 120;
        } else {
            this.empText.setText('EMP: ' + Math.ceil(left / 1000) + ' s').setColor(C.dim);
            this.empIcon.setTint(0x555577);
            this.empBar.width = 120 * (1 - left / UMBRAL.CONFIG.PLAYER.empCooldownMs);
        }
        this.potText.setText('x' + st.potions + ' [' + UMBRAL.Controls.label('potion') + ']');
        Object.keys(this.itemIcons).forEach(k => this.itemIcons[k].setAlpha(st.items[k] ? 1 : 0.15));
        const sh = P.shieldUntil - gt;
        this.shieldText.setText(sh > 0 ? 'ESCUDO ACTIVO ' + Math.ceil(sh / 1000) + ' s' : '').setVisible(sh > 0);

        // Objetivo y brújula
        this.objText.setText('OBJETIVO: ' + (st.objective || ''));
        const bh = Math.max(34, this.objText.height + 12);
        this.objBg.clear();
        const ox = this.midX - this.objW / 2;
        this.objBg.fillStyle(UMBRAL.CONFIG.COLORS.panel, 0.95).fillRoundedRect(ox, 24 - bh / 2 + 4, this.objW, bh, 8);
        this.objBg.lineStyle(2, st.objectiveDone ? 0x3dff9a : 0xff3fd2, 1).strokeRoundedRect(ox, 24 - bh / 2 + 4, this.objW, bh, 8);
        this.objText.setY(28);
        if (st.compass) {
            const arrows = ['→', '↘', '↓', '↙', '←', '↖', '↑', '↗'];
            const i = (Math.round(st.compass.angle / (Math.PI / 4)) + 8) % 8;
            this.compass.setText('MAPA ' + arrows[i] + ' ' + st.compass.dist + ' m').setY(28 + bh / 2 + 14);
        } else this.compass.setText('');

        // Jefe
        const boss = st.boss;
        if (boss && boss.awake && !st.bossDefeated) {
            this.bossGroup.setVisible(true);
            this.bossBar.width = 276 * Math.max(0, boss.hp / boss.maxHp);
            this.bossShield.setText(boss.shielded ? 'ESCUDO ACTIVO · usa el EMP' : 'ESCUDO CAÍDO · ¡ATACA!')
                .setColor(boss.shielded ? C.cyan : C.yellow);
            this.bossLabel.setText('NÚCLEO NEXUS · FASE ' + boss.phase);
        } else this.bossGroup.setVisible(false);

        // Indicación de interacción y consejos
        this.promptText.setText(st.prompt || '').setVisible(!!st.prompt);
        if (st.tip) {
            this.tipBox.setVisible(true);
            this.tipText.setText(st.tip.text);
            this.promptText.setY(UMBRAL.CONFIG.HEIGHT - 92);
        } else {
            this.tipBox.setVisible(false);
            this.promptText.setY(UMBRAL.CONFIG.HEIGHT - 40);
        }

        // Daño y alarma
        this.dmg.setAlpha(gt < st.damageFlashUntil ? 1 : 0);
        const alarmOn = gt < st.alarmUntil;
        this.alarm.setAlpha(alarmOn ? 0.35 + Math.sin(time / 120) * 0.3 : 0);
        this.alarmText.setAlpha(alarmOn ? 1 : 0).setY(st.tip ? UMBRAL.CONFIG.HEIGHT - 124 : UMBRAL.CONFIG.HEIGHT - 76);

        this.updateToasts(gt, st);

        this.drawCoach(g, st.coach, time);

        // Diálogo
        if (st.dialog) {
            this.dialog.setVisible(true);
            this.dTitle.setText(st.dialog.title);
            this.dText.setText(st.dialog.text);
            this.dHint.setText('[' + UMBRAL.Controls.label('interact') + '] / ENTER / ' + UMBRAL.Controls.label('jump') + ' / clic para cerrar');
        } else this.dialog.setVisible(false);
    }

    /** Botón con icono dibujado (sin depender de fuentes de emoji). */
    makeIconButton(x, y, kind, tip, onClick) {
        const g = this.add.graphics();
        const draw = (hover) => {
            g.clear();
            g.fillStyle(hover ? 0x1b2a5c : 0x0a0d24, 1).fillRoundedRect(x - 17, y - 17, 34, 34, 7);
            g.lineStyle(2, 0x3ff4ff, 1).strokeRoundedRect(x - 17, y - 17, 34, 34, 7);
            g.fillStyle(0x3ff4ff, 1);
            if (kind === 'pause') { g.fillRect(x - 7, y - 9, 5, 18); g.fillRect(x + 2, y - 9, 5, 18); }
            else {
                // Engranaje: dientes + aro + centro
                for (let i = 0; i < 8; i++) {
                    const a = i * Math.PI / 4;
                    g.fillCircle(x + Math.cos(a) * 9, y + Math.sin(a) * 9, 3);
                }
                g.fillCircle(x, y, 8);
                g.fillStyle(0x0a0d24, 1).fillCircle(x, y, 3.5);
            }
        };
        draw(false);
        const z = this.add.zone(x, y, 34, 34).setInteractive({ useHandCursor: true });
        z.on('pointerover', () => { draw(true); this.iconTip.setText(tip).setPosition(x - 24, y + 4).setOrigin(1, 0.5).setVisible(true); });
        z.on('pointerout', () => { draw(false); this.iconTip.setVisible(false); });
        z.on('pointerdown', () => { this.iconTip.setVisible(false); UMBRAL.Audio.play('ui'); onClick(); });
    }

    /** Rectángulos de pantalla de cada indicador del HUD (para resaltarlos en el tutorial). */
    hudRect(key) {
        const W = UMBRAL.CONFIG.WIDTH;
        const R = {
            hp: [8, 12, 318, 24], xp: [8, 35, 318, 22], coins: [10, 58, 84, 24], energy: [100, 58, 78, 24],
            memory: [180, 58, 78, 24], emp: [W - 246, 8, 240, 40], potions: [W - 246, 46, 120, 30],
            objective: [344, 4, 296, 50], items: [W - 128, 46, 120, 32], shield: [W - 246, 84, 240, 26]
        }[key] || [0, 0, 0, 0];
        return new Phaser.Geom.Rectangle(R[0], R[1], R[2], R[3]);
    }

    /** Rectángulos de pantalla de todo lo que resalta una explicación (HUD y mundo), con su margen. */
    coachRects(g, coach, pad) {
        const cam = g.cameras.main, out = [];
        (coach.focus || []).forEach(f => {
            let r = null;
            if (f.kind === 'hud') r = this.hudRect(f.key);
            else if (f.kind === 'world') r = new Phaser.Geom.Rectangle(f.rect.x - cam.worldView.x, f.rect.y - cam.worldView.y, f.rect.width, f.rect.height);
            if (r) out.push(new Phaser.Geom.Rectangle(r.x - pad, r.y - pad, r.width + pad * 2, r.height + pad * 2));
        });
        return out;
    }

    /**
     * Elige dónde colocar el recuadro de texto para que NO tape nada de lo resaltado: prueba varias
     * alturas candidatas y se queda con la que menos solapa (la primera si no hay solape).
     */
    placeCoachPanel(rects, ph, candidates) {
        const W = UMBRAL.CONFIG.WIDTH;
        let best = candidates[0], bestOv = Infinity;
        candidates.forEach(y => {
            const panel = new Phaser.Geom.Rectangle(W / 2 - 360, y, 720, ph);
            let ov = 0;
            rects.forEach(r => { const o = Phaser.Geom.Rectangle.Intersection(panel, r); ov += o.width * o.height; });
            if (ov < bestOv) { bestOv = ov; best = y; }
        });
        return best;
    }

    /** Dibuja la explicación del tutorial: anillos sobre lo resaltado y, con pausa, pantalla atenuada. */
    drawCoach(g, coach, time) {
        const W = UMBRAL.CONFIG.WIDTH, H = UMBRAL.CONFIG.HEIGHT;
        this.coachShade.clear(); this.coachRing.clear();
        if (!coach) { this.coachPanel.setVisible(false); return; }
        const pad = coach.nonStop ? 8 : 12;
        const screen = new Phaser.Geom.Rectangle(0, 0, W, H);
        const rects = this.coachRects(g, coach, pad).map(r => Phaser.Geom.Rectangle.Intersection(r, screen));
        // Anillos pulsantes alrededor de cada elemento resaltado (con y sin pausa).
        const pulse = 3 + Math.sin(time / 140) * 1.5;
        rects.forEach(r => {
            if (r.width <= 0 || r.height <= 0) return;
            this.coachRing.lineStyle(pulse, 0xffe14d, 1).strokeRoundedRect(r.x, r.y, r.width, r.height, 10);
            this.coachRing.lineStyle(2, 0xffffff, 0.6).strokeRoundedRect(r.x - 5, r.y - 5, r.width + 10, r.height + 10, 12);
        });
        // Modo CON pausa: se oscurece toda la pantalla salvo los huecos de los elementos resaltados.
        if (!coach.nonStop) this.shadeAround(rects);
        // Recuadro de texto.
        this.coachTitle.setText(coach.title || '');
        this.coachText.setText(coach.text);
        const th = this.coachText.height;
        const ph = coach.nonStop ? 30 + th + 12 : 34 + th + 34;
        const y = coach.nonStop ? this.placeCoachPanel(rects, ph, [94, H - ph - 12])
                                : this.placeCoachPanel(rects, ph, [H - ph - 16, 94, 16]);
        this.coachPanel.setVisible(true).setY(y);
        this.coachBg.clear();
        this.coachBg.fillStyle(0x0a0d24, 1).fillRoundedRect(-360, 0, 720, ph, 10);
        this.coachBg.lineStyle(coach.nonStop ? 2 : 3, 0xffe14d, 1).strokeRoundedRect(-360, 0, 720, ph, 10);
        if (coach.nonStop) {
            this.coachTitle.setY(6); this.coachText.setY(30); this.coachHint.setText('');
            this.coachBottom = y + ph;
        } else {
            this.coachTitle.setY(10); this.coachText.setY(38);
            const ready = performance.now() >= coach.readyAt;
            this.coachHint.setY(ph - 24).setText(ready ? 'ENTER / ' + UMBRAL.Controls.label('interact') + ' / clic: continuar ▶' : '…');
        }
    }

    /**
     * Rellena de negro translúcido toda la pantalla MENOS los rectángulos dados (que pueden ser
     * varios y solaparse). Se recorre la pantalla por franjas horizontales: en cada franja se
     * rellena lo que queda fuera de la unión de los rectángulos que la cruzan.
     */
    shadeAround(rects) {
        const W = UMBRAL.CONFIG.WIDTH, H = UMBRAL.CONFIG.HEIGHT;
        const rs = rects.filter(r => r.width > 0 && r.height > 0);
        const ys = [0, H];
        rs.forEach(r => { ys.push(Math.max(0, r.y), Math.min(H, r.bottom)); });
        const cuts = Array.from(new Set(ys)).sort((a, b) => a - b);
        this.coachShade.fillStyle(0x000000, 0.6);
        for (let k = 0; k < cuts.length - 1; k++) {
            const y0 = cuts[k], y1 = cuts[k + 1];
            if (y1 <= y0) continue;
            const ivs = rs.filter(r => r.y < y1 && r.bottom > y0).map(r => [Math.max(0, r.x), Math.min(W, r.right)]).sort((a, b) => a[0] - b[0]);
            let x = 0;
            ivs.forEach(iv => { if (iv[0] > x) this.coachShade.fillRect(x, y0, iv[0] - x, y1 - y0); x = Math.max(x, iv[1]); });
            if (x < W) this.coachShade.fillRect(x, y0, W - x, y1 - y0);
        }
    }

    /** Avisos apilados en el centro superior; cada uno dura ~3 s. */
    updateToasts(now, st) {
        // Si hay una explicación sin pausa visible, los avisos se apilan debajo de ella.
        const baseY = (st.coach && st.coach.nonStop && this.coachBottom) ? this.coachBottom + 26 : 150;
        while (st.toasts.length) {
            const t = st.toasts.shift();
            const txt = this.add.text(UMBRAL.CONFIG.WIDTH / 2, baseY, t.text, UMBRAL.UI.text(17, t.color, { align: 'center', wordWrap: { width: 760 } }))
                .setOrigin(0.5).setBackgroundColor('#0a0d24').setPadding(10, 5, 10, 5);
            txt.born = now;
            if (t.icon) { txt.icon = this.add.image(0, 0, t.icon).setScale(0.9); }
            this.toastTexts.push(txt);
            this.tweens.add({ targets: txt, scale: { from: 1.25, to: 1 }, duration: 220 });
        }
        this.toastTexts = this.toastTexts.filter(t => {
            const age = now - t.born;
            if (age > 3200) { if (t.icon) t.icon.destroy(); t.destroy(); return false; }
            return true;
        });
        // Se mantienen como máximo 3 visibles, apilados.
        while (this.toastTexts.length > 3) { const o = this.toastTexts.shift(); if (o.icon) o.icon.destroy(); o.destroy(); }
        this.toastTexts.forEach((t, i) => {
            const age = now - t.born;
            t.setY(baseY + i * 36);
            t.setAlpha(age > 2600 ? 1 - (age - 2600) / 600 : 1);
            if (t.icon) t.icon.setPosition(t.x - t.width / 2 - 18, t.y).setAlpha(t.alpha);
        });
    }
};
