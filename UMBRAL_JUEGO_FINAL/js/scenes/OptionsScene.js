/**
 * OptionsScene.js — Configuración: volumen de música, volumen de efectos, reasignación de
 * teclas y borrado del progreso. Se abre sobre el menú principal o sobre el menú de pausa.
 *
 * Navegación: ↑/↓ elegir fila · ←/→ ajustar volumen · ENTER activar · ESC volver.
 * Para reasignar una tecla: elegir la acción, pulsar ENTER y después la nueva tecla
 * (ESC cancela). Si la tecla ya estaba asignada a otra acción, ambas se intercambian.
 * Los cambios se guardan al momento en LocalStorage. Un clic fuera del recuadro cierra la ventana.
 */
UMBRAL.OptionsScene = class OptionsScene extends Phaser.Scene {
    constructor() { super('Options'); }

    init(data) { this.from = (data && data.from) || 'Menu'; this.levelId = data && data.level; }

    create() {
        const W = UMBRAL.CONFIG.WIDTH, H = UMBRAL.CONFIG.HEIGHT, C = UMBRAL.CONFIG.COLORS;
        // Fondo oscuro que cubre toda la pantalla: un clic fuera del recuadro cierra Opciones.
        const PW = 640, PH = 500;
        const shade = this.add.rectangle(W / 2, H / 2, W, H, 0x02030c, 0.85).setInteractive();
        shade.on('pointerdown', p => {
            if (Math.abs(p.x - W / 2) > PW / 2 || Math.abs(p.y - H / 2) > PH / 2) this.close();
        });
        UMBRAL.UI.panel(this, W / 2, H / 2, PW, PH);
        this.add.text(W / 2, 40, 'OPCIONES', UMBRAL.UI.text(26, C.cyan)).setOrigin(0.5);
        this.hint = this.add.text(W / 2, H - 50, '↑/↓ elegir · ←/→ ajustar · ENTER activar · ESC volver', UMBRAL.UI.text(13, C.dim)).setOrigin(0.5);

        this.settings = UMBRAL.Save.getSettings();
        this.capturing = null;
        this.confirmReset = false;
        this.rows = [];
        const actions = Object.keys(UMBRAL.CONFIG.DEFAULT_KEYS);
        this.addRow('vol', 'music', 'Volumen de música');
        this.addRow('vol', 'sfx', 'Volumen de efectos');
        actions.forEach(a => this.addRow('key', a, UMBRAL.CONFIG.ACTION_LABELS[a]));
        this.addRow('btn', 'defaults', 'Restablecer controles');
        this.addRow('btn', 'reset', 'Borrar progreso guardado');
        this.addRow('btn', 'back', 'VOLVER');
        this.index = 0;
        this.layout();

        this.input.keyboard.on('keydown', ev => this.onKey(ev));
    }

    addRow(type, id, label) {
        const i = this.rows.length;
        const y = 82 + i * 30;
        const W = UMBRAL.CONFIG.WIDTH;
        const bg = this.add.rectangle(W / 2, y, 580, 27, 0x1b2a5c, 0).setStrokeStyle(2, 0x3ff4ff, 0);
        const lab = this.add.text(W / 2 - 270, y, label, UMBRAL.UI.text(16)).setOrigin(0, 0.5);
        const val = this.add.text(W / 2 + 270, y, '', UMBRAL.UI.text(16, UMBRAL.CONFIG.COLORS.cyan)).setOrigin(1, 0.5);
        // Barra de volumen: 10 casillas fijas que se colorean (no cambian de tamaño ni se desplazan).
        const bar = type === 'vol' ? this.add.graphics() : null;
        const zone = this.add.zone(W / 2, y, 580, 27).setInteractive({ useHandCursor: true });
        const row = { type, id, label, bg, lab, val, y, bar };
        zone.on('pointerover', () => { this.index = i; this.layout(); });
        zone.on('pointerdown', (p) => {
            this.index = i;
            if (type === 'vol') {
                // Clic en una flecha: ±10 %. Clic en una casilla: ese volumen exacto.
                const x0 = W / 2 + 40;
                if (p.x < x0 - 4) this.adjust(-0.1);
                else if (p.x > x0 + 158) this.adjust(0.1);
                else this.adjust((Math.min(9, Math.floor((p.x - x0) / 16)) + 1) / 10 - this.settings[id]);
            }
            else this.activate();
        });
        this.rows.push(row);
    }

    layout() {
        const s = this.settings;
        this.rows.forEach((r, i) => {
            const f = i === this.index;
            r.bg.setFillStyle(0x1b2a5c, f ? 0.9 : 0).setStrokeStyle(2, 0x3ff4ff, f ? 1 : 0);
            r.lab.setText((f ? '▶ ' : '  ') + r.label);
            if (r.type === 'vol') {
                const v = Math.round(s[r.id] * 10);
                const x0 = UMBRAL.CONFIG.WIDTH / 2 + 40;
                r.bar.clear();
                // Flechas fijas a ambos lados y 10 casillas del mismo tamaño siempre visibles.
                r.bar.fillStyle(0x3ff4ff, 1).fillTriangle(x0 - 22, r.y, x0 - 12, r.y - 7, x0 - 12, r.y + 7);
                for (let k = 0; k < 10; k++) {
                    const bx = x0 + k * 16;
                    r.bar.fillStyle(k < v ? 0x3ff4ff : 0x141a3a, 1).fillRect(bx, r.y - 8, 13, 16);
                    r.bar.lineStyle(1, 0x3ff4ff, 0.9).strokeRect(bx, r.y - 8, 13, 16);
                }
                r.bar.fillStyle(0x3ff4ff, 1).fillTriangle(x0 + 172, r.y, x0 + 162, r.y - 7, x0 + 162, r.y + 7);
                r.val.setText(String(v * 10).padStart(3, ' ') + ' %');
            } else if (r.type === 'key') {
                const k = s.keys[r.id];
                const alt = (UMBRAL.CONFIG.ALT_KEYS[r.id] || []).join('/');
                r.val.setText(this.capturing === r.id ? 'Pulsa una tecla… (ESC cancela)' : '[' + k + ']' + (alt ? '  también: ' + alt : ''));
                r.val.setColor(this.capturing === r.id ? UMBRAL.CONFIG.COLORS.yellow : UMBRAL.CONFIG.COLORS.cyan);
            } else if (r.id === 'reset') {
                r.val.setText(this.confirmReset ? 'ENTER otra vez para confirmar' : '').setColor(UMBRAL.CONFIG.COLORS.red);
            }
        });
    }

    save() { UMBRAL.Save.saveSettings(this.settings); UMBRAL.Audio.applyMusicVolume(); }

    adjust(d) {
        const r = this.rows[this.index];
        if (r.type !== 'vol') return;
        this.settings[r.id] = Phaser.Math.Clamp(Math.round((this.settings[r.id] + d) * 10) / 10, 0, 1);
        this.save();
        UMBRAL.Audio.play('coin'); // muestra audible del nuevo volumen de efectos
        this.layout();
    }

    activate() {
        const r = this.rows[this.index];
        if (r.type === 'key') { this.capturing = r.id; this.layout(); return; }
        if (r.id === 'defaults') {
            this.settings.keys = Object.assign({}, UMBRAL.CONFIG.DEFAULT_KEYS);
            this.save(); UMBRAL.Audio.play('confirm');
        } else if (r.id === 'reset') {
            if (!this.confirmReset) { this.confirmReset = true; }
            else {
                UMBRAL.Save.resetProgress();
                this.confirmReset = false;
                r.val.setText('Progreso borrado');
                UMBRAL.Audio.play('confirm');
                return;
            }
        } else if (r.id === 'back') { this.close(); return; }
        this.layout();
    }

    onKey(ev) {
        if (this.capturing) {
            ev.preventDefault && ev.preventDefault();
            if (ev.code === 'Escape') { this.capturing = null; this.layout(); return; }
            const name = this.keyName(ev);
            if (!name) return;
            const keys = this.settings.keys;
            // Si otra acción ya usa esa tecla, se intercambian para no dejar acciones duplicadas.
            const other = Object.keys(keys).find(a => keys[a] === name && a !== this.capturing);
            if (other) keys[other] = keys[this.capturing];
            keys[this.capturing] = name;
            this.capturing = null;
            this.save();
            UMBRAL.Audio.play('confirm');
            this.layout();
            return;
        }
        switch (ev.code) {
            case 'ArrowUp': case 'KeyW': this.index = (this.index - 1 + this.rows.length) % this.rows.length; this.confirmReset = false; UMBRAL.Audio.play('ui', { volume: 0.5 }); break;
            case 'ArrowDown': case 'KeyS': this.index = (this.index + 1) % this.rows.length; this.confirmReset = false; UMBRAL.Audio.play('ui', { volume: 0.5 }); break;
            case 'ArrowLeft': case 'KeyA': this.adjust(-0.1); break;
            case 'ArrowRight': case 'KeyD': this.adjust(0.1); break;
            case 'Enter': case 'Space': this.activate(); break;
            case 'Escape': this.close(); return;
        }
        this.layout();
    }

    /** Convierte el evento del navegador en un nombre de KeyCodes de Phaser. */
    keyName(ev) {
        const codes = Phaser.Input.Keyboard.KeyCodes;
        const c = ev.code || '';
        let n = null;
        if (/^Key[A-Z]$/.test(c)) n = c.slice(3);
        else if (/^Digit[0-9]$/.test(c)) n = ['ZERO', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE'][+c.slice(5)];
        else n = { Space: 'SPACE', ShiftLeft: 'SHIFT', ShiftRight: 'SHIFT', ControlLeft: 'CTRL', ControlRight: 'CTRL', Enter: 'ENTER',
            ArrowLeft: 'LEFT', ArrowRight: 'RIGHT', ArrowUp: 'UP', ArrowDown: 'DOWN', Tab: 'TAB', AltLeft: 'ALT', Backspace: 'BACKSPACE' }[c] || null;
        return n && codes[n] !== undefined ? n : null;
    }

    close() {
        UMBRAL.Audio.play('ui');
        this.scene.stop();
        if (this.from === 'Pause') this.scene.launch('Pause', { level: this.levelId });
        else this.scene.resume(this.from); // 'Menu' o 'Game' (icono de configuración del HUD)
    }
};
