/**
 * Effects.js — Retroalimentación visual mediante partículas.
 *
 * Usa emisores de partículas de Phaser en modo "explosión" (emitting: false + explode()).
 * Cada acción importante del juego llama a uno de estos métodos: polvo al saltar/aterrizar,
 * chispas al golpear o activar mecanismos, destellos al recoger objetos, curación, explosiones
 * y la onda expansiva del EMP.
 */
UMBRAL.Effects = class Effects {
    constructor(scene) {
        this.scene = scene;
        this.sparks = scene.add.particles(0, 0, 'px', {
            speed: { min: 80, max: 240 }, lifespan: { min: 250, max: 550 }, scale: { start: 1, end: 0 },
            gravityY: 380, emitting: false
        }).setDepth(26);
        this.dustE = scene.add.particles(0, 0, 'dot', {
            speedX: { min: -70, max: 70 }, speedY: { min: -50, max: -10 }, lifespan: 380,
            scale: { start: 1.2, end: 0 }, alpha: { start: 0.7, end: 0 }, tint: 0xc9c2ff, emitting: false
        }).setDepth(19);
        this.healE = scene.add.particles(0, 0, 'px', {
            speedX: { min: -30, max: 30 }, speedY: { min: -120, max: -50 }, lifespan: 700,
            scale: { start: 1.3, end: 0 }, tint: 0x3dff9a, emitting: false
        }).setDepth(26);
    }
    spark(x, y, color, n) {
        this.sparks.particleTint = color === undefined ? 0xffffff : color;
        this.sparks.explode(n || 10, x, y);
    }
    dust(x, y, n) { this.dustE.explode(n || 6, x, y - 2); }
    hit(x, y) { this.spark(x, y, 0xff3355, 14); }
    heal(x, y) {
        this.healE.explode(18, x, y);
        const ring = this.scene.add.image(x, y + 30, 'glow').setTint(0x3dff9a).setDepth(18).setScale(0.5, 0.2);
        this.scene.tweens.add({ targets: ring, scaleX: 3, scaleY: 0.8, alpha: 0, duration: 500, onComplete: () => ring.destroy() });
    }
    collect(x, y, color) {
        this.spark(x, y, color, 12);
        const ring = this.scene.add.image(x, y, 'glow').setTint(color).setDepth(18).setScale(0.4);
        this.scene.tweens.add({ targets: ring, scale: 1.8, alpha: 0, duration: 300, onComplete: () => ring.destroy() });
    }
    explode(x, y) {
        this.spark(x, y, 0xffa733, 22);
        this.spark(x, y, 0xffffff, 8);
        const b = this.scene.add.image(x, y, 'glow').setTint(0xff7733).setDepth(25).setScale(0.6);
        this.scene.tweens.add({ targets: b, scale: 3, alpha: 0, duration: 380, onComplete: () => b.destroy() });
    }
    /** Onda del pulso EMP: sprite de la lámina de recursos que se expande hasta el radio de efecto. */
    empWave(x, y, radius) {
        const w = this.scene.add.image(x, y, 'fx_emp').setDepth(24).setScale(0.3).setAlpha(1);
        this.scene.tweens.add({ targets: w, scale: (radius * 2) / w.width, alpha: 0, duration: 520, ease: 'Cubic.out', onComplete: () => w.destroy() });
        const g = this.scene.add.circle(x, y, radius, 0x3ff4ff, 0.12).setStrokeStyle(3, 0x3ff4ff, 0.9).setDepth(24).setScale(0.2);
        this.scene.tweens.add({ targets: g, scale: 1, alpha: 0, duration: 520, ease: 'Cubic.out', onComplete: () => g.destroy() });
        this.spark(x, y, 0x3ff4ff, 26);
    }
};
