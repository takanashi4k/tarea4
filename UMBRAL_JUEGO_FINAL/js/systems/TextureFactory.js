/**
 * TextureFactory.js — Genera por código las texturas que no provienen de las láminas de referencia:
 * baldosas de cada sector, rayos de láser/campo eléctrico/barrera, proyectiles y partículas.
 *
 * Generarlas proceduralmente evita depender de más imágenes externas y mantiene la paleta
 * de neón de las láminas (cian, magenta, violeta, amarillo de advertencia).
 */
UMBRAL.Textures = {
    // Paleta de baldosas por sector: [relleno, borde de neón, detalle]
    THEMES: {
        1: [0x1c2758, 0x3ff4ff, 0x2f3d86],
        2: [0x271c52, 0xff3fd2, 0x3a2c78],
        3: [0x1d2840, 0xffc23f, 0x2d3d5e],
        4: [0x1b1e5e, 0x8f7bff, 0x2c3190],
        5: [0x360e22, 0xff3355, 0x521833],
        lab: [0x1c2c3c, 0x3dff9a, 0x2b4256]
    },

    /** Crea todas las texturas generadas. Se llama una vez en BootScene. */
    createAll(scene) {
        Object.keys(this.THEMES).forEach(k => this.tileset(scene, 'tiles_' + k, this.THEMES[k]));
        this.beam(scene, 'beam_red', [0xff2244, 0xff8899, 0xffffff]);
        this.beam(scene, 'beam_blue', [0x1f7bff, 0x6fe6ff, 0xffffff]);
        this.beam(scene, 'beam_purple', [0x9a2bff, 0xe08bff, 0xffffff]);
        this.circle(scene, 'bullet', 6, 0xff3355, 0xffd0d8);
        this.circle(scene, 'bullet_boss', 8, 0xff2bd0, 0xffffff);
        this.circle(scene, 'dot', 3, 0xffffff, 0xffffff);
        this.circle(scene, 'glow', 16, 0x3ff4ff, 0xffffff, 0.35);
        this.rect(scene, 'px', 4, 4, 0xffffff);
        this.rect(scene, 'rod', 12, 8, 0x6a6f98);
        this.trapdoorTile(scene);
        this.acid(scene);
    },

    tileset(scene, key, c) {
        const T = 32;
        const g = scene.make.graphics({ x: 0, y: 0, add: false });
        // 0: bloque superior (con borde de neón arriba)
        g.fillStyle(c[0]).fillRect(0, 0, T, T);
        g.fillStyle(c[2]).fillRect(2, 6, T - 4, T - 8);
        g.fillStyle(c[0]).fillRect(4, 8, T - 8, T - 12);
        g.fillStyle(c[1]).fillRect(0, 0, T, 3);
        g.fillStyle(0x000000, 0.35).fillRect(0, T - 2, T, 2);
        g.fillStyle(c[1], 0.8).fillRect(6, 14, 4, 2).fillRect(22, 20, 4, 2);
        // 1: bloque interior
        g.fillStyle(c[0]).fillRect(T, 0, T, T);
        g.fillStyle(c[2]).fillRect(T + 2, 2, T - 4, T - 4);
        g.fillStyle(c[0]).fillRect(T + 4, 4, T - 8, T - 8);
        g.fillStyle(0x000000, 0.3).fillRect(T, T - 2, T, 2).fillRect(2 * T - 2, 0, 2, T);
        // 2: plataforma fina (solo se puede pisar desde arriba)
        g.fillStyle(c[2]).fillRect(2 * T, 0, T, 12);
        g.fillStyle(c[1]).fillRect(2 * T, 0, T, 3);
        g.fillStyle(0xffc23f).fillRect(2 * T + 4, 6, 8, 3).fillRect(2 * T + 20, 6, 8, 3);
        g.fillStyle(0x000000, 0.4).fillRect(2 * T, 10, T, 2);
        // 3: hielo (superficie resbaladiza)
        g.fillStyle(0x7fd6ff).fillRect(3 * T, 0, T, T);
        g.fillStyle(0xbff0ff).fillRect(3 * T, 0, T, 5);
        g.fillStyle(0x4aa6e0).fillRect(3 * T + 3, 8, T - 6, T - 11);
        g.fillStyle(0xffffff, 0.8).fillRect(3 * T + 6, 12, 10, 2).fillRect(3 * T + 16, 20, 8, 2);
        g.generateTexture(key, 4 * T, T);
        g.destroy();
    },

    /** Rayo vertical de 16 px de ancho: núcleo brillante y bordes de color. */
    beam(scene, key, cols) {
        const g = scene.make.graphics({ x: 0, y: 0, add: false });
        g.fillStyle(cols[0], 0.35).fillRect(0, 0, 16, 16);
        g.fillStyle(cols[0], 0.9).fillRect(3, 0, 10, 16);
        g.fillStyle(cols[1], 1).fillRect(5, 0, 6, 16);
        g.fillStyle(cols[2], 1).fillRect(7, 0, 2, 16);
        g.generateTexture(key, 16, 16);
        g.destroy();
    },

    circle(scene, key, r, outer, inner, alpha) {
        const g = scene.make.graphics({ x: 0, y: 0, add: false });
        g.fillStyle(outer, alpha === undefined ? 1 : alpha).fillCircle(r, r, r);
        g.fillStyle(inner, 1).fillCircle(r, r, Math.max(1, r * 0.45));
        g.generateTexture(key, r * 2, r * 2);
        g.destroy();
    },

    rect(scene, key, w, h, color) {
        const g = scene.make.graphics({ x: 0, y: 0, add: false });
        g.fillStyle(color).fillRect(0, 0, w, h);
        g.fillStyle(0xffffff, 0.25).fillRect(0, 0, 2, h);
        g.generateTexture(key, w, h);
        g.destroy();
    },

    /** Losa de la "puerta trampa": franjas de advertencia y luces rojas. */
    trapdoorTile(scene) {
        const g = scene.make.graphics({ x: 0, y: 0, add: false });
        g.fillStyle(0x2a2f55).fillRect(0, 0, 32, 14);
        for (let i = -1; i < 5; i++) {
            g.fillStyle(0xffc23f).fillTriangle(i * 8, 14, i * 8 + 6, 2, i * 8 + 10, 2);
        }
        g.fillStyle(0xff3355).fillRect(2, 0, 4, 3).fillRect(26, 0, 4, 3);
        g.fillStyle(0x000000, 0.4).fillRect(0, 12, 32, 2);
        g.generateTexture('trapdoor_tile', 32, 14);
        g.destroy();
    },

    /** Charco tóxico de una baldosa. */
    acid(scene) {
        const g = scene.make.graphics({ x: 0, y: 0, add: false });
        g.fillStyle(0x1f8a2e).fillRect(0, 4, 32, 14);
        g.fillStyle(0x6dff3d).fillRect(0, 2, 32, 4);
        g.fillStyle(0xc8ff9a).fillRect(4, 3, 6, 2).fillRect(20, 3, 5, 2);
        g.fillStyle(0x3dbb30).fillCircle(10, 10, 3).fillCircle(24, 12, 2);
        g.generateTexture('acid', 32, 18);
        g.destroy();
    }
};
