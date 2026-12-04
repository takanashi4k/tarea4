/**
 * UI.js — Componentes de interfaz reutilizables (botones, paneles, menús navegables).
 *
 * Accesibilidad:
 *  - Los menús se manejan con ratón y con teclado (flechas/W/S para moverse, ENTER/ESPACIO para elegir).
 *  - El elemento enfocado se marca con un marco y un símbolo "▶", no solo con color.
 *  - Textos con contorno oscuro para garantizar contraste sobre cualquier fondo.
 */
UMBRAL.UI = {
    /** Estilo de texto estándar con contorno para buen contraste. */
    text(size, color, extra) {
        return Object.assign({
            fontFamily: UMBRAL.CONFIG.FONT, fontSize: size + 'px', color: color || UMBRAL.CONFIG.COLORS.text,
            // Contorno fino: un contorno grueso invade el interior de las letras pequeñas y se
            // ve como puntos negros, sobre todo al escalar la pantalla.
            stroke: '#05060f', strokeThickness: size >= 28 ? 4 : (size >= 18 ? 2 : 1), fontStyle: 'bold'
        }, extra || {});
    },

    /** Panel rectangular semitransparente con borde de neón. */
    panel(scene, x, y, w, h, opts) {
        opts = opts || {};
        const g = scene.add.graphics();
        // Paneles opacos por defecto: con transparencia el fondo pixelado se veía a través del texto.
        g.fillStyle(opts.fill || UMBRAL.CONFIG.COLORS.panel, opts.alpha === undefined ? 1 : opts.alpha);
        g.fillRoundedRect(x - w / 2, y - h / 2, w, h, 10);
        g.lineStyle(2, opts.border || UMBRAL.CONFIG.COLORS.panelBorder, 1);
        g.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 10);
        return g;
    },

    /**
     * Crea un menú vertical de botones navegable con teclado y ratón.
     * items: [{label, onSelect, disabled?, primary?}]
     * Devuelve un objeto con los botones y un método destroy().
     */
    menu(scene, x, y, items, opts) {
        opts = opts || {};
        const w = opts.width || 320, h = opts.height || 46, gap = opts.gap || 12;
        const buttons = [];
        let index = items.findIndex(i => !i.disabled);
        items.forEach((item, i) => {
            const by = y + i * (h + gap);
            const bg = scene.add.graphics();
            const label = scene.add.text(x, by, item.label, UMBRAL.UI.text(item.primary ? 24 : 20,
                item.disabled ? '#7d809a' : (item.primary ? UMBRAL.CONFIG.COLORS.cyan : UMBRAL.CONFIG.COLORS.text))).setOrigin(0.5);
            const zone = scene.add.zone(x, by, w, h).setInteractive({ useHandCursor: !item.disabled });
            const btn = { bg, label, zone, item, y: by };
            zone.on('pointerover', () => { if (!item.disabled) { index = i; redraw(); } });
            zone.on('pointerdown', () => { if (!item.disabled) { index = i; redraw(); select(); } });
            buttons.push(btn);
        });
        function redraw() {
            buttons.forEach((b, i) => {
                const focused = i === index;
                b.bg.clear();
                b.bg.fillStyle(focused ? 0x1b2a5c : (b.item.disabled ? 0x080a1c : 0x0b0f29), 1);
                b.bg.fillRoundedRect(x - w / 2, b.y - h / 2, w, h, 8);
                b.bg.lineStyle(focused ? 3 : 2, focused ? 0x3ff4ff : (b.item.primary ? 0xff3fd2 : 0x4a3f8f), 1);
                b.bg.strokeRoundedRect(x - w / 2, b.y - h / 2, w, h, 8);
                const base = b.item.label;
                b.label.setText(focused && !b.item.disabled ? '▶ ' + base + ' ◀' : base);
            });
        }
        function move(d) {
            if (!buttons.length) return;
            let n = index;
            for (let k = 0; k < buttons.length; k++) {
                n = (n + d + buttons.length) % buttons.length;
                if (!buttons[n].item.disabled) break;
            }
            index = n; redraw(); UMBRAL.Audio.play('ui', { volume: 0.5 });
        }
        function select() {
            const b = buttons[index];
            if (!b || b.item.disabled) return;
            UMBRAL.Audio.play('confirm', { volume: 0.7 });
            b.item.onSelect();
        }
        const kb = scene.input.keyboard;
        const onKey = (ev) => {
            if (!api.active) return;
            const k = ev.code;
            if (k === 'ArrowUp' || k === 'KeyW') move(-1);
            else if (k === 'ArrowDown' || k === 'KeyS') move(1);
            else if (k === 'Enter' || k === 'Space' || k === 'NumpadEnter') select();
        };
        kb.on('keydown', onKey);
        redraw();
        const api = {
            active: true, buttons,
            destroy() {
                api.active = false;
                kb.off('keydown', onKey);
                buttons.forEach(b => { b.bg.destroy(); b.label.destroy(); b.zone.destroy(); });
            }
        };
        scene.events.once('shutdown', () => { if (api.active) api.destroy(); });
        return api;
    },

    /** Botón pequeño independiente (por ejemplo, "Saltar ⏭"). */
    smallButton(scene, x, y, label, onClick) {
        const t = scene.add.text(x, y, label, UMBRAL.UI.text(16, UMBRAL.CONFIG.COLORS.cyan))
            .setOrigin(0.5).setPadding(10, 6, 10, 6).setBackgroundColor('#0b0f29')
            .setInteractive({ useHandCursor: true });
        t.on('pointerover', () => t.setBackgroundColor('#1b2a5c'));
        t.on('pointerout', () => t.setBackgroundColor('#0b0f29'));
        t.on('pointerdown', () => { UMBRAL.Audio.play('ui'); onClick(); });
        return t;
    },

    /** Fondo de ciudad para menús: imagen del sector con capa oscura y líneas de escaneo. */
    cityBackground(scene, key) {
        const W = UMBRAL.CONFIG.WIDTH, H = UMBRAL.CONFIG.HEIGHT;
        const img = scene.add.image(W / 2, H / 2, key || 'bg2');
        img.setScale(Math.max(W / img.width, H / img.height));
        scene.add.rectangle(W / 2, H / 2, W, H, 0x05061a, 0.55);
        const g = scene.add.graphics();
        g.fillStyle(0x000000, 0.18);
        for (let y = 0; y < H; y += 4) g.fillRect(0, y, W, 2);
        return img;
    },

    /** Transición con fundido de cámara antes de cambiar de escena. */
    fadeTo(scene, key, data, ms) {
        ms = ms || 350;
        scene.cameras.main.fadeOut(ms, 0, 0, 0);
        scene.cameras.main.once('camerafadeoutcomplete', () => scene.scene.start(key, data));
    }
};
